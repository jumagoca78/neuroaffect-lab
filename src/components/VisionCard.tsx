import React, { useEffect, useRef } from 'react';
import { Camera, CameraOff, HeartPulse, Sparkles } from 'lucide-react';
import { EMOTION_COLORS, MicroExpressionMetrics } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface VisionCardProps {
  metrics: MicroExpressionMetrics;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  landmarks: Array<{ x: number; y: number; z: number }> | null;
  cameraActive: boolean;
  cameraLoading: boolean;
  cameraError: string | null;
  onToggleCamera: () => void;
  weightPct: number;
}

const KEY_AU_DISPLAY: Array<{
  key: keyof MicroExpressionMetrics['actionUnits'];
  tKey: 'AU4' | 'AU23' | 'AU12' | 'AU6' | 'AU1' | 'AU15';
}> = [
  { key: 'AU4_BrowLowerer', tKey: 'AU4' },
  { key: 'AU23_LipPressClench', tKey: 'AU23' },
  { key: 'AU12_LipCornerPuller', tKey: 'AU12' },
  { key: 'AU6_CheekRaiser', tKey: 'AU6' },
  { key: 'AU1_InnerBrowRaise', tKey: 'AU1' },
  { key: 'AU15_LipCornerDepressor', tKey: 'AU15' },
];

export const VisionCard: React.FC<VisionCardProps> = ({
  metrics,
  videoRef,
  landmarks,
  cameraActive,
  cameraLoading,
  cameraError,
  onToggleCamera,
  weightPct,
}) => {
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const { t } = useI18n();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    const canvas = overlayRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 280;
    const h = 165;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);

    if (cameraActive && landmarks && landmarks.length >= 468) {
      ctx.fillStyle = 'rgba(167, 139, 250, 0.72)';
      for (let i = 0; i < 468; i += 3) {
        const pt = landmarks[i];
        ctx.fillRect((1 - pt.x) * w - 1, pt.y * h - 1, 2, 2);
      }
      if (landmarks.length >= 474) {
        [468, 473].forEach((idx) => {
          const iris = landmarks[idx];
          ctx.beginPath();
          ctx.arc((1 - iris.x) * w, iris.y * h, 4, 0, Math.PI * 2);
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        });
      }
      // Forehead rPPG ROI highlight box
      const fh = landmarks[151] ?? landmarks[10];
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect((1 - fh.x) * w - 14, fh.y * h - 9, 28, 16);
    } else if (!cameraActive && metrics.affect.source === 'simulated') {
      const cx = w / 2 + metrics.headPose.yawDeg * 0.7;
      const cy = h / 2 + 4 + metrics.headPose.pitchDeg * 0.4;
      const aus = metrics.actionUnits;

      ctx.strokeStyle = isLight ? 'rgba(109, 40, 217, 0.55)' : 'rgba(167, 139, 250, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 50, 62, (metrics.headPose.rollDeg * Math.PI) / 180, 0, Math.PI * 2);
      ctx.stroke();

      // Forehead rPPG box
      ctx.strokeStyle = isLight ? 'rgba(225, 29, 72, 0.8)' : 'rgba(251, 113, 133, 0.75)';
      ctx.strokeRect(cx - 16, cy - 46, 32, 14);

      const browLift =
        (aus.AU1_InnerBrowRaise + aus.AU2_OuterBrowRaise) * 9 - aus.AU4_BrowLowerer * 9;
      ctx.strokeStyle = isLight ? '#6d28d9' : '#c4b5fd';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - 20 - browLift * 0.5);
      ctx.quadraticCurveTo(cx - 17, cy - 26 - browLift, cx - 6, cy - 20 + aus.AU4_BrowLowerer * 6);
      ctx.moveTo(cx + 30, cy - 20 - browLift * 0.5);
      ctx.quadraticCurveTo(cx + 17, cy - 26 - browLift, cx + 6, cy - 20 + aus.AU4_BrowLowerer * 6);
      ctx.stroke();

      const eyeOpen = 6 + aus.AU5_UpperLidRaise * 5;
      [-19, 19].forEach((dx) => {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy - 9, 10, eyeOpen, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(cx + dx, cy - 9, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      const smileCurve = aus.AU12_LipCornerPuller * 17 - aus.AU15_LipCornerDepressor * 14;
      const jawOpen = aus.AU26_JawDrop * 11;
      const pressTight = aus.AU23_LipPressClench * 5;
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2.2 + aus.AU23_LipPressClench * 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - 21 + pressTight, cy + 24 - smileCurve * 0.35);
      ctx.quadraticCurveTo(
        cx,
        cy + 26 + smileCurve * 0.7 + jawOpen,
        cx + 21 - pressTight,
        cy + 24 - smileCurve * 0.35
      );
      ctx.stroke();

      ctx.fillStyle = isLight ? 'rgba(71, 85, 105, 0.85)' : 'rgba(148, 163, 184, 0.78)';
      ctx.font = '600 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SYNTHETIC FACS + rPPG ROI (SIM)', w / 2, 13);
    }
  }, [cameraActive, landmarks, metrics, isLight]);

  // Mini SVG path for rPPG pulse waveform
  const ppgPath = metrics.rppg.ppgWaveform
    .map((v, i) => {
      const x = (i / Math.max(1, metrics.rppg.ppgWaveform.length - 1)) * 120;
      const y = 14 - v * 11;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="modality-card">
      <div className="modality-header">
        <div>
          <span className="modality-tag tag-violet">{t.visionTag}</span>
          <h3>{t.visionTitle}</h3>
        </div>
        <div className="header-actions">
          <span className="weight-pill" title="Fusion contribution weight">
            W: {weightPct}%
          </span>
          <button
            className={`icon-btn ${cameraActive ? 'active' : ''}`}
            onClick={onToggleCamera}
            disabled={cameraLoading}
          >
            {cameraActive ? <Camera size={14} /> : <CameraOff size={14} />}
            <span>{cameraLoading ? t.loadingLabel : cameraActive ? t.sourceLive : t.enableCam}</span>
          </button>
        </div>
      </div>

      <div className="vision-stage">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`webcam-video ${cameraActive ? 'visible' : 'hidden'}`}
        />
        <canvas ref={overlayRef} className="vision-overlay" />
        {!cameraActive && metrics.affect.source !== 'simulated' && (
          <div className="stage-placeholder">
            <Camera size={24} />
            <p>{t.camPlaceholder}</p>
          </div>
        )}
      </div>

      {cameraError && <div className="inline-error">{cameraError}</div>}

      {/* rPPG Heart Rate + HRV Strip */}
      <div className="rppg-strip">
        <div className="rppg-stats">
          <span className="rppg-label">
            <HeartPulse size={13} className="rose-text" /> {t.rppgPulse}
          </span>
          <strong>
            {metrics.rppg.heartRateBpm > 0 ? `${metrics.rppg.heartRateBpm} BPM` : '—'}
          </strong>
          <span className="rppg-sub">
            HRV {metrics.rppg.hrvRmssdMs > 0 ? `${metrics.rppg.hrvRmssdMs} ms` : '—'}
          </span>
        </div>
        <svg viewBox="0 0 120 28" className="ppg-svg">
          <path d={ppgPath} fill="none" stroke="#fb7185" strokeWidth="1.6" />
        </svg>
      </div>

      <div className="au-grid">
        {KEY_AU_DISPLAY.map(({ key, tKey }) => {
          const val = metrics.actionUnits[key];
          return (
            <div key={key} className="au-row">
              <div className="au-meta">
                <span>{t.aus[tKey]}</span>
                <strong>{Math.round(val * 100)}%</strong>
              </div>
              <div className="mini-bar">
                <div className="mini-fill violet" style={{ width: `${Math.round(val * 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="modality-footer-note" style={{ marginBottom: 8 }}>
        {t.poseLabel} P:{metrics.headPose.pitchDeg}° Y:{metrics.headPose.yawDeg}° R:{metrics.headPose.rollDeg}° ·{' '}
        {t.stabilityLabel} {Math.round(metrics.headPose.headStability * 100)}% · {t.asymLabel}{' '}
        {Math.round(metrics.facialAsymmetry * 100)}%
      </div>

      <div className="micro-log">
        <div className="micro-log-title">
          <Sparkles size={12} />
          <span>{t.spottedMicroTitle}</span>
        </div>
        {metrics.microEvents.length === 0 ? (
          <div className="micro-empty">{t.spottedMicroEmpty}</div>
        ) : (
          <div className="micro-list">
            {metrics.microEvents.slice(0, 3).map((ev) => (
              <div key={ev.id} className="micro-item">
                <span
                  className="micro-dot"
                  style={{ background: EMOTION_COLORS[ev.inferredEmotion] }}
                />
                <span className="micro-label">
                  <strong>{ev.actionUnit}</strong> {ev.label}
                </span>
                <span className="micro-dur">{ev.durationMs} ms</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
