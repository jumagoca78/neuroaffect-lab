import React, { useState } from 'react';
import { Keyboard, RotateCcw } from 'lucide-react';
import { KeyboardMetrics } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';

interface KeyboardCardProps {
  metrics: KeyboardMetrics;
  weightPct: number;
  enabled: boolean;
  onToggle: () => void;
  onReset: () => void;
}

export const KeyboardCard: React.FC<KeyboardCardProps> = ({
  metrics,
  weightPct,
  enabled,
  onToggle,
  onReset,
}) => {
  const [sampleText, setSampleText] = useState('');
  const { t } = useI18n();
  const sourceLabel =
    metrics.affect.source === 'live'
      ? t.sourceLive
      : metrics.affect.source === 'simulated'
        ? t.sourceSimulated
        : t.sourceOff;

  return (
    <div className="modality-card">
      <div className="modality-header">
        <div>
          <span className="modality-tag tag-amber">{t.keyboardTag}</span>
          <h3>{t.keyboardTitle}</h3>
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
            <Keyboard size={13} />
            <span>{enabled ? t.sourceLive : t.enableKeyboard}</span>
          </button>
        </div>
      </div>

      <div className="typing-sandbox">
        <textarea
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          placeholder={t.typingPlaceholder}
          rows={3}
          aria-label="Live keystroke dynamics typing test"
        />
        <div className="sandbox-bar">
          <span>
            {metrics.keystrokesWindow} {t.keystrokesWindow}
          </span>
          <button
            className="mini-link-btn"
            onClick={() => {
              setSampleText('');
              onReset();
            }}
          >
            <RotateCcw size={11} /> {t.clearBtn}
          </button>
        </div>
      </div>

      <div className="metric-grid-3">
        <div className="metric-tile">
          <span>{t.dwellFlight}</span>
          <strong>
            {metrics.dwellTimeMs > 0 ? `${metrics.dwellTimeMs}/${metrics.flightTimeMs}ms` : '—'}
          </strong>
        </div>
        <div className="metric-tile">
          <span>{t.speedWpm}</span>
          <strong>{metrics.typingSpeedWpm} WPM</strong>
        </div>
        <div className="metric-tile">
          <span>{t.rolloverLabel}</span>
          <strong>{Math.round(metrics.rolloverRatio * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.backspacePct}</span>
          <strong>{Math.round(metrics.backspaceRate * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.pausesOver15}</span>
          <strong>{metrics.hesitationPauses}</strong>
        </div>
        <div className="metric-tile">
          <span>{t.burstUndo}</span>
          <strong>
            {metrics.meanBurstLength}ch · {metrics.undoCount}z
          </strong>
        </div>
      </div>

      <div className="modality-footer-note">
        {t.rhythmIrreg}: {metrics.rhythmIrregularity.toFixed(2)} · {t.stressProxy}:{' '}
        {Math.round(metrics.affect.stress * 100)}%
      </div>
    </div>
  );
};
