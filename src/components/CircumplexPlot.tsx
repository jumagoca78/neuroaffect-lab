import React, { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import {
  EMOTION_COLORS,
  EyeGazeMetrics,
  FusedEmotionState,
  KeyboardMetrics,
  MicroExpressionMetrics,
  MouseMetrics,
  TimelinePoint,
  VoiceMetrics,
} from '../types/biosignals';

interface CircumplexPlotProps {
  fused: FusedEmotionState;
  history: TimelinePoint[];
  micro: MicroExpressionMetrics;
  gaze: EyeGazeMetrics;
  voice: VoiceMetrics;
  keyboard: KeyboardMetrics;
  mouse: MouseMetrics;
}

export const CircumplexPlot: React.FC<CircumplexPlotProps> = ({
  fused,
  history,
  micro,
  gaze,
  voice,
  keyboard,
  mouse,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { t } = useI18n();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const size = 250;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.39;

    ctx.clearRect(0, 0, size, size);

    // Subtle radial background
    const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
    bgGrad.addColorStop(0, isLight ? 'rgba(226, 232, 240, 0.7)' : 'rgba(30, 41, 59, 0.5)');
    bgGrad.addColorStop(1, isLight ? 'rgba(241, 245, 249, 0.25)' : 'rgba(15, 23, 42, 0.15)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Concentric rings
    ctx.strokeStyle = isLight ? 'rgba(100, 116, 139, 0.25)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    [0.33, 0.66, 1].forEach((frac) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * frac, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Crosshairs (Valence = X, Arousal = Y)
    ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.35)' : 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(cx - r - 8, cy);
    ctx.lineTo(cx + r + 8, cy);
    ctx.moveTo(cx, cy - r - 8);
    ctx.lineTo(cx, cy + r + 8);
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.highArousal, cx, 14);
    ctx.fillText(t.lowArousal, cx, size - 6);
    ctx.textAlign = 'left';
    ctx.fillText(t.negVal, 6, cy - 5);
    ctx.textAlign = 'right';
    ctx.fillText(t.posVal, size - 6, cy - 5);

    // Quadrant hints
    ctx.fillStyle = isLight ? 'rgba(71, 85, 105, 0.65)' : 'rgba(148, 163, 184, 0.48)';
    ctx.font = '500 9px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.quadStress, cx - r * 0.52, cy - r * 0.45);
    ctx.fillText(t.quadJoy, cx + r * 0.52, cy - r * 0.45);
    ctx.fillText(t.quadFatigue, cx - r * 0.52, cy + r * 0.52);
    ctx.fillText(t.quadCalm, cx + r * 0.52, cy + r * 0.52);

    const toXY = (v: number, a: number) => ({
      x: cx + Math.max(-1, Math.min(1, v)) * r,
      y: cy - Math.max(-1, Math.min(1, a)) * r,
    });

    // Temporal trajectory trail
    const trail = history.slice(-30);
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const p0 = toXY(trail[i - 1].valence, trail[i - 1].arousal);
        const p1 = toXY(trail[i].valence, trail[i].arousal);
        const alpha = (i / trail.length) * 0.6;
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }

    // Individual modality dots
    const modalities = [
      { label: 'F', est: micro.affect, color: '#a78bfa' },
      { label: 'G', est: gaze.affect, color: '#38bdf8' },
      { label: 'V', est: voice.affect, color: '#34d399' },
      { label: 'K', est: keyboard.affect, color: '#fbbf24' },
      { label: 'M', est: mouse.affect, color: '#fb7185' },
    ];

    modalities.forEach((m) => {
      if (!m.est.active || m.est.confidence < 0.08) return;
      const pt = toXY(m.est.valence, m.est.arousal);
      ctx.fillStyle = m.color;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Fused primary marker
    const fp = toXY(fused.valence, fused.arousal);
    const primaryColor = EMOTION_COLORS[fused.primaryEmotion];

    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = `${primaryColor}28`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = primaryColor;
    ctx.fill();
    ctx.strokeStyle = isLight ? '#ffffff' : '#0a0e17';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [fused, history, micro, gaze, voice, keyboard, mouse, t, isLight]);

  return (
    <div className="circumplex-wrap">
      <canvas ref={canvasRef} className="circumplex-canvas" />
      <div className="circumplex-legend">
        <span><i style={{ background: '#a78bfa' }} /> {t.legendFace}</span>
        <span><i style={{ background: '#38bdf8' }} /> {t.legendGaze}</span>
        <span><i style={{ background: '#34d399' }} /> {t.legendVoice}</span>
        <span><i style={{ background: '#fbbf24' }} /> {t.legendKey}</span>
        <span><i style={{ background: '#fb7185' }} /> {t.legendMouse}</span>
      </div>
    </div>
  );
};
