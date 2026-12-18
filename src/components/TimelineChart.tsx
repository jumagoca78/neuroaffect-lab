import React from 'react';
import { TimelinePoint } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';

interface TimelineChartProps {
  history: TimelinePoint[];
}

export const TimelineChart: React.FC<TimelineChartProps> = ({ history }) => {
  const { t } = useI18n();
  const width = 460;
  const height = 165;
  const padX = 28;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const pts = history.slice(-60);

  const buildPath = (getter: (p: TimelinePoint) => number) => {
    if (pts.length < 2) return '';
    return pts
      .map((p, idx) => {
        const x = padX + (idx / Math.max(1, pts.length - 1)) * innerW;
        const val = Math.max(0, Math.min(1, getter(p)));
        const y = padY + (1 - val) * innerH;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const stressPath = buildPath((p) => p.stressIndex / 100);
  const valencePath = buildPath((p) => (p.valence + 1) / 2);
  const arousalPath = buildPath((p) => (p.arousal + 1) / 2);

  return (
    <div className="timeline-box">
      <svg viewBox={`0 0 ${width} ${height}`} className="timeline-svg" preserveAspectRatio="none">
        {[0, 0.25, 0.5, 0.75, 1].map((g) => {
          const y = padY + (1 - g) * innerH;
          return (
            <g key={g}>
              <line
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="rgba(148,163,184,0.12)"
                strokeWidth="1"
              />
              <text
                x={4}
                y={y + 3}
                fill="#64748b"
                fontSize="9"
                fontFamily="monospace"
              >
                {Math.round(g * 100)}
              </text>
            </g>
          );
        })}

        {valencePath && (
          <path d={valencePath} fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
        )}
        {arousalPath && (
          <path d={arousalPath} fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
        )}
        {stressPath && (
          <path d={stressPath} fill="none" stroke="#fb7185" strokeWidth="2.4" strokeLinecap="round" />
        )}
      </svg>

      <div className="timeline-legend">
        <span><i style={{ background: '#fb7185' }} /> {t.stressIndex}</span>
        <span><i style={{ background: '#34d399' }} /> {t.valenceScale}</span>
        <span><i style={{ background: '#38bdf8' }} /> {t.arousalScale}</span>
      </div>
    </div>
  );
};
