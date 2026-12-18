import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Brain,
  CheckCircle2,
  CircleDot,
  Cpu,
  Download,
  Gauge,
  HelpCircle,
  Kanban,
  Languages,
  Moon,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Sliders,
  Square,
  Sun,
  Target,
  UserCircle2,
} from 'lucide-react';
import {
  BaselineProfile,
  EMOTION_COLORS,
  EMOTION_LABELS,
  EmotionLabel,
  EyeGazeMetrics,
  FusedEmotionState,
  KeyboardMetrics,
  LatencyStats,
  MicroExpressionMetrics,
  MouseMetrics,
  RecordedTestSession,
  SessionMetadataInput,
  SimulatorPreset,
  TimelinePoint,
  TrackerCard,
  TrainingSample,
  ValidationReport,
  VoiceMetrics,
} from './types/biosignals';
import { KeyboardDynamicsEngine } from './engines/keyboardEngine';
import { MouseKinematicsEngine } from './engines/mouseEngine';
import { VoiceEmotionEngine } from './engines/voiceEngine';
import { WebcamVisionEngine } from './engines/visionEngine';
import { BiosignalSimulator } from './engines/simulatorEngine';
import {
  computeBaselineProfile,
  extractMultimodalFeatureVector,
  fuseMultimodalBiosignals,
  InBrowserNeuralClassifier,
  LatencyMonitor,
} from './engines/fusionEngine';
import {
  aggregateRecordedSession,
  loadWorkspaceStore,
  RawSessionTick,
  saveWorkspaceStore,
  WorkspaceStoreData,
} from './storage/accountStore';
import { interpretRecordedSession } from './engines/reportInterpreter';
import { CircumplexPlot } from './components/CircumplexPlot';
import { TimelineChart } from './components/TimelineChart';
import { VisionCard } from './components/VisionCard';
import { GazeCard } from './components/GazeCard';
import { VoiceCard } from './components/VoiceCard';
import { KeyboardCard } from './components/KeyboardCard';
import { MouseCard } from './components/MouseCard';
import { CalibrationLab } from './components/CalibrationLab';
import { SemesterTrackerTab } from './components/SemesterTrackerTab';
import { ResearchTab } from './components/ResearchTab';
import { TutorialModal } from './components/TutorialModal';
import { AccountModal } from './components/AccountModal';
import { SessionRecorderModal } from './components/SessionRecorderModal';
import { useI18n } from './i18n/LanguageContext';
import { LANGUAGE_META, LanguageCode } from './i18n/translations';
import { useTheme } from './theme/ThemeContext';

type ActiveTab = 'dashboard' | 'calibration' | 'tracker' | 'research';
type SensingMode = 'hybrid-sim' | 'live-only';

const PRESET_OPTIONS: Array<{ id: SimulatorPreset; label: string; color: string }> = [
  { id: 'calm', label: 'Calm Flow', color: '#34d399' },
  { id: 'joy', label: 'Joyful Engaged', color: '#22d3ee' },
  { id: 'stress', label: 'Acute Stress', color: '#fbbf24' },
  { id: 'frustrated', label: 'Frustrated', color: '#fb7185' },
  { id: 'fatigued', label: 'Fatigued / Sad', color: '#818cf8' },
];

const BASELINE_DURATION_SEC = 10;
const INITIAL_SIM_SNAPSHOT = new BiosignalSimulator().step('calm', 0);
const INITIAL_FUSED_STATE = fuseMultimodalBiosignals(
  INITIAL_SIM_SNAPSHOT.microExpression,
  INITIAL_SIM_SNAPSHOT.eyeGaze,
  INITIAL_SIM_SNAPSHOT.voice,
  INITIAL_SIM_SNAPSHOT.keyboard,
  INITIAL_SIM_SNAPSHOT.mouse,
  new InBrowserNeuralClassifier(),
  false,
  null
);

const LANG_CODES: LanguageCode[] = ['en', 'es', 'de'];

export default function App() {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  // Persistent User Accounts, Baselines, Samples & Semester Tracker Store
  const [store, setStore] = useState<WorkspaceStoreData>(() => loadWorkspaceStore());
  const currentUser =
    store.accounts.find((a) => a.id === store.currentUserId) ?? store.accounts[0];

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sensingMode, setSensingMode] = useState<SensingMode>('hybrid-sim');
  const [simPreset, setSimPreset] = useState<SimulatorPreset>('calm');

  // Modals (auto-open tutorial for first-time users who haven't completed onboarding)
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => !currentUser.tutorialCompleted);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);

  // Structured Test Session Recorder state
  const [activeSession, setActiveSession] = useState<{
    meta: SessionMetadataInput;
    startedAt: number;
    elapsedSec: number;
  } | null>(null);
  const activeSessionRef = useRef<typeof activeSession>(null);
  const recordingTicksRef = useRef<RawSessionTick[]>([]);

  // Hardware sensor & tracking control state
  const [trackingEnabled, setTrackingEnabled] = useState(true);
  const [keyboardEnabled, setKeyboardEnabled] = useState(true);
  const [mouseEnabled, setMouseEnabled] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  // Resting Baseline Calibration state (10-second live capture)
  const [calibratingBaseline, setCalibratingBaseline] = useState(false);
  const [baselineCountdown, setBaselineCountdown] = useState(BASELINE_DURATION_SEC);
  const baselineSamplesRef = useRef<{ features: number[][]; stress: number[]; hr: number[] }>({
    features: [],
    stress: [],
    hr: [],
  });

  // Engines
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const visionEngineRef = useRef(new WebcamVisionEngine());
  const voiceEngineRef = useRef(new VoiceEmotionEngine());
  const keyboardEngineRef = useRef(new KeyboardDynamicsEngine());
  const mouseEngineRef = useRef(new MouseKinematicsEngine());
  const simulatorRef = useRef(new BiosignalSimulator());
  const neuralModelRef = useRef(new InBrowserNeuralClassifier());
  const latencyMonitorRef = useRef(new LatencyMonitor());

  const [landmarks, setLandmarks] = useState<Array<{ x: number; y: number; z: number }> | null>(
    null
  );
  const latestLiveVisionRef = useRef<{
    micro: MicroExpressionMetrics;
    gaze: EyeGazeMetrics;
  } | null>(null);

  // Per-user persisted baseline & training samples
  const activeBaseline: BaselineProfile | null = store.baselinesByUser[currentUser.id] ?? null;
  const trainingSamples: TrainingSample[] = store.samplesByUser[currentUser.id] ?? [];

  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);
  const [modelTrained, setModelTrained] = useState(false);
  const [usePersonalizedModel, setUsePersonalizedModel] = useState(false);
  const [latencyStats, setLatencyStats] = useState<LatencyStats>({
    lastMs: 0.2,
    p50Ms: 0.2,
    p95Ms: 0.4,
    hz: 6.7,
  });

  // Biosignal states
  const [microMetrics, setMicroMetrics] = useState<MicroExpressionMetrics>(
    INITIAL_SIM_SNAPSHOT.microExpression
  );
  const [gazeMetrics, setGazeMetrics] = useState<EyeGazeMetrics>(INITIAL_SIM_SNAPSHOT.eyeGaze);
  const [voiceMetrics, setVoiceMetrics] = useState<VoiceMetrics>(INITIAL_SIM_SNAPSHOT.voice);
  const [keyboardMetrics, setKeyboardMetrics] = useState<KeyboardMetrics>(
    INITIAL_SIM_SNAPSHOT.keyboard
  );
  const [mouseMetrics, setMouseMetrics] = useState<MouseMetrics>(INITIAL_SIM_SNAPSHOT.mouse);

  const [fusedState, setFusedState] = useState<FusedEmotionState>(INITIAL_FUSED_STATE);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);

  const handleStoreChange = (nextStore: WorkspaceStoreData) => {
    if (nextStore.currentUserId !== store.currentUserId) {
      neuralModelRef.current.reset();
      setValidationReport(null);
      setModelTrained(false);
      setUsePersonalizedModel(false);
    }
    setStore(nextStore);
  };

  // Start/stop keyboard listener based on master tracking & per-sensor toggle
  useEffect(() => {
    const kb = keyboardEngineRef.current;
    if (trackingEnabled && keyboardEnabled) {
      kb.start();
    } else {
      kb.stop();
    }
    return () => kb.stop();
  }, [trackingEnabled, keyboardEnabled]);

  // Start/stop mouse listener based on master tracking & per-sensor toggle
  useEffect(() => {
    const ms = mouseEngineRef.current;
    if (trackingEnabled && mouseEnabled) {
      ms.start();
    } else {
      ms.stop();
    }
    return () => ms.stop();
  }, [trackingEnabled, mouseEnabled]);

  // Ensure webcam & microphone release hardware tracks on unmount
  useEffect(() => {
    const vis = visionEngineRef.current;
    const voc = voiceEngineRef.current;
    return () => {
      vis.stop();
      voc.stop();
    };
  }, []);

  // Vision rAF loop when camera & master tracking are active
  useEffect(() => {
    if (!cameraActive || !trackingEnabled) return;
    let rafId = 0;

    const loop = () => {
      const output = visionEngineRef.current.processFrame();
      if (output) {
        latestLiveVisionRef.current = {
          micro: output.microExpression,
          gaze: output.eyeGaze,
        };
        setLandmarks(output.landmarks);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [cameraActive, trackingEnabled]);

  // Baseline countdown timer
  useEffect(() => {
    if (!calibratingBaseline) return;
    const interval = window.setInterval(() => {
      setBaselineCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          const { features, stress, hr } = baselineSamplesRef.current;
          if (features.length > 0) {
            const profile = computeBaselineProfile(features, stress, hr);
            setStore((curr) => {
              const next: WorkspaceStoreData = {
                ...curr,
                baselinesByUser: {
                  ...curr.baselinesByUser,
                  [currentUser.id]: profile,
                },
              };
              saveWorkspaceStore(next);
              return next;
            });
          }
          setCalibratingBaseline(false);
          return BASELINE_DURATION_SEC;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [calibratingBaseline, currentUser.id]);

  // Session elapsed timer
  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  const isRecordingSession = activeSession !== null;
  useEffect(() => {
    if (!isRecordingSession) return;
    const id = window.setInterval(() => {
      setActiveSession((curr) => (curr ? { ...curr, elapsedSec: curr.elapsedSec + 1 } : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecordingSession]);

  // Core multimodal telemetry & fusion heartbeat (6.5 Hz)
  useEffect(() => {
    if (!trackingEnabled) return;
    const timer = window.setInterval(() => {
      const t0 = performance.now();
      const sim = simulatorRef.current.step(simPreset, t0);
      const allowSimFallback = sensingMode === 'hybrid-sim';

      let nextMicro: MicroExpressionMetrics;
      let nextGaze: EyeGazeMetrics;
      if (cameraActive && latestLiveVisionRef.current) {
        nextMicro = latestLiveVisionRef.current.micro;
        nextGaze = latestLiveVisionRef.current.gaze;
      } else if (allowSimFallback) {
        nextMicro = sim.microExpression;
        nextGaze = sim.eyeGaze;
      } else {
        nextMicro = {
          ...sim.microExpression,
          affect: { ...sim.microExpression.affect, active: false, confidence: 0, source: 'off' },
        };
        nextGaze = {
          ...sim.eyeGaze,
          gazeTrail: [],
          affect: { ...sim.eyeGaze.affect, active: false, confidence: 0, source: 'off' },
        };
      }

      let nextVoice: VoiceMetrics;
      if (micActive) {
        nextVoice = voiceEngineRef.current.getMetrics();
      } else if (allowSimFallback) {
        nextVoice = sim.voice;
      } else {
        nextVoice = voiceEngineRef.current.getMetrics();
      }

      const liveKb = keyboardEngineRef.current.getMetrics();
      const nextKb = !keyboardEnabled
        ? {
            ...liveKb,
            affect: { ...liveKb.affect, active: false, confidence: 0, source: 'off' as const },
          }
        : liveKb.affect.confidence > 0.12 || !allowSimFallback
          ? liveKb
          : sim.keyboard;

      const liveMouse = mouseEngineRef.current.getMetrics();
      const nextMouse = !mouseEnabled
        ? {
            ...liveMouse,
            trail: [],
            affect: { ...liveMouse.affect, active: false, confidence: 0, source: 'off' as const },
          }
        : liveMouse.affect.confidence > 0.15 || !allowSimFallback
          ? liveMouse
          : sim.mouse;

      const fused = fuseMultimodalBiosignals(
        nextMicro,
        nextGaze,
        nextVoice,
        nextKb,
        nextMouse,
        neuralModelRef.current,
        usePersonalizedModel,
        activeBaseline
      );

      const t1 = performance.now();
      const lat = latencyMonitorRef.current.record(Math.max(0.05, t1 - t0), t1);

      if (calibratingBaseline) {
        baselineSamplesRef.current.features.push(fused.featureVector);
        baselineSamplesRef.current.stress.push(fused.stressIndex);
        baselineSamplesRef.current.hr.push(nextMicro.rppg.heartRateBpm);
      }

      if (activeSessionRef.current) {
        recordingTicksRef.current.push({
          emotion: fused.primaryEmotion,
          stressIndex: fused.stressIndex,
          cognitiveLoad: fused.cognitiveLoad,
          incongruence: fused.crossModalIncongruence,
          valence: fused.valence,
          arousal: fused.arousal,
          heartRateBpm: nextMicro.rppg.heartRateBpm,
          hrvRmssdMs: nextMicro.rppg.hrvRmssdMs,
          perclosPct: nextGaze.perclosPct,
          scrollThrashPerMin: nextMouse.scrollThrashPerMin,
          backspaceRatePct: Math.round(nextKb.backspaceRate * 100),
          p95LatencyMs: lat.p95Ms,
          modelUsed: fused.modelUsed,
        });
      }

      setMicroMetrics(nextMicro);
      setGazeMetrics(nextGaze);
      setVoiceMetrics(nextVoice);
      setKeyboardMetrics(nextKb);
      setMouseMetrics(nextMouse);
      setFusedState(fused);
      setLatencyStats(lat);

      setTimeline((prev) => {
        const next = [
          ...prev,
          {
            timestamp: fused.timestamp,
            valence: fused.valence,
            arousal: fused.arousal,
            stressIndex: fused.stressIndex,
            incongruence: fused.crossModalIncongruence,
          },
        ];
        return next.length > 90 ? next.slice(-90) : next;
      });
    }, 150);

    return () => window.clearInterval(timer);
  }, [
    trackingEnabled,
    keyboardEnabled,
    mouseEnabled,
    sensingMode,
    simPreset,
    cameraActive,
    micActive,
    usePersonalizedModel,
    activeBaseline,
    calibratingBaseline,
  ]);

  const updateUserSamples = (updater: (prev: TrainingSample[]) => TrainingSample[]) => {
    setStore((curr) => {
      const prev = curr.samplesByUser[currentUser.id] ?? [];
      const next: WorkspaceStoreData = {
        ...curr,
        samplesByUser: {
          ...curr.samplesByUser,
          [currentUser.id]: updater(prev),
        },
      };
      saveWorkspaceStore(next);
      return next;
    });
  };

  const handleUpdateTrackerCards = (nextCards: TrackerCard[]) => {
    setStore((curr) => {
      const next: WorkspaceStoreData = { ...curr, trackerCards: nextCards };
      saveWorkspaceStore(next);
      return next;
    });
  };

  const handleStartTestSession = (meta: SessionMetadataInput) => {
    recordingTicksRef.current = [];
    setTrackingEnabled(true);
    setActiveSession({
      meta,
      startedAt: Date.now(),
      elapsedSec: 0,
    });
  };

  const handleStopAndSaveSession = () => {
    if (!activeSession) return;
    const endedAt = Date.now();
    const ticks =
      recordingTicksRef.current.length > 0
        ? recordingTicksRef.current
        : [
            {
              emotion: fusedState.primaryEmotion,
              stressIndex: fusedState.stressIndex,
              cognitiveLoad: fusedState.cognitiveLoad,
              incongruence: fusedState.crossModalIncongruence,
              valence: fusedState.valence,
              arousal: fusedState.arousal,
              heartRateBpm: microMetrics.rppg.heartRateBpm,
              hrvRmssdMs: microMetrics.rppg.hrvRmssdMs,
              perclosPct: gazeMetrics.perclosPct,
              scrollThrashPerMin: mouseMetrics.scrollThrashPerMin,
              backspaceRatePct: Math.round(keyboardMetrics.backspaceRate * 100),
              p95LatencyMs: latencyStats.p95Ms,
              modelUsed: fusedState.modelUsed,
            },
          ];

    const summary: RecordedTestSession = aggregateRecordedSession(
      activeSession.meta,
      { id: currentUser.id, name: currentUser.name },
      activeSession.startedAt,
      endedAt,
      ticks
    );

    setStore((curr) => {
      const nextCards = summary.linkedCardId
        ? curr.trackerCards.map((c) => {
            if (c.id !== summary.linkedCardId) return c;
            return {
              ...c,
              status: c.status === 'backlog' ? ('in_progress' as const) : c.status,
              updatedAt: endedAt,
              sessions: [
                {
                  id: summary.id,
                  capturedAt: endedAt,
                  capturedBy: `${summary.participantCode} · ${summary.groupName}`,
                  primaryEmotion: summary.dominantEmotion,
                  stressIndex: summary.avgStress,
                  cognitiveLoad: summary.avgCognitiveLoad,
                  incongruence: summary.avgIncongruence,
                  heartRateBpm: summary.avgHrBpm,
                  hrvRmssdMs: summary.avgHrvMs,
                  perclosPct: summary.avgPerclosPct,
                  scrollThrashPerMin: summary.avgScrollThrash,
                  backspaceRatePct: summary.avgBackspacePct,
                  p95LatencyMs: summary.p95LatencyMs,
                  modelUsed: summary.modelUsed,
                  notes: `[${summary.groupName}] ${summary.testName} (${summary.durationSec}s)`,
                },
                ...c.sessions,
              ],
            };
          })
        : curr.trackerCards;

      const next: WorkspaceStoreData = {
        ...curr,
        trackerCards: nextCards,
        recordedSessions: [summary, ...curr.recordedSessions],
      };
      saveWorkspaceStore(next);
      return next;
    });

    recordingTicksRef.current = [];
    setActiveSession(null);
  };

  const handleDeleteRecordedSession = (sessionId: string) => {
    setStore((curr) => {
      const next: WorkspaceStoreData = {
        ...curr,
        recordedSessions: curr.recordedSessions.filter((s) => s.id !== sessionId),
      };
      saveWorkspaceStore(next);
      return next;
    });
  };

  const existingGroups = Array.from(
    new Set(store.recordedSessions.map((s) => s.groupName).filter(Boolean))
  );

  const formatTimer = (sec: number) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const handleCloseTutorial = (markCompleted: boolean) => {
    setTutorialOpen(false);
    if (markCompleted && !currentUser.tutorialCompleted) {
      setStore((curr) => {
        const next: WorkspaceStoreData = {
          ...curr,
          accounts: curr.accounts.map((a) =>
            a.id === currentUser.id ? { ...a, tutorialCompleted: true } : a
          ),
        };
        saveWorkspaceStore(next);
        return next;
      });
    }
  };

  const handleStartBaselineCalibration = () => {
    baselineSamplesRef.current = { features: [], stress: [], hr: [] };
    setBaselineCountdown(BASELINE_DURATION_SEC);
    setCalibratingBaseline(true);
  };

  const handleToggleCamera = async () => {
    setCameraError(null);
    if (cameraActive) {
      visionEngineRef.current.stop();
      latestLiveVisionRef.current = null;
      setLandmarks(null);
      setCameraActive(false);
      return;
    }

    if (!videoRef.current) return;
    setCameraLoading(true);
    try {
      await visionEngineRef.current.start(videoRef.current);
      setCameraActive(true);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not initialize webcam / MediaPipe FaceLandmarker.';
      setCameraError(msg);
      setCameraActive(false);
    } finally {
      setCameraLoading(false);
    }
  };

  const handleToggleMic = async () => {
    setMicError(null);
    if (micActive) {
      voiceEngineRef.current.stop();
      setMicActive(false);
      return;
    }
    try {
      await voiceEngineRef.current.start();
      setMicActive(true);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not access microphone via Web Audio API.';
      setMicError(msg);
      setMicActive(false);
    }
  };

  const handleCaptureSample = (label: EmotionLabel) => {
    const sample: TrainingSample = {
      id: `smp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      features: [...fusedState.featureVector],
      timestamp: Date.now(),
    };
    updateUserSamples((prev) => [...prev, sample]);
  };

  const generateSamples = (countsByPreset: Array<{ preset: SimulatorPreset; label: EmotionLabel; n: number }>) => {
    const tempSim = new BiosignalSimulator();
    const generated: TrainingSample[] = [];
    for (const item of countsByPreset) {
      for (let i = 0; i < item.n; i++) {
        const snap = tempSim.step(item.preset, performance.now() + i * 200);
        const fv = extractMultimodalFeatureVector(
          snap.microExpression,
          snap.eyeGaze,
          snap.voice,
          snap.keyboard,
          snap.mouse
        );
        generated.push({
          id: `seed-${item.preset}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          label: item.label,
          features: fv,
          timestamp: Date.now(),
        });
      }
    }
    return generated;
  };

  const handleSeedBalancedDataset = () => {
    const generated = generateSamples([
      { preset: 'calm', label: 'Calm / Flow', n: 8 },
      { preset: 'joy', label: 'Joy / Engaged', n: 8 },
      { preset: 'stress', label: 'Stressed / Anxious', n: 8 },
      { preset: 'frustrated', label: 'Frustrated / Angry', n: 8 },
      { preset: 'fatigued', label: 'Fatigued / Sad', n: 8 },
    ]);
    updateUserSamples((prev) => [...prev, ...generated]);
  };

  const handleSeedImbalancedDataset = () => {
    // Deliberately skewed + noisy labels for Software Quality ML testing lectures
    const generated = generateSamples([
      { preset: 'calm', label: 'Calm / Flow', n: 22 },
      { preset: 'stress', label: 'Stressed / Anxious', n: 2 },
      { preset: 'frustrated', label: 'Stressed / Anxious', n: 2 }, // noisy label!
      { preset: 'joy', label: 'Joy / Engaged', n: 2 },
    ]);
    updateUserSamples(() => generated);
  };

  const handleTrainModel = () => {
    const report = neuralModelRef.current.trainAndValidate(trainingSamples, 150, 0.075);
    setValidationReport(report);
    setModelTrained(neuralModelRef.current.isTrained);
    if (neuralModelRef.current.isTrained) {
      setUsePersonalizedModel(true);
    }
  };

  const handleClearSamples = () => {
    updateUserSamples(() => []);
    setValidationReport(null);
    setModelTrained(false);
    setUsePersonalizedModel(false);
    neuralModelRef.current.reset();
  };

  const handleExportTelemetry = () => {
    const liveSnapshotAsSession: RecordedTestSession = {
      id: `live-${Date.now()}`,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      testName: activeSession?.meta.testName ?? 'Live Telemetry Snapshot',
      groupName: activeSession?.meta.groupName ?? 'Live Session',
      participantCode: activeSession?.meta.participantCode ?? 'P-LIVE',
      linkedCardId: activeSession?.meta.linkedCardId ?? null,
      notes: activeSession?.meta.notes ?? '',
      startedAt: Date.now() - timeline.length * 150,
      endedAt: Date.now(),
      durationSec: Math.max(1, Math.round((timeline.length * 150) / 1000)),
      sampleCount: Math.max(1, timeline.length),
      dominantEmotion: fusedState.primaryEmotion,
      avgStress: fusedState.stressIndex,
      peakStress: Math.max(fusedState.stressIndex, ...timeline.map((pt) => pt.stressIndex)),
      avgCognitiveLoad: fusedState.cognitiveLoad,
      avgIncongruence: fusedState.crossModalIncongruence,
      avgValence: fusedState.valence,
      avgArousal: fusedState.arousal,
      avgHrBpm: microMetrics.rppg.heartRateBpm,
      avgHrvMs: microMetrics.rppg.hrvRmssdMs,
      avgPerclosPct: gazeMetrics.perclosPct,
      avgScrollThrash: mouseMetrics.scrollThrashPerMin,
      avgBackspacePct: Math.round(keyboardMetrics.backspaceRate * 100),
      p95LatencyMs: latencyStats.p95Ms,
      modelUsed: fusedState.modelUsed,
    };

    const payload = {
      exportedAt: new Date().toISOString(),
      language: lang,
      user: { name: currentUser.name, email: currentUser.email, role: currentUser.role, cohort: currentUser.cohort },
      sensingMode,
      modelUsed: fusedState.modelUsed,
      latencyStats,
      baselineProfile: activeBaseline,
      latestFusedState: fusedState,
      literatureInterpretation: interpretRecordedSession(liveSnapshotAsSession, lang),
      modalities: {
        microExpression: {
          ...microMetrics,
          rppg: { ...microMetrics.rppg, ppgWaveform: undefined },
        },
        eyeGaze: { ...gazeMetrics, gazeTrail: undefined },
        voice: { ...voiceMetrics, waveform: undefined, spectrum: undefined },
        keyboard: keyboardMetrics,
        mouse: { ...mouseMetrics, trail: undefined },
      },
      timeline,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neuroaffect-telemetry-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const primaryColor = EMOTION_COLORS[fusedState.primaryEmotion];
  const stressColor =
    fusedState.stressIndex >= 68
      ? '#fb7185'
      : fusedState.stressIndex >= 40
        ? '#fbbf24'
        : '#34d399';
  const incongruenceColor =
    fusedState.crossModalIncongruence >= 55
      ? '#fb7185'
      : fusedState.crossModalIncongruence >= 32
        ? '#fbbf24'
        : '#34d399';

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand-block">
          <div className="brand-logo">
            <Activity size={20} />
          </div>
          <div>
            <h1>{t.appTitle}</h1>
            <span className="brand-sub">{t.appSubtitle}</span>
          </div>
        </div>

        <nav className="tab-nav" aria-label="Main navigation">
          <button
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Gauge size={15} /> {t.navLive}
          </button>
          <button
            className={`tab-btn ${activeTab === 'calibration' ? 'active' : ''}`}
            onClick={() => setActiveTab('calibration')}
          >
            <Brain size={15} /> {t.navCalibration}
          </button>
          <button
            className={`tab-btn ${activeTab === 'tracker' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracker')}
          >
            <Kanban size={15} /> {t.navTracker}
          </button>
          <button
            className={`tab-btn ${activeTab === 'research' ? 'active' : ''}`}
            onClick={() => setActiveTab('research')}
          >
            <BookOpen size={15} /> {t.navResearch}
          </button>
        </nav>

        <div className="top-right-badges">
          <div className="lang-switcher" role="group" aria-label="Language switcher">
            <Languages size={13} className="lang-icon" />
            {LANG_CODES.map((code) => (
              <button
                key={code}
                className={`lang-btn ${lang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}
                title={LANGUAGE_META[code].nativeName}
              >
                {LANGUAGE_META[code].short}
              </button>
            ))}
          </div>

          <button
            className="export-btn theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? t.themeClear : t.themeDark}
            aria-label="Toggle dark or clear theme"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            <span>{theme === 'dark' ? t.themeClear : t.themeDark}</span>
          </button>

          <button
            className="export-btn"
            onClick={() => setTutorialOpen(true)}
            title={t.guideBtn}
          >
            <HelpCircle size={14} /> {t.guideBtn}
          </button>
          <button
            className="account-trigger-btn"
            onClick={() => setAccountModalOpen(true)}
            title={t.accountTitle}
          >
            <UserCircle2 size={15} />
            <span>{currentUser.name.split(' ')[0]}</span>
            <span className={`role-mini ${currentUser.role}`}>
              {currentUser.role === 'instructor' ? t.roleInstructor : t.roleStudent}
            </span>
          </button>
          <button className="export-btn" onClick={handleExportTelemetry}>
            <Download size={14} /> {t.exportJsonBtn}
          </button>
        </div>
      </header>

      {/* Control strip + Master Tracking Toggle + Resting Baseline + Latency HUD */}
      <div className="control-strip">
        <div className="control-group">
          <button
            className={`tracking-btn ${trackingEnabled ? 'active' : 'paused'}`}
            onClick={() => setTrackingEnabled((v) => !v)}
            aria-pressed={trackingEnabled}
          >
            {trackingEnabled ? <Pause size={13} /> : <Play size={13} />}
            <span>{trackingEnabled ? t.trackingActive : t.trackingPaused}</span>
          </button>

          {activeSession ? (
            <button
              className="session-rec-btn recording"
              onClick={handleStopAndSaveSession}
              title={t.stopSaveSessionBtn}
            >
              <Square size={12} />
              <span>
                {t.recordingLabel} · {activeSession.meta.groupName} ·{' '}
                {formatTimer(activeSession.elapsedSec)} · {t.stopSaveSessionBtn}
              </span>
            </button>
          ) : (
            <button
              className="session-rec-btn"
              onClick={() => setSessionModalOpen(true)}
            >
              <CircleDot size={13} />
              <span>{t.startSessionBtn}</span>
            </button>
          )}

          <span className="control-label">
            <Radio size={13} /> {t.modeLabel}
          </span>
          <div className="seg-group">
            <button
              className={`seg-btn ${sensingMode === 'hybrid-sim' ? 'active' : ''}`}
              onClick={() => setSensingMode('hybrid-sim')}
            >
              {t.modeHybrid}
            </button>
            <button
              className={`seg-btn ${sensingMode === 'live-only' ? 'active' : ''}`}
              onClick={() => setSensingMode('live-only')}
            >
              {t.modeLiveOnly}
            </button>
          </div>
        </div>

        {sensingMode === 'hybrid-sim' && (
          <div className="control-group">
            <span className="control-label">
              <Sliders size={13} /> {t.presetLabel}
            </span>
            <div className="preset-row">
              {PRESET_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  className={`preset-pill ${simPreset === p.id ? 'active' : ''}`}
                  style={{
                    borderColor: simPreset === p.id ? p.color : undefined,
                    color: simPreset === p.id ? p.color : undefined,
                  }}
                  onClick={() => setSimPreset(p.id)}
                >
                  <span className="dot" style={{ background: p.color }} />
                  {t.presets[p.id]}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="control-group">
          <button
            className={`baseline-btn ${calibratingBaseline ? 'running' : activeBaseline ? 'ready' : ''}`}
            onClick={handleStartBaselineCalibration}
            disabled={calibratingBaseline}
          >
            {calibratingBaseline ? (
              <>
                <Target size={13} /> {t.recordingBaseline} {baselineCountdown}s
              </>
            ) : activeBaseline ? (
              <>
                <CheckCircle2 size={13} /> {t.baselineReady} ({t.restLabel}{' '}
                {activeBaseline.restingStressMean} · {activeBaseline.restingHrBpm} BPM) ·{' '}
                {t.recalibrate}
              </>
            ) : (
              <>
                <Target size={13} /> {t.calibrateBaseline}
              </>
            )}
          </button>

          <span className="latency-hud">
            <ShieldCheck size={12} className="emerald-text" /> {t.localLabel} ·{' '}
            <Cpu size={12} className="cyan-text" /> p50 {latencyStats.p50Ms}ms / p95{' '}
            {latencyStats.p95Ms}ms
          </span>
        </div>
      </div>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <>
            <section className="hero-grid">
              <div className="hero-card primary-state-card">
                <div className="hero-card-head">
                  <span className="modality-tag tag-cyan">
                    {fusedState.modelUsed === 'personalized-mlp'
                      ? t.fusionMlpTag
                      : t.fusionLateTag}
                  </span>
                  <span className="conf-badge">
                    {t.confLabel} {Math.round(fusedState.confidence * 100)}%
                  </span>
                </div>

                <div className="primary-emotion-display">
                  <div className="emotion-title-wrap">
                    <span className="emotion-dot-lg" style={{ background: primaryColor }} />
                    <h2 style={{ color: primaryColor }}>{t.emotions[fusedState.primaryEmotion]}</h2>
                  </div>

                  <div className="gauges-row-3">
                    <div className="gauge-box">
                      <span className="gauge-label">{t.stressIndex}</span>
                      <div className="gauge-value" style={{ color: stressColor }}>
                        {fusedState.stressIndex}
                        <small>/100</small>
                      </div>
                      <div className="mini-bar">
                        <div
                          className="mini-fill"
                          style={{
                            width: `${fusedState.stressIndex}%`,
                            background: stressColor,
                          }}
                        />
                      </div>
                      {fusedState.baselineStressZScore !== null && (
                        <div className="zscore-pill">
                          Δ {fusedState.baselineStressZScore >= 0 ? '+' : ''}
                          {fusedState.baselineStressZScore}σ {t.vsRest}
                        </div>
                      )}
                    </div>

                    <div className="gauge-box">
                      <span className="gauge-label">{t.cognitiveLoad}</span>
                      <div className="gauge-value">
                        {fusedState.cognitiveLoad}
                        <small>/100</small>
                      </div>
                      <div className="mini-bar">
                        <div
                          className="mini-fill cyan"
                          style={{ width: `${fusedState.cognitiveLoad}%` }}
                        />
                      </div>
                    </div>

                    <div className="gauge-box">
                      <span className="gauge-label">
                        {t.incongruence}
                        {fusedState.crossModalIncongruence >= 50 && (
                          <AlertTriangle size={11} style={{ marginLeft: 4, color: '#fbbf24' }} />
                        )}
                      </span>
                      <div className="gauge-value" style={{ color: incongruenceColor }}>
                        {fusedState.crossModalIncongruence}
                        <small>%</small>
                      </div>
                      <div className="mini-bar">
                        <div
                          className="mini-fill"
                          style={{
                            width: `${fusedState.crossModalIncongruence}%`,
                            background: incongruenceColor,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="prob-bars">
                  {EMOTION_LABELS.map((lbl) => {
                    const pct = Math.round((fusedState.probabilities[lbl] ?? 0) * 100);
                    return (
                      <div key={lbl} className="prob-row">
                        <span className="prob-label">{t.emotions[lbl]}</span>
                        <div className="prob-track">
                          <div
                            className="prob-fill"
                            style={{
                              width: `${pct}%`,
                              background: EMOTION_COLORS[lbl],
                            }}
                          />
                        </div>
                        <span className="prob-val">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="hero-card">
                <div className="hero-card-head">
                  <div>
                    <span className="modality-tag tag-violet">{t.circumplexTag}</span>
                    <h3>{t.circumplexTitle}</h3>
                  </div>
                  <div className="va-readout">
                    <span>
                      V: {fusedState.valence >= 0 ? '+' : ''}
                      {fusedState.valence.toFixed(2)}
                    </span>
                    <span>
                      A: {fusedState.arousal >= 0 ? '+' : ''}
                      {fusedState.arousal.toFixed(2)}
                    </span>
                  </div>
                </div>
                <CircumplexPlot
                  fused={fusedState}
                  history={timeline}
                  micro={microMetrics}
                  gaze={gazeMetrics}
                  voice={voiceMetrics}
                  keyboard={keyboardMetrics}
                  mouse={mouseMetrics}
                />
              </div>

              <div className="hero-card">
                <div className="hero-card-head">
                  <div>
                    <span className="modality-tag tag-emerald">{t.timelineTag}</span>
                    <h3>{t.timelineTitle}</h3>
                  </div>
                </div>
                <TimelineChart history={timeline} />
                <div className="fusion-weights-bar">
                  <span className="fw-title">{t.activeFusionWeights}</span>
                  <div className="fw-chips">
                    <span>{t.legendFace} {Math.round(fusedState.modalityWeights.microExpression * 100)}%</span>
                    <span>{t.legendGaze} {Math.round(fusedState.modalityWeights.eyeGaze * 100)}%</span>
                    <span>{t.legendVoice} {Math.round(fusedState.modalityWeights.voice * 100)}%</span>
                    <span>{t.legendKey} {Math.round(fusedState.modalityWeights.keyboard * 100)}%</span>
                    <span>{t.legendMouse} {Math.round(fusedState.modalityWeights.mouse * 100)}%</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="modalities-grid">
              <VisionCard
                metrics={microMetrics}
                videoRef={videoRef}
                landmarks={landmarks}
                cameraActive={cameraActive}
                cameraLoading={cameraLoading}
                cameraError={cameraError}
                onToggleCamera={handleToggleCamera}
                weightPct={Math.round(fusedState.modalityWeights.microExpression * 100)}
              />

              <GazeCard
                metrics={gazeMetrics}
                weightPct={Math.round(fusedState.modalityWeights.eyeGaze * 100)}
              />

              <VoiceCard
                metrics={voiceMetrics}
                micActive={micActive}
                micError={micError}
                onToggleMic={handleToggleMic}
                weightPct={Math.round(fusedState.modalityWeights.voice * 100)}
              />

              <KeyboardCard
                metrics={keyboardMetrics}
                weightPct={Math.round(fusedState.modalityWeights.keyboard * 100)}
                enabled={keyboardEnabled && trackingEnabled}
                onToggle={() => setKeyboardEnabled((v) => !v)}
                onReset={() => keyboardEngineRef.current.reset()}
              />

              <MouseCard
                metrics={mouseMetrics}
                weightPct={Math.round(fusedState.modalityWeights.mouse * 100)}
                enabled={mouseEnabled && trackingEnabled}
                onToggle={() => setMouseEnabled((v) => !v)}
                onReset={() => mouseEngineRef.current.reset()}
              />
            </section>
          </>
        )}

        {activeTab === 'calibration' && (
          <CalibrationLab
            fused={fusedState}
            latency={latencyStats}
            samples={trainingSamples}
            validationReport={validationReport}
            modelTrained={modelTrained}
            usePersonalizedModel={usePersonalizedModel}
            onCaptureSample={handleCaptureSample}
            onSeedBalancedDataset={handleSeedBalancedDataset}
            onSeedImbalancedDataset={handleSeedImbalancedDataset}
            onTrainModel={handleTrainModel}
            onClearSamples={handleClearSamples}
            onTogglePersonalized={setUsePersonalizedModel}
          />
        )}

        {activeTab === 'tracker' && (
          <SemesterTrackerTab
            cards={store.trackerCards}
            recordedSessions={store.recordedSessions}
            currentUser={currentUser}
            fused={fusedState}
            micro={microMetrics}
            gaze={gazeMetrics}
            keyboard={keyboardMetrics}
            mouse={mouseMetrics}
            latency={latencyStats}
            onUpdateCards={handleUpdateTrackerCards}
            onDeleteSession={handleDeleteRecordedSession}
            onRequestNewSession={() => setSessionModalOpen(true)}
          />
        )}

        {activeTab === 'research' && <ResearchTab />}
      </main>

      <SessionRecorderModal
        open={sessionModalOpen}
        existingGroups={existingGroups}
        trackerCards={store.trackerCards}
        onClose={() => setSessionModalOpen(false)}
        onStartSession={handleStartTestSession}
      />

      <TutorialModal
        open={tutorialOpen}
        userName={currentUser.name}
        onClose={handleCloseTutorial}
        onJumpToTab={setActiveTab}
      />

      <AccountModal
        open={accountModalOpen}
        store={store}
        currentUser={currentUser}
        onClose={() => setAccountModalOpen(false)}
        onUpdateStore={handleStoreChange}
      />
    </div>
  );
}
