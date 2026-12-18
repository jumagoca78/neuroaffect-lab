import React, { useState } from 'react';
import { AlertTriangle, Brain, CheckCircle2, Play, PlusCircle, Trash2 } from 'lucide-react';
import {
  EMOTION_COLORS,
  EMOTION_LABELS,
  EmotionLabel,
  FusedEmotionState,
  LatencyStats,
  TrainingSample,
  ValidationReport,
} from '../types/biosignals';
import { FEATURE_NAMES } from '../engines/fusionEngine';
import { useI18n } from '../i18n/LanguageContext';

interface CalibrationLabProps {
  fused: FusedEmotionState;
  latency: LatencyStats;
  samples: TrainingSample[];
  validationReport: ValidationReport | null;
  modelTrained: boolean;
  usePersonalizedModel: boolean;
  onCaptureSample: (label: EmotionLabel) => void;
  onSeedBalancedDataset: () => void;
  onSeedImbalancedDataset: () => void;
  onTrainModel: () => void;
  onClearSamples: () => void;
  onTogglePersonalized: (enabled: boolean) => void;
}

const SHORT_LABELS: Record<EmotionLabel, string> = {
  'Calm / Flow': 'Calm',
  'Joy / Engaged': 'Joy',
  'Stressed / Anxious': 'Stress',
  'Frustrated / Angry': 'Frust',
  'Fatigued / Sad': 'Fatig',
  'Alert / Surprised': 'Alert',
};

export const CalibrationLab: React.FC<CalibrationLabProps> = ({
  fused,
  latency,
  samples,
  validationReport,
  modelTrained,
  usePersonalizedModel,
  onCaptureSample,
  onSeedBalancedDataset,
  onSeedImbalancedDataset,
  onTrainModel,
  onClearSamples,
  onTogglePersonalized,
}) => {
  const [selectedLabel, setSelectedLabel] = useState<EmotionLabel>('Calm / Flow');
  const { t } = useI18n();

  const counts = EMOTION_LABELS.reduce((acc, lbl) => {
    acc[lbl] = samples.filter((s) => s.label === lbl).length;
    return acc;
  }, {} as Record<EmotionLabel, number>);

  const lossHistory = validationReport?.lossHistory ?? [];
  const lossW = 360;
  const lossH = 115;
  const maxLoss = Math.max(2.0, ...lossHistory);
  const lossPath =
    lossHistory.length > 1
      ? lossHistory
          .map((l, idx) => {
            const x = 16 + (idx / (lossHistory.length - 1)) * (lossW - 32);
            const y = 12 + (1 - Math.min(1, l / maxLoss)) * (lossH - 24);
            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ')
      : '';

  return (
    <div className="lab-layout">
      <div className="panel-card">
        <div className="panel-title-row">
          <div>
            <span className="modality-tag tag-cyan">{t.calTag}</span>
            <h2>{t.calTitle}</h2>
          </div>
          <div className="mode-switch-inline">
            <button
              className={`seg-btn ${!usePersonalizedModel ? 'active' : ''}`}
              onClick={() => onTogglePersonalized(false)}
            >
              {t.litFusionBtn}
            </button>
            <button
              className={`seg-btn ${usePersonalizedModel ? 'active' : ''}`}
              onClick={() => onTogglePersonalized(true)}
              disabled={!modelTrained}
            >
              {t.persMlpBtn}{' '}
              {modelTrained && validationReport
                ? `(F1 ${Math.round(validationReport.macroF1 * 100)}%)`
                : `(${t.untrainedLabel})`}
            </button>
          </div>
        </div>

        <p className="panel-desc">
          {t.calDescPrefix} <strong>{t.calDescSplit}</strong>, <strong>{t.calDescMatrix}</strong>,{' '}
          <strong>{t.calDescMacro}</strong>, <strong>{t.calDescOverfit}</strong>. {t.calDescLatency}{' '}
          <code>p50 {latency.p50Ms} ms</code> · <code>p95 {latency.p95Ms} ms</code> ({latency.hz}{' '}
          Hz).
        </p>

        <div className="capture-controls">
          <div className="label-pills">
            {EMOTION_LABELS.map((lbl) => (
              <button
                key={lbl}
                className={`emotion-pill ${selectedLabel === lbl ? 'selected' : ''}`}
                style={{
                  borderColor: selectedLabel === lbl ? EMOTION_COLORS[lbl] : undefined,
                }}
                onClick={() => setSelectedLabel(lbl)}
              >
                <span className="dot" style={{ background: EMOTION_COLORS[lbl] }} />
                {t.emotions[lbl]}
                <span className="count-badge">{counts[lbl]}</span>
              </button>
            ))}
          </div>

          <div className="action-row">
            <button className="primary-btn" onClick={() => onCaptureSample(selectedLabel)}>
              <PlusCircle size={15} /> {t.captureSnapshot} &ldquo;{t.emotions[selectedLabel]}&rdquo;
            </button>
            <button className="secondary-btn" onClick={onSeedBalancedDataset}>
              <Brain size={15} /> {t.seedBalanced}
            </button>
            <button className="ghost-btn" onClick={onSeedImbalancedDataset}>
              <AlertTriangle size={14} /> {t.seedImbalanced}
            </button>
            <button className="accent-btn" onClick={onTrainModel} disabled={samples.length < 6}>
              <Play size={15} /> {t.trainValidate} ({samples.length} {t.samplesWord})
            </button>
            <button className="ghost-btn" onClick={onClearSamples} disabled={samples.length === 0}>
              <Trash2 size={14} /> {t.resetBtn}
            </button>
          </div>
        </div>

        {/* Validation KPI Row */}
        {validationReport && (
          <div className="val-kpi-grid">
            <div className="kpi-tile">
              <span>
                {t.trainAccLabel} ({validationReport.trainCount})
              </span>
              <strong>{Math.round(validationReport.trainAccuracy * 100)}%</strong>
            </div>
            <div className="kpi-tile">
              <span>
                {t.testAccLabel} ({validationReport.testCount})
              </span>
              <strong>{Math.round(validationReport.testAccuracy * 100)}%</strong>
            </div>
            <div className="kpi-tile">
              <span>{t.macroF1Label}</span>
              <strong className={validationReport.macroF1 >= 0.8 ? 'emerald-text' : 'amber-text'}>
                {validationReport.macroF1.toFixed(2)}
              </strong>
            </div>
            <div className="kpi-tile">
              <span>{t.overfitGapLabel}</span>
              <strong className={validationReport.overfitGap > 0.15 ? 'rose-text' : 'emerald-text'}>
                {validationReport.overfitGap >= 0 ? '+' : ''}
                {Math.round(validationReport.overfitGap * 100)}%
              </strong>
            </div>
          </div>
        )}

        <div className="lab-grid-2">
          <div className="sub-card">
            <h4>{t.lossMatrixTitle}</h4>
            {validationReport && lossHistory.length > 1 ? (
              <>
                <svg viewBox={`0 0 ${lossW} ${lossH}`} className="loss-svg">
                  <line
                    x1="16"
                    x2={lossW - 16}
                    y1={lossH - 12}
                    y2={lossH - 12}
                    stroke="rgba(148,163,184,0.2)"
                  />
                  <path d={lossPath} fill="none" stroke="#22d3ee" strokeWidth="2.4" />
                </svg>

                <div className="train-summary" style={{ marginBottom: 12 }}>
                  {validationReport.overfitGap > 0.15 ? (
                    <AlertTriangle size={14} className="amber-text" />
                  ) : (
                    <CheckCircle2 size={14} className="emerald-text" />
                  )}
                  <span>
                    {t.finalLossLabel}: <strong>{lossHistory[lossHistory.length - 1]}</strong> ·{' '}
                    {validationReport.overfitGap > 0.15 ? t.overfitWarn : t.healthyGen}
                  </span>
                </div>

                <div className="cm-wrap">
                  <table className="cm-table">
                    <thead>
                      <tr>
                        <th>{t.actualPredHeader}</th>
                        {EMOTION_LABELS.map((lbl) => (
                          <th key={lbl}>{t.emotionsShort[lbl] ?? SHORT_LABELS[lbl]}</th>
                        ))}
                        <th>{t.precRecHeader}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {EMOTION_LABELS.map((rowLbl, rIdx) => (
                        <tr key={rowLbl}>
                          <td className="cm-row-label">{t.emotionsShort[rowLbl] ?? SHORT_LABELS[rowLbl]}</td>
                          {EMOTION_LABELS.map((colLbl, cIdx) => {
                            const val = validationReport.confusionMatrix[rIdx][cIdx];
                            const isDiag = rIdx === cIdx;
                            return (
                              <td
                                key={colLbl}
                                className={`cm-cell ${
                                  val > 0 ? (isDiag ? 'cm-good' : 'cm-err') : 'cm-zero'
                                }`}
                              >
                                {val}
                              </td>
                            );
                          })}
                          <td className="cm-pr">
                            {Math.round(validationReport.precisionByClass[rowLbl] * 100)}/
                            {Math.round(validationReport.recallByClass[rowLbl] * 100)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="empty-state-box">{t.calEmptyHint}</div>
            )}
          </div>

          <div className="sub-card">
            <h4>{t.liveFeatureVectorTitle}</h4>
            <div className="feature-vector-grid">
              {FEATURE_NAMES.map((name, idx) => {
                const v = fused.featureVector[idx] ?? 0;
                return (
                  <div key={name} className="fv-item">
                    <div className="fv-meta">
                      <span>{t.featureNames[idx] ?? name}</span>
                      <code>{v.toFixed(2)}</code>
                    </div>
                    <div className="mini-bar">
                      <div className="mini-fill cyan" style={{ width: `${Math.round(v * 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
