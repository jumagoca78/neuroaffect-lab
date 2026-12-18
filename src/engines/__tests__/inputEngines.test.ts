import { afterEach, describe, expect, it, vi } from 'vitest';
import { KeyboardDynamicsEngine } from '../keyboardEngine';
import { MouseKinematicsEngine } from '../mouseEngine';

describe('KeyboardDynamicsEngine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('captures keystrokes, dwell/flight latency, backspace rate, rollover, and Ctrl+Z undo', () => {
    const engine = new KeyboardDynamicsEngine();
    let fakeNow = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);

    engine.start();

    // Type 'a' then overlap with 'b' (rollover)
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', key: 'a' }));
    fakeNow += 50;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB', key: 'b' }));
    fakeNow += 40;
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA', key: 'a' }));
    fakeNow += 60;
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyB', key: 'b' }));

    // Backspace correction
    fakeNow += 120;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backspace', key: 'Backspace' }));
    fakeNow += 80;
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Backspace', key: 'Backspace' }));

    // Ctrl+Z Undo
    fakeNow += 100;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyZ', key: 'z', ctrlKey: true }));

    const metrics = engine.getMetrics();
    expect(metrics.keystrokesWindow).toBe(4);
    expect(metrics.dwellTimeMs).toBeGreaterThan(0);
    expect(metrics.rolloverRatio).toBeGreaterThan(0);
    expect(metrics.backspaceRate).toBeGreaterThan(0);
    expect(metrics.undoCount).toBe(1);
    expect(metrics.affect.source).toBe('live');

    engine.reset();
    expect(engine.getMetrics().keystrokesWindow).toBe(0);
    engine.stop();
  });
});

describe('MouseKinematicsEngine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('captures cursor velocity, jerk, path straightness, and scroll thrashing reversals', () => {
    const engine = new MouseKinematicsEngine();
    let fakeNow = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);

    engine.start();

    // Simulate zig-zag cursor movements
    const coords = [
      [100, 100],
      [140, 120],
      [120, 160],
      [210, 130],
      [160, 220],
      [280, 170],
      [230, 260],
      [340, 200],
    ];

    for (const [x, y] of coords) {
      fakeNow += 30;
      const ev = new Event('pointermove') as PointerEvent;
      Object.defineProperty(ev, 'clientX', { value: x });
      Object.defineProperty(ev, 'clientY', { value: y });
      window.dispatchEvent(ev);
    }

    // Simulate rapid scroll reversals (thrashing)
    fakeNow += 40;
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }));
    fakeNow += 120;
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
    fakeNow += 120;
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }));

    const metrics = engine.getMetrics();
    expect(metrics.velocityPxS).toBeGreaterThan(0);
    expect(metrics.jerkIndex).toBeGreaterThan(0);
    expect(metrics.pathStraightness).toBeLessThan(1);
    expect(metrics.scrollThrashPerMin).toBeGreaterThanOrEqual(4);
    expect(metrics.affect.source).toBe('live');

    engine.reset();
    expect(engine.getMetrics().trail).toHaveLength(0);
    engine.stop();
  });
});
