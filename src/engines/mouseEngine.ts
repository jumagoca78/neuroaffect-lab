import { MouseMetrics } from '../types/biosignals';

interface PointerSample {
  x: number;
  y: number;
  t: number;
  vx: number;
  vy: number;
  speed: number;
  accel: number;
  jerk: number;
}

interface ClickRecord {
  downAt: number;
  upAt: number;
  dwellMs: number;
  hoverHesitationMs: number;
}

interface ScrollEvent {
  t: number;
  dir: number; // +1 down, -1 up
  reversed: boolean;
}

const WINDOW_MS = 12000;

export class MouseKinematicsEngine {
  private samples: PointerSample[] = [];
  private clicks: ClickRecord[] = [];
  private scrolls: ScrollEvent[] = [];
  private pointerDownAt: number | null = null;
  private lastFastMoveAt = 0;
  private lastScrollDir = 0;
  private isListening = false;

  private handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    const prev = this.samples[this.samples.length - 1];
    if (prev && now - prev.t < 10) return;

    let vx = 0;
    let vy = 0;
    let speed = 0;
    let accel = 0;
    let jerk = 0;

    if (prev) {
      const dt = Math.max(0.01, (now - prev.t) / 1000);
      if (dt < 0.6) {
        vx = (e.clientX - prev.x) / dt;
        vy = (e.clientY - prev.y) / dt;
        speed = Math.hypot(vx, vy);
        accel = (speed - prev.speed) / dt;
        jerk = Math.abs(accel - prev.accel) / dt;
      }
    }

    if (speed > 140) {
      this.lastFastMoveAt = now;
    }

    this.samples.push({
      x: e.clientX,
      y: e.clientY,
      t: now,
      vx,
      vy,
      speed,
      accel,
      jerk,
    });

    this.prune(now);
  };

  private handlePointerDown = () => {
    this.pointerDownAt = performance.now();
  };

  private handlePointerUp = () => {
    const now = performance.now();
    if (this.pointerDownAt !== null) {
      const dwellMs = Math.max(15, Math.min(1000, now - this.pointerDownAt));
      const hoverHesitationMs =
        this.lastFastMoveAt > 0
          ? Math.max(0, Math.min(3500, this.pointerDownAt - this.lastFastMoveAt))
          : 120;
      this.clicks.push({ downAt: this.pointerDownAt, upAt: now, dwellMs, hoverHesitationMs });
      this.pointerDownAt = null;
    }
    this.prune(now);
  };

  private handleWheel = (e: WheelEvent) => {
    const now = performance.now();
    const dir = e.deltaY >= 0 ? 1 : -1;
    const prev = this.scrolls[this.scrolls.length - 1];
    const reversed =
      this.lastScrollDir !== 0 &&
      dir !== this.lastScrollDir &&
      prev !== undefined &&
      now - prev.t < 1400;
    this.lastScrollDir = dir;
    this.scrolls.push({ t: now, dir, reversed });
    this.prune(now);
  };

  private prune(now: number) {
    const cutoff = now - WINDOW_MS;
    while (this.samples.length > 0 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
    if (this.samples.length > 380) {
      this.samples.splice(0, this.samples.length - 380);
    }
    const clickCutoff = now - 30000;
    while (this.clicks.length > 0 && this.clicks[0].upAt < clickCutoff) {
      this.clicks.shift();
    }
    while (this.scrolls.length > 0 && this.scrolls[0].t < clickCutoff) {
      this.scrolls.shift();
    }
  }

  start() {
    if (this.isListening) return;
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
    window.addEventListener('pointerup', this.handlePointerUp, { passive: true });
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    this.isListening = true;
  }

  stop() {
    if (!this.isListening) return;
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('wheel', this.handleWheel);
    this.isListening = false;
  }

  reset() {
    this.samples = [];
    this.clicks = [];
    this.scrolls = [];
    this.lastScrollDir = 0;
  }

  getMetrics(): MouseMetrics {
    const now = performance.now();
    this.prune(now);

    const n = this.samples.length;
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);

    const trail = this.samples.slice(-80).map((s) => ({
      x: clamp01(s.x / vw),
      y: clamp01(s.y / vh),
      speed: Math.min(1, s.speed / 1800),
    }));

    const scrollReversals = this.scrolls.filter((s) => s.reversed).length;
    const scrollThrashPerMin = Math.round(scrollReversals * 2); // 30s -> /min

    if (n < 6) {
      return {
        velocityPxS: 0,
        accelerationPxS2: 0,
        jerkIndex: 0,
        pathStraightness: 1,
        directionFlipsPerSec: 0,
        clickDwellMs: 0,
        clicksPerMin: 0,
        scrollThrashPerMin,
        hoverHesitationMs: 0,
        overshootCount: 0,
        subMovementPeaks: 1,
        trail,
        affect: {
          valence: 0,
          arousal: 0,
          stress: 0.2,
          confidence: scrollThrashPerMin > 0 ? 0.3 : 0,
          active: this.isListening,
          source: this.isListening ? 'live' : 'off',
        },
      };
    }

    const recent = this.samples.slice(-65);
    const meanSpeed = recent.reduce((a, s) => a + s.speed, 0) / recent.length;
    const meanAbsAccel = recent.reduce((a, s) => a + Math.abs(s.accel), 0) / recent.length;
    const meanJerk = recent.reduce((a, s) => a + s.jerk, 0) / recent.length;

    // Path efficiency, flips, target overshoots, and sub-movement velocity peaks
    const seg = recent.slice(-30);
    let pathLen = 0;
    let flips = 0;
    let overshootCount = 0;
    let velocityPeaks = 0;

    for (let i = 1; i < seg.length; i++) {
      const dx = seg[i].x - seg[i - 1].x;
      const dy = seg[i].y - seg[i - 1].y;
      pathLen += Math.hypot(dx, dy);
      if (i >= 2) {
        const prevDx = seg[i - 1].x - seg[i - 2].x;
        const prevDy = seg[i - 1].y - seg[i - 2].y;
        const dot = dx * prevDx + dy * prevDy;
        if (dx * prevDx < -1.5 || dy * prevDy < -1.5) flips++;
        // Acute >135 deg reversal after rapid movement = target overshoot correction
        if (dot < -25 && seg[i - 1].speed > 260) overshootCount++;
        // Local velocity peak detection (sub-movement fragmentation)
        if (
          seg[i - 1].speed > 120 &&
          seg[i - 1].speed > seg[i - 2].speed &&
          seg[i - 1].speed > seg[i].speed
        ) {
          velocityPeaks++;
        }
      }
    }

    const straightDist = Math.hypot(
      seg[seg.length - 1].x - seg[0].x,
      seg[seg.length - 1].y - seg[0].y
    );
    const pathStraightness = pathLen > 8 ? clamp01(straightDist / pathLen) : 1;

    const segDurationSec = Math.max(0.25, (seg[seg.length - 1].t - seg[0].t) / 1000);
    const directionFlipsPerSec = Math.min(25, flips / segDurationSec);
    const subMovementPeaks = Number(Math.max(1, velocityPeaks / Math.max(1, segDurationSec * 1.4)).toFixed(1));

    const jerkIndex = clamp01(Math.log10(1 + meanJerk / 8000) / 2.2);

    const meanClickDwell =
      this.clicks.length > 0
        ? this.clicks.reduce((a, c) => a + c.dwellMs, 0) / this.clicks.length
        : 95;
    const hoverHesitationMs =
      this.clicks.length > 0
        ? this.clicks.reduce((a, c) => a + c.hoverHesitationMs, 0) / this.clicks.length
        : 180;
    const clicksPerMin = Math.round(this.clicks.length * 2);

    const speedNorm = clamp01(meanSpeed / 1500);
    const flipNorm = clamp01(directionFlipsPerSec / 10);
    const thrashNorm = clamp01(scrollThrashPerMin / 14);
    const overshootNorm = clamp01(overshootCount / 5);
    const fragNorm = clamp01((subMovementPeaks - 1) / 4);

    const stress = clamp01(
      0.3 * jerkIndex +
        0.22 * flipNorm +
        0.16 * (1 - pathStraightness) +
        0.16 * thrashNorm +
        0.09 * overshootNorm +
        0.07 * fragNorm
    );

    const arousal = clamp(
      speedNorm * 0.8 + jerkIndex * 0.55 + flipNorm * 0.35 + thrashNorm * 0.4 - 0.7,
      -1,
      1
    );
    const valence = clamp(
      0.35 +
        pathStraightness * 0.35 -
        jerkIndex * 0.75 -
        flipNorm * 0.45 -
        thrashNorm * 0.45 -
        overshootNorm * 0.25,
      -1,
      1
    );

    const lastActivityAt = Math.max(
      this.samples[n - 1].t,
      this.scrolls[this.scrolls.length - 1]?.t ?? 0
    );
    const secSinceMove = (now - lastActivityAt) / 1000;
    const recency = Math.max(0, 1 - secSinceMove / 8);
    const confidence = clamp01(0.75 * recency * Math.min(1, n / 20));

    return {
      velocityPxS: Math.round(meanSpeed),
      accelerationPxS2: Math.round(meanAbsAccel),
      jerkIndex: Number(jerkIndex.toFixed(2)),
      pathStraightness: Number(pathStraightness.toFixed(2)),
      directionFlipsPerSec: Number(directionFlipsPerSec.toFixed(1)),
      clickDwellMs: Math.round(meanClickDwell),
      clicksPerMin,
      scrollThrashPerMin,
      hoverHesitationMs: Math.round(hoverHesitationMs),
      overshootCount,
      subMovementPeaks,
      trail,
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
