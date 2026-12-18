import { KeyboardMetrics } from '../types/biosignals';

interface KeyDownRecord {
  key: string;
  downAt: number;
  hadOverlap: boolean;
}

interface CompletedKeystroke {
  key: string;
  downAt: number;
  upAt: number;
  dwellMs: number;
  flightMs: number | null;
  isCorrection: boolean;
  isUndo: boolean;
  hadOverlap: boolean;
}

const WINDOW_MS = 25000;

export class KeyboardDynamicsEngine {
  private activeKeys = new Map<string, KeyDownRecord>();
  private history: CompletedKeystroke[] = [];
  private lastUpAt: number | null = null;
  private isListening = false;

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    const now = performance.now();

    // Detect Ctrl+Z / Cmd+Z undo clusters
    const isUndo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z';
    if (isUndo) {
      this.history.push({
        key: 'UNDO',
        downAt: now,
        upAt: now + 60,
        dwellMs: 60,
        flightMs: null,
        isCorrection: true,
        isUndo: true,
        hadOverlap: false,
      });
      this.prune(now);
      return;
    }

    if (!this.activeKeys.has(e.code)) {
      // Key overlap / rollover: another character key is still depressed
      const hadOverlap = this.activeKeys.size > 0 && e.key.length === 1;
      this.activeKeys.set(e.code, { key: e.key, downAt: now, hadOverlap });
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    const now = performance.now();
    const record = this.activeKeys.get(e.code);
    if (!record) return;
    this.activeKeys.delete(e.code);

    const dwellMs = Math.max(15, Math.min(800, now - record.downAt));
    const rawFlight = this.lastUpAt !== null ? record.downAt - this.lastUpAt : null;
    const flightMs =
      rawFlight !== null && rawFlight > -250 && rawFlight < 5000 ? Math.max(0, rawFlight) : null;

    this.lastUpAt = now;

    this.history.push({
      key: record.key,
      downAt: record.downAt,
      upAt: now,
      dwellMs,
      flightMs,
      isCorrection: record.key === 'Backspace' || record.key === 'Delete',
      isUndo: false,
      hadOverlap: record.hadOverlap,
    });

    this.prune(now);
  };

  private prune(now: number) {
    const cutoff = now - WINDOW_MS;
    while (this.history.length > 0 && this.history[0].upAt < cutoff) {
      this.history.shift();
    }
    if (this.history.length > 300) {
      this.history.splice(0, this.history.length - 300);
    }
  }

  start() {
    if (this.isListening) return;
    window.addEventListener('keydown', this.handleKeyDown, true);
    window.addEventListener('keyup', this.handleKeyUp, true);
    this.isListening = true;
  }

  stop() {
    if (!this.isListening) return;
    window.removeEventListener('keydown', this.handleKeyDown, true);
    window.removeEventListener('keyup', this.handleKeyUp, true);
    this.activeKeys.clear();
    this.isListening = false;
  }

  reset() {
    this.history = [];
    this.activeKeys.clear();
    this.lastUpAt = null;
  }

  getMetrics(): KeyboardMetrics {
    const now = performance.now();
    this.prune(now);

    const n = this.history.length;
    if (n < 3) {
      return {
        dwellTimeMs: 0,
        flightTimeMs: 0,
        typingSpeedWpm: 0,
        rhythmIrregularity: 0,
        backspaceRate: 0,
        rolloverRatio: 0,
        hesitationPauses: 0,
        meanBurstLength: 0,
        undoCount: 0,
        keystrokesWindow: n,
        affect: {
          valence: 0,
          arousal: 0,
          stress: 0.25,
          confidence: 0,
          active: this.isListening,
          source: this.isListening ? 'live' : 'off',
        },
      };
    }

    const dwells = this.history.map((k) => k.dwellMs);
    const flights = this.history
      .map((k) => k.flightMs)
      .filter((v): v is number => v !== null);

    const meanDwell = dwells.reduce((a, b) => a + b, 0) / dwells.length;
    const meanFlight =
      flights.length > 0 ? flights.reduce((a, b) => a + b, 0) / flights.length : 180;

    // Inter-key intervals, hesitation pauses (>1.5s), and burst lengths
    const ikis: number[] = [];
    let hesitationPauses = 0;
    const bursts: number[] = [];
    let currentBurst = 1;

    for (let i = 1; i < n; i++) {
      const dt = this.history[i].downAt - this.history[i - 1].downAt;
      if (dt > 20 && dt < 2000) ikis.push(dt);
      if (dt >= 1500) {
        hesitationPauses++;
        bursts.push(currentBurst);
        currentBurst = 1;
      } else if (this.history[i].isCorrection) {
        if (currentBurst > 1) bursts.push(currentBurst);
        currentBurst = 0;
      } else {
        currentBurst++;
      }
    }
    if (currentBurst > 0) bursts.push(currentBurst);
    const meanBurstLength =
      bursts.length > 0 ? Math.round(bursts.reduce((a, b) => a + b, 0) / bursts.length) : n;

    const meanIki = ikis.length > 0 ? ikis.reduce((a, b) => a + b, 0) / ikis.length : 220;
    const stdIki =
      ikis.length > 1
        ? Math.sqrt(ikis.reduce((acc, v) => acc + (v - meanIki) ** 2, 0) / ikis.length)
        : 40;
    const rhythmIrregularity = Math.min(1, stdIki / Math.max(80, meanIki));

    const spanSec = Math.max(1.5, (this.history[n - 1].upAt - this.history[0].downAt) / 1000);
    const typingSpeedWpm = Math.min(160, Math.round(n / 5 / (spanSec / 60)));

    const corrections = this.history.filter((k) => k.isCorrection).length;
    const undoCount = this.history.filter((k) => k.isUndo).length;
    const backspaceRate = corrections / n;
    const rolloverRatio = this.history.filter((k) => k.hadOverlap).length / n;

    const speedNorm = Math.min(1, typingSpeedWpm / 85);
    const dwellTension = Math.max(0, Math.min(1, Math.abs(meanDwell - 95) / 90));
    const pauseStress = clamp01(hesitationPauses / 5);
    const undoStress = clamp01(undoCount / 3);
    const burstPenalty = clamp01(1 - meanBurstLength / 18);

    const stress = clamp01(
      0.3 * Math.min(1, backspaceRate * 4.5) +
        0.25 * rhythmIrregularity +
        0.15 * dwellTension +
        0.12 * pauseStress +
        0.1 * undoStress +
        0.08 * burstPenalty
    );

    const arousal = clamp(
      speedNorm * 0.95 +
        rhythmIrregularity * 0.4 +
        backspaceRate * 0.85 +
        rolloverRatio * 0.3 -
        pauseStress * 0.35 -
        0.55,
      -1,
      1
    );

    const valence = clamp(
      0.4 +
        rolloverRatio * 0.35 -
        backspaceRate * 2.2 -
        rhythmIrregularity * 0.55 -
        undoStress * 0.45 +
        (1 - stress) * 0.25,
      -1,
      1
    );

    const secSinceLast = (now - this.history[n - 1].upAt) / 1000;
    const recencyFactor = Math.max(0, 1 - secSinceLast / 15);
    const sampleFactor = Math.min(1, n / 15);
    const confidence = clamp01(0.86 * recencyFactor * sampleFactor);

    return {
      dwellTimeMs: Math.round(meanDwell),
      flightTimeMs: Math.round(meanFlight),
      typingSpeedWpm,
      rhythmIrregularity: Number(rhythmIrregularity.toFixed(2)),
      backspaceRate: Number(backspaceRate.toFixed(3)),
      rolloverRatio: Number(rolloverRatio.toFixed(2)),
      hesitationPauses,
      meanBurstLength,
      undoCount,
      keystrokesWindow: n,
      affect: {
        valence,
        arousal,
        stress,
        confidence,
        active: this.isListening,
        source: 'live',
      },
    };
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return clamp(v, 0, 1);
}
