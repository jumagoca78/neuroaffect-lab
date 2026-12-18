import React, { useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { VoiceMetrics } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';

interface VoiceCardProps {
  metrics: VoiceMetrics;
  micActive: boolean;
  micError: string | null;
  onToggleMic: () => void;
  weightPct: number;
}

export const VoiceCard: React.FC<VoiceCardProps> = ({
  metrics,
  micActive,
  micError,
  onToggleMic,
  weightPct,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 260;
    const h = 105;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);

    const bars = metrics.spectrum;
    const barW = w / Math.max(1, bars.length);
    for (let i = 0; i < bars.length; i++) {
      const bh = bars[i] * (h - 14);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
      ctx.fillRect(i * barW + 1, h - bh, Math.max(2, barW - 2), bh);
    }

    const wave = metrics.waveform;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < wave.length; i++) {
      const x = (i / Math.max(1, wave.length - 1)) * w;
      const y = h / 2 + wave[i] * (h * 0.4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [metrics]);

  return (
    <div className="modality-card">
      <div className="modality-header">
        <div>
          <span className="modality-tag tag-emerald">{t.voiceTag}</span>
          <h3>{t.voiceTitle}</h3>
        </div>
        <div className="header-actions">
          <span className="weight-pill">W: {weightPct}%</span>
          <button className={`icon-btn ${micActive ? 'active' : ''}`} onClick={onToggleMic}>
            {micActive ? <Mic size={14} /> : <MicOff size={14} />}
            <span>{micActive ? t.sourceLive : t.enableMic}</span>
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="voice-canvas" />
      {micError && <div className="inline-error">{micError}</div>}

      {/* 13-band MFCC Compact Strip */}
      <div className="mfcc-strip" title="13 Mel-Frequency Cepstral Coefficients">
        <span className="mfcc-label">MFCC-13</span>
        <div className="mfcc-bars">
          {metrics.mfccs.map((c, idx) => (
            <div key={idx} className="mfcc-cell" title={`MFCC[${idx}]: ${c}`}>
              <div
                className="mfcc-fill"
                style={{
                  height: `${Math.max(12, Math.round(Math.abs(c) * 100))}%`,
                  background: c >= 0 ? '#34d399' : '#38bdf8',
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="metric-grid-3">
        <div className="metric-tile">
          <span>{t.pitchF0}</span>
          <strong>{metrics.pitchHz > 0 ? `${metrics.pitchHz} Hz` : '—'}</strong>
        </div>
        <div className="metric-tile">
          <span>{t.jitterShim}</span>
          <strong>
            {metrics.jitterPct}% / {metrics.shimmerPct}%
          </strong>
        </div>
        <div className="metric-tile">
          <span>{t.hnrClarity}</span>
          <strong>{metrics.hnrDb} dB</strong>
        </div>
        <div className="metric-tile">
          <span>{t.speakRate}</span>
          <strong>{metrics.speakingRateSps} syl/s</strong>
        </div>
        <div className="metric-tile">
          <span>{t.pauseRatio}</span>
          <strong>{Math.round(metrics.pauseRatio * 100)}%</strong>
        </div>
        <div className="metric-tile">
          <span>{t.centroidLabel}</span>
          <strong>{metrics.spectralCentroidHz > 0 ? `${metrics.spectralCentroidHz} Hz` : '—'}</strong>
        </div>
      </div>

      <div className="modality-footer-note">
        RMS {Math.round(metrics.rmsEnergy * 100)}% · ZCR {metrics.zeroCrossingRate.toFixed(2)} · {t.voicedLabel}{' '}
        {Math.round(metrics.voicedRatio * 100)}%
      </div>
    </div>
  );
};
