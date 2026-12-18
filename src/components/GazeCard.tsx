import React, { useEffect, useRef } from 'react';
import { Eye } from 'lucide-react';
import { EyeGazeMetrics } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface GazeCardProps {
  metrics: EyeGazeMetrics;
  weightPct: number;
}

export const GazeCard: React.FC<GazeCardProps> = ({ metrics, weightPct }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { t } = useI18n();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const sourceLabel =
    metrics.affect.source === 'live'
      ? t.sourceLive
      : metrics.affect.source === 'simulated'
        ? t.sourceSimulated
        : t.sourceOff;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 260;
    const h = 135;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = isLight ? 'rgba(100, 116, 139, 0.28)' : 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.beginPath();
    ctx.moveTo(w / 2, 10);
    ctx.lineTo(w / 2, h - 10);
    ctx.moveTo(10, h / 2);
    ctx.lineTo(w - 10, h / 2);
    ctx.stroke();

    const toPt = (gx: number, gy: number) => ({
      x: w / 2 + gx * (w * 0.41),
      y: h / 2 + gy * (h * 0.39),
    });

    const trail = metrics.gazeTrail;
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const a = toPt(trail[i - 1].x, trail[i - 1].y);
        const b = toPt(trail[i].x, trail[i].y);
        ctx.strokeStyle = `rgba(56, 189, 248, ${((i / trail.length) * 0.65).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    const cur = toPt(metrics.gazeX, metrics.gazeY);
    const radius = 12 + metrics.gazeEntropy * 16;
    ctx.beginPath();
    ctx.arc(cur.x, cur.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cur.x, cur.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? '#0284c7' : '#38bdf8';
    ctx.fill();
  }, [metrics, isLight]);

  return (
    <div className="modality-card">
      <div className="modality-header">
        <div>
          <span className="modality-tag tag-sky">{t.gazeTag}</span>
          <h3>{t.gazeTitle}</h3>
        </div>
        <div className="header-actions">
          <span className="weight-pill">W: {weightPct}%</span>
          <span className={`source-badge ${metrics.affect.source}`}>
            <Eye size={12} /> {sourceLabel}
          </span>
        </div>
      </div>

      <canvas ref={canvasRef} className="gaze-canvas" />

      <div className="metric-grid-3">
        <div className="metric-tile">
          <span>{t.fixationStab}</span>
          <strong>{Math.round(metrics.fixationStability * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.saccadeVel}</span>
          <strong>{Math.round(metrics.saccadeVelocity * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.perclosLabel}</span>
          <strong className={metrics.perclosPct > 15 ? 'amber-text' : ''}>
            {metrics.perclosPct}%
          </strong>
        </div>
        <div className="metric-tile">
          <span>{t.blinkRate}</span>
          <strong>{metrics.blinkRateBpm} /m</strong>
        </div>
        <div className="metric-tile">
          <span>{t.blinkDur}</span>
          <strong>{metrics.blinkDurationMs} ms</strong>
        </div>
        <div className="metric-tile">
          <span>{t.gazeEntropy}</span>
          <strong>{metrics.gazeEntropy.toFixed(2)}</strong>
        </div>
      </div>

      <div className="modality-footer-note">
        {t.gazeVector} ({metrics.gazeX.toFixed(2)}, {metrics.gazeY.toFixed(2)}) · EAR {metrics.eyeAspectRatio.toFixed(2)}
      </div>
    </div>
  );
};
