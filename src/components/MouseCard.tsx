import React, { useEffect, useRef } from 'react';
import { MousePointer2, RotateCcw } from 'lucide-react';
import { MouseMetrics } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

interface MouseCardProps {
  metrics: MouseMetrics;
  weightPct: number;
  enabled: boolean;
  onToggle: () => void;
  onReset: () => void;
}

export const MouseCard: React.FC<MouseCardProps> = ({
  metrics,
  weightPct,
  enabled,
  onToggle,
  onReset,
}) => {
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
    const h = 110;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = isLight ? 'rgba(100, 116, 139, 0.25)' : 'rgba(148, 163, 184, 0.14)';
    ctx.strokeRect(1, 1, w - 2, h - 2);

    const trail = metrics.trail;
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        const alpha = (i / trail.length) * 0.9;
        const hue = Math.round(195 - b.speed * 185);
        ctx.strokeStyle = `hsla(${hue}, 90%, 62%, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.4 + b.speed * 1.8;
        ctx.beginPath();
        ctx.moveTo(a.x * w, a.y * h);
        ctx.lineTo(b.x * w, b.y * h);
        ctx.stroke();
      }
      const last = trail[trail.length - 1];
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(last.x * w, last.y * h, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = '500 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.mouseCanvasHint, w / 2, h / 2 + 4);
    }
  }, [metrics, t, isLight]);

  return (
    <div className="modality-card">
      <div className="modality-header">
        <div>
          <span className="modality-tag tag-rose">{t.mouseTag}</span>
          <h3>{t.mouseTitle}</h3>
        </div>
        <div className="header-actions">
          <span className="weight-pill">W: {weightPct}%</span>
          <span className={`source-badge ${metrics.affect.source}`}>
            {sourceLabel}
          </span>
          <button
            className={`icon-btn ${enabled ? 'active' : ''}`}
            onClick={onToggle}
            aria-pressed={enabled}
          >
            <MousePointer2 size={13} />
            <span>{enabled ? t.sourceLive : t.enableMouse}</span>
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="mouse-canvas" />

      <div className="metric-grid-3">
        <div className="metric-tile">
          <span>{t.jerkTremor}</span>
          <strong>{Math.round(metrics.jerkIndex * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.scrollThrash}</span>
          <strong className={metrics.scrollThrashPerMin >= 8 ? 'rose-text' : ''}>
            {metrics.scrollThrashPerMin} /m
          </strong>
        </div>
        <div className="metric-tile">
          <span>{t.pathEffic}</span>
          <strong>{Math.round(metrics.pathStraightness * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.hoverHesit}</span>
          <strong>{metrics.hoverHesitationMs} ms</strong>
        </div>
        <div className="metric-tile">
          <span>{t.overshootsLabel}</span>
          <strong>{metrics.overshootCount}</strong>
        </div>
        <div className="metric-tile">
          <span>{t.subPeaks}</span>
          <strong>{metrics.subMovementPeaks}</strong>
        </div>
      </div>

      <div className="modality-footer-note row-between">
        <span>
          {metrics.velocityPxS} px/s · {t.flipsLabel} {metrics.directionFlipsPerSec}/s · {t.dwellLabel}{' '}
          {metrics.clickDwellMs}ms
        </span>
        <button className="mini-link-btn" onClick={onReset}>
          <RotateCcw size={11} /> {t.resetBtn}
        </button>
      </div>
    </div>
  );
};
