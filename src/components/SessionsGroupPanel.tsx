import React, { useMemo, useState } from 'react';
import { BarChart3, BookOpenCheck, CheckCircle2, Download, FileText, Play, Trash2 } from 'lucide-react';
import { EMOTION_COLORS, RecordedTestSession } from '../types/biosignals';
import { exportSessionsToCsv } from '../storage/accountStore';
import {
  buildSessionMarkdownReport,
  interpretGroupComparison,
  interpretRecordedSession,
} from '../engines/reportInterpreter';
import { useI18n } from '../i18n/LanguageContext';

interface SessionsGroupPanelProps {
  sessions: RecordedTestSession[];
  onDeleteSession: (sessionId: string) => void;
  onRequestNewSession: () => void;
}

interface GroupSummary {
  groupName: string;
  count: number;
  avgDurationSec: number;
  avgStress: number;
  peakStress: number;
  avgLoad: number;
  avgHr: number;
  avgHrv: number;
  avgBackspace: number;
  avgScrollThrash: number;
}

export const SessionsGroupPanel: React.FC<SessionsGroupPanelProps> = ({
  sessions,
  onDeleteSession,
  onRequestNewSession,
}) => {
  const { lang, t } = useI18n();
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const groupSummaries = useMemo<GroupSummary[]>(() => {
    const map = new Map<string, RecordedTestSession[]>();
    for (const s of sessions) {
      const arr = map.get(s.groupName) ?? [];
      arr.push(s);
      map.set(s.groupName, arr);
    }

    const out: GroupSummary[] = [];
    map.forEach((list, groupName) => {
      const n = list.length;
      const mean = (fn: (s: RecordedTestSession) => number) =>
        Math.round(list.reduce((acc, s) => acc + fn(s), 0) / n);
      out.push({
        groupName,
        count: n,
        avgDurationSec: mean((s) => s.durationSec),
        avgStress: mean((s) => s.avgStress),
        peakStress: Math.max(...list.map((s) => s.peakStress)),
        avgLoad: mean((s) => s.avgCognitiveLoad),
        avgHr: mean((s) => s.avgHrBpm),
        avgHrv: mean((s) => s.avgHrvMs),
        avgBackspace: mean((s) => s.avgBackspacePct),
        avgScrollThrash: mean((s) => s.avgScrollThrash),
      });
    });
    return out;
  }, [sessions]);

  const visibleSessions =
    groupFilter === 'ALL' ? sessions : sessions.filter((s) => s.groupName === groupFilter);

  const activeSession =
    visibleSessions.find((s) => s.id === selectedSessionId) ?? visibleSessions[0] ?? null;

  const activeInterpretation = useMemo(
    () => (activeSession ? interpretRecordedSession(activeSession, lang) : null),
    [activeSession, lang]
  );

  const abComparisonNarrative = useMemo(
    () => interpretGroupComparison(sessions, lang),
    [sessions, lang]
  );

  const handleExportCsv = () => {
    const csv = exportSessionsToCsv(visibleSessions, lang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neuroaffect-grouped-sessions-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdownReport = () => {
    const md = buildSessionMarkdownReport(visibleSessions, lang);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neuroaffect-scientific-report-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (sessions.length === 0) {
    return (
      <div className="panel-card">
        <div className="empty-state-box">
          <p style={{ marginBottom: 12 }}>{t.noSessionsYet}</p>
          <button className="accent-btn" onClick={onRequestNewSession}>
            <Play size={14} /> {t.startSessionBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sessions-panel-stack">
      {/* Group-by-Group A/B Comparison Cards + Literature Narrative */}
      <div className="panel-card">
        <div className="panel-title-row">
          <div>
            <span className="modality-tag tag-violet">{t.groupedSessionsTab}</span>
            <h3>
              <BarChart3 size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
              {t.groupComparisonTitle}
            </h3>
          </div>
          <div className="action-row">
            <button className="primary-btn compact-btn" onClick={handleExportMarkdownReport}>
              <FileText size={13} /> {t.exportSciReport}
            </button>
            <button className="secondary-btn compact-btn" onClick={handleExportCsv}>
              <Download size={13} /> {t.exportSessionsCsv}
            </button>
            <button className="accent-btn compact-btn" onClick={onRequestNewSession}>
              <Play size={13} /> {t.startSessionBtn}
            </button>
          </div>
        </div>

        <div className="group-cards-grid">
          {groupSummaries.map((g) => (
            <div
              key={g.groupName}
              className={`group-summary-card ${groupFilter === g.groupName ? 'selected' : ''}`}
              onClick={() => setGroupFilter((prev) => (prev === g.groupName ? 'ALL' : g.groupName))}
            >
              <div className="row-between" style={{ marginBottom: 8 }}>
                <strong>{g.groupName}</strong>
                <span className="count-badge">
                  {g.count} {t.sessionsWord}
                </span>
              </div>

              <div className="metric-grid-3" style={{ marginBottom: 6 }}>
                <div className="metric-tile">
                  <span>{t.avgStressCol}</span>
                  <strong className={g.avgStress >= 65 ? 'rose-text' : g.avgStress >= 40 ? 'amber-text' : 'emerald-text'}>
                    {g.avgStress}/100
                  </strong>
                </div>
                <div className="metric-tile">
                  <span>{t.peakStressCol}</span>
                  <strong>{g.peakStress}/100</strong>
                </div>
                <div className="metric-tile">
                  <span>{t.avgLoadCol}</span>
                  <strong>{g.avgLoad}/100</strong>
                </div>
              </div>

              <div className="modality-footer-note">
                HR {g.avgHr} bpm · HRV {g.avgHrv} ms · Err {g.avgBackspace}% · Scroll {g.avgScrollThrash}/m ·{' '}
                {g.avgDurationSec}s
              </div>
            </div>
          ))}
        </div>

        {abComparisonNarrative && (
          <div className="lit-callout">
            <div className="lit-callout-head">
              <BookOpenCheck size={15} className="cyan-text" />
              <strong>{t.abLiteratureTitle}</strong>
            </div>
            <p>{abComparisonNarrative}</p>
          </div>
        )}
      </div>

      {/* Individual Recorded Sessions Table */}
      <div className="panel-card">
        <div className="filter-pills">
          <button
            className={`seg-btn ${groupFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setGroupFilter('ALL')}
          >
            {t.allFilter} ({sessions.length})
          </button>
          {groupSummaries.map((g) => (
            <button
              key={g.groupName}
              className={`seg-btn ${groupFilter === g.groupName ? 'active' : ''}`}
              onClick={() => setGroupFilter(g.groupName)}
            >
              {g.groupName} ({g.count})
            </button>
          ))}
        </div>

        <div className="table-scroll">
          <table className="lib-table">
            <thead>
              <tr>
                <th>{t.sessionGroupName}</th>
                <th>{t.sessionTestName}</th>
                <th>{t.participantCol}</th>
                <th>{t.durationCol}</th>
                <th>{t.emotionCol}</th>
                <th>{t.avgStressCol} / {t.peakStressCol}</th>
                <th>{t.avgLoadCol}</th>
                <th>HR / HRV</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visibleSessions.map((s) => {
                const isSelected = activeSession?.id === s.id;
                return (
                  <tr
                    key={s.id}
                    className={isSelected ? 'selected-session-row' : 'clickable-row'}
                    onClick={() => setSelectedSessionId(s.id)}
                  >
                    <td>
                      <span className="iso-pill">{s.groupName}</span>
                    </td>
                    <td>
                      <strong>{s.testName}</strong>
                      {s.notes && <div className="limitation-note">{s.notes}</div>}
                    </td>
                    <td className="mono-cell">{s.participantCode}</td>
                    <td className="mono-cell">
                      {s.durationSec}s ({s.sampleCount})
                    </td>
                    <td>
                      <span className="dot" style={{ background: EMOTION_COLORS[s.dominantEmotion], marginRight: 6 }} />
                      {t.emotions[s.dominantEmotion]}
                    </td>
                    <td className="mono-cell">
                      <strong>{s.avgStress}</strong> / {s.peakStress}
                    </td>
                    <td className="mono-cell">{s.avgCognitiveLoad}/100</td>
                    <td className="mono-cell">
                      {s.avgHrBpm} bpm / {s.avgHrvMs} ms
                    </td>
                    <td>
                      <button
                        className="icon-mini-btn danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession(s.id);
                        }}
                        title="Delete session"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Literature-Backed Interpretation for Selected Session */}
      {activeSession && activeInterpretation && (
        <div className="panel-card">
          <div className="panel-title-row">
            <div>
              <span className={`prio-pill ${activeInterpretation.riskLevel === 'high' ? 'high' : activeInterpretation.riskLevel === 'moderate' ? 'medium' : 'low'}`}>
                {activeInterpretation.headline}
              </span>
              <h3>
                <BookOpenCheck size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
                {t.litInterpretationTitle}: {activeSession.testName} ({activeSession.participantCode})
              </h3>
            </div>
            <span className="iso-pill">{activeSession.groupName}</span>
          </div>

          <div className="findings-grid">
            {activeInterpretation.findings.map((f) => (
              <div key={f.domain} className="finding-card">
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <strong>{f.domain}</strong>
                  <span className={`prio-pill ${f.severity === 'high' ? 'high' : f.severity === 'moderate' ? 'medium' : 'low'}`}>
                    {f.severity}
                  </span>
                </div>
                <p className="finding-text">{f.text}</p>
                <div className="finding-citation">{f.citation}</div>
              </div>
            ))}
          </div>

          <div className="qa-recs-box">
            <h4>{t.qaRecommendationsTitle}</h4>
            <ul>
              {activeInterpretation.qaRecommendations.map((rec, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={14} className="emerald-text" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
