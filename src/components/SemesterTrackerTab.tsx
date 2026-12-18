import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckSquare,
  Download,
  Kanban,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  BiosignalSessionSnapshot,
  EMOTION_COLORS,
  FusedEmotionState,
  IsoQualityTag,
  KanbanStatus,
  LatencyStats,
  MicroExpressionMetrics,
  EyeGazeMetrics,
  KeyboardMetrics,
  MouseMetrics,
  RecordedTestSession,
  TrackerCard,
  UserAccount,
} from '../types/biosignals';
import { exportTrackerToCsv, moveCardStatus } from '../storage/accountStore';
import { useI18n } from '../i18n/LanguageContext';
import { SessionsGroupPanel } from './SessionsGroupPanel';

interface SemesterTrackerTabProps {
  cards: TrackerCard[];
  recordedSessions: RecordedTestSession[];
  currentUser: UserAccount;
  fused: FusedEmotionState;
  micro: MicroExpressionMetrics;
  gaze: EyeGazeMetrics;
  keyboard: KeyboardMetrics;
  mouse: MouseMetrics;
  latency: LatencyStats;
  onUpdateCards: (cards: TrackerCard[]) => void;
  onDeleteSession: (sessionId: string) => void;
  onRequestNewSession: () => void;
}

const COLUMNS: Array<{ id: KanbanStatus; title: string; accent: string }> = [
  { id: 'backlog', title: 'Backlog / Planned', accent: '#94a3b8' },
  { id: 'in_progress', title: 'In Progress / Testing', accent: '#22d3ee' },
  { id: 'qa_review', title: 'QA Review / Audit', accent: '#fbbf24' },
  { id: 'completed', title: 'Completed / Signed Off', accent: '#34d399' },
];

const ISO_TAGS: IsoQualityTag[] = [
  'Usability',
  'Reliability',
  'Performance',
  'Privacy / Security',
  'ML Quality',
  'Maintainability',
];

export const SemesterTrackerTab: React.FC<SemesterTrackerTabProps> = ({
  cards,
  recordedSessions,
  currentUser,
  fused,
  micro,
  gaze,
  keyboard,
  mouse,
  latency,
  onUpdateCards,
  onDeleteSession,
  onRequestNewSession,
}) => {
  const { t } = useI18n();
  const [viewMode, setViewMode] = useState<'kanban' | 'sessions'>('kanban');
  const [ownerScope, setOwnerScope] = useState<'all' | 'mine'>(
    currentUser.role === 'instructor' ? 'all' : 'mine'
  );
  const [isoFilter, setIsoFilter] = useState<'All' | IsoQualityTag>('All');
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [newTitle, setNewTitle] = useState('');
  const [newWeek, setNewWeek] = useState('Week 8');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('high');
  const [newIsoTag, setNewIsoTag] = useState<IsoQualityTag>('Usability');
  const [newHypothesis, setNewHypothesis] = useState('');
  const [newChecklistRaw, setNewChecklistRaw] = useState(
    'Calibrate resting baseline\nExecute user test task & capture biosignal snapshot\nAnalyze stress & usability metrics'
  );

  const visibleCards = cards.filter((c) => {
    if (ownerScope === 'mine' && c.ownerId !== currentUser.id) return false;
    if (isoFilter !== 'All' && c.isoTag !== isoFilter) return false;
    return true;
  });

  // Semester KPIs
  const totalCards = visibleCards.length;
  const completedCards = visibleCards.filter((c) => c.status === 'completed').length;
  const completionPct = totalCards > 0 ? Math.round((completedCards / totalCards) * 100) : 0;
  const allSessions = visibleCards.flatMap((c) => c.sessions);
  const avgStress =
    allSessions.length > 0
      ? Math.round(allSessions.reduce((a, s) => a + s.stressIndex, 0) / allSessions.length)
      : 0;
  const avgLoad =
    allSessions.length > 0
      ? Math.round(allSessions.reduce((a, s) => a + s.cognitiveLoad, 0) / allSessions.length)
      : 0;

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const items = newChecklistRaw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((text, idx) => ({ id: `chk-${Date.now()}-${idx}`, text, done: false }));

    const card: TrackerCard = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      title: newTitle.trim(),
      weekLabel: newWeek.trim() || 'Week 1',
      status: 'backlog',
      priority: newPriority,
      isoTag: newIsoTag,
      hypothesis: newHypothesis.trim() || 'Measure user stress and cognitive load during QA evaluation.',
      checklist: items,
      sessions: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    onUpdateCards([card, ...cards]);
    setNewTitle('');
    setNewHypothesis('');
    setShowCreateForm(false);
  };

  const handleToggleChecklist = (cardId: string, itemId: string) => {
    const next = cards.map((c) => {
      if (c.id !== cardId) return c;
      return {
        ...c,
        updatedAt: Date.now(),
        checklist: c.checklist.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item
        ),
      };
    });
    onUpdateCards(next);
  };

  const handleAttachLiveSnapshot = (cardId: string) => {
    const snapTs = fused.timestamp;
    const snapshot: BiosignalSessionSnapshot = {
      id: `ses-${snapTs}`,
      capturedAt: snapTs,
      capturedBy: currentUser.name,
      primaryEmotion: fused.primaryEmotion,
      stressIndex: fused.stressIndex,
      cognitiveLoad: fused.cognitiveLoad,
      incongruence: fused.crossModalIncongruence,
      heartRateBpm: micro.rppg.heartRateBpm,
      hrvRmssdMs: micro.rppg.hrvRmssdMs,
      perclosPct: gaze.perclosPct,
      scrollThrashPerMin: mouse.scrollThrashPerMin,
      backspaceRatePct: Math.round(keyboard.backspaceRate * 100),
      p95LatencyMs: latency.p95Ms,
      modelUsed: fused.modelUsed,
      notes: `Live snapshot (${fused.modelUsed}, V:${fused.valence.toFixed(2)} A:${fused.arousal.toFixed(2)})`,
    };

    const next = cards.map((c) => {
      if (c.id !== cardId) return c;
      return {
        ...c,
        status: c.status === 'backlog' ? 'in_progress' : c.status,
        updatedAt: Date.now(),
        sessions: [snapshot, ...c.sessions],
      };
    });
    onUpdateCards(next);
  };

  const handleStepColumn = (cardId: string, dir: -1 | 1) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    const idx = COLUMNS.findIndex((col) => col.id === card.status);
    const nextIdx = Math.max(0, Math.min(COLUMNS.length - 1, idx + dir));
    onUpdateCards(moveCardStatus(cards, cardId, COLUMNS[nextIdx].id));
  };

  const handleDeleteCard = (cardId: string) => {
    onUpdateCards(cards.filter((c) => c.id !== cardId));
  };

  const handleExportCsv = () => {
    const csv = exportTrackerToCsv(visibleCards);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `semester-user-tests-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tracker-layout">
      <div className="panel-card">
        <div className="panel-title-row">
          <div>
            <span className="modality-tag tag-cyan">{t.trackerTag}</span>
            <h2>
              <Kanban size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
              {t.trackerTitle}
            </h2>
          </div>

          <div className="tracker-header-actions">
            <div className="seg-group">
              <button
                className={`seg-btn ${viewMode === 'kanban' ? 'active' : ''}`}
                onClick={() => setViewMode('kanban')}
              >
                <Kanban size={13} /> {t.kanbanViewTab}
              </button>
              <button
                className={`seg-btn ${viewMode === 'sessions' ? 'active' : ''}`}
                onClick={() => setViewMode('sessions')}
              >
                <BarChart3 size={13} /> {t.groupedSessionsTab} ({recordedSessions.length})
              </button>
            </div>
            <div className="seg-group">
              <button
                className={`seg-btn ${ownerScope === 'all' ? 'active' : ''}`}
                onClick={() => setOwnerScope('all')}
              >
                {t.allCohort} ({cards.length})
              </button>
              <button
                className={`seg-btn ${ownerScope === 'mine' ? 'active' : ''}`}
                onClick={() => setOwnerScope('mine')}
              >
                {t.myTests} ({cards.filter((c) => c.ownerId === currentUser.id).length})
              </button>
            </div>
            <button className="secondary-btn compact-btn" onClick={handleExportCsv}>
              <Download size={14} /> {t.exportCsv}
            </button>
            <button
              className="accent-btn compact-btn"
              onClick={() => setShowCreateForm((v) => !v)}
            >
              <Plus size={14} /> {t.newCardBtn}
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="kpi-strip">
          <div className="kpi-tile">
            <span>{t.kpiCompletion}</span>
            <strong>{completionPct}%</strong>
            <div className="mini-bar" style={{ marginTop: 6 }}>
              <div className="mini-fill cyan" style={{ width: `${completionPct}%` }} />
            </div>
          </div>
          <div className="kpi-tile">
            <span>{t.kpiSignedOff}</span>
            <strong>
              {completedCards} / {totalCards}
            </strong>
          </div>
          <div className="kpi-tile">
            <span>{t.kpiLoggedRuns}</span>
            <strong>{allSessions.length}</strong>
          </div>
          <div className="kpi-tile">
            <span>{t.kpiMeanStress}</span>
            <strong>{allSessions.length > 0 ? `${avgStress}/100` : '—'}</strong>
          </div>
          <div className="kpi-tile">
            <span>{t.kpiMeanLoad}</span>
            <strong>{allSessions.length > 0 ? `${avgLoad}/100` : '—'}</strong>
          </div>
        </div>

        {/* ISO 25010 Filter Bar */}
        <div className="filter-pills" style={{ marginTop: 12, marginBottom: 4 }}>
          {(['All', ...ISO_TAGS] as const).map((tag) => (
            <button
              key={tag}
              className={`seg-btn ${isoFilter === tag ? 'active' : ''}`}
              onClick={() => setIsoFilter(tag)}
            >
              {tag === 'All' ? t.allFilter : t.isoTags[tag]}
            </button>
          ))}
        </div>

        {/* Inline New Card Form */}
        {showCreateForm && (
          <form className="new-card-form" onSubmit={handleCreateCard}>
            <div className="form-grid-3">
              <label>
                {t.formTestTitle}
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.formTestTitlePh}
                  required
                />
              </label>
              <label>
                {t.formWeek}
                <input
                  type="text"
                  value={newWeek}
                  onChange={(e) => setNewWeek(e.target.value)}
                  placeholder="Week 8"
                />
              </label>
              <label>
                {t.formIsoAttr}
                <select
                  value={newIsoTag}
                  onChange={(e) => setNewIsoTag(e.target.value as IsoQualityTag)}
                >
                  {ISO_TAGS.map((tg) => (
                    <option key={tg} value={tg}>
                      {t.isoTags[tg]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-grid-2">
              <label>
                {t.formHypothesis}
                <textarea
                  rows={2}
                  value={newHypothesis}
                  onChange={(e) => setNewHypothesis(e.target.value)}
                  placeholder={t.formHypothesisPh}
                />
              </label>
              <label>
                {t.formChecklist}
                <textarea
                  rows={2}
                  value={newChecklistRaw}
                  onChange={(e) => setNewChecklistRaw(e.target.value)}
                />
              </label>
            </div>

            <div className="row-between">
              <div className="seg-group">
                {(['high', 'medium', 'low'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`seg-btn ${newPriority === p ? 'active' : ''}`}
                    onClick={() => setNewPriority(p)}
                  >
                    {t.priorityPrefix} {t.priorities[p]}
                  </button>
                ))}
              </div>
              <div className="action-row">
                <button type="button" className="ghost-btn compact-btn" onClick={() => setShowCreateForm(false)}>
                  {t.cancelBtn}
                </button>
                <button type="submit" className="accent-btn compact-btn">
                  {t.addToBacklog}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Sub-view: Grouped Sessions A/B Comparison OR 4-Column Kanban Board */}
      {viewMode === 'sessions' ? (
        <SessionsGroupPanel
          sessions={recordedSessions}
          onDeleteSession={onDeleteSession}
          onRequestNewSession={onRequestNewSession}
        />
      ) : (
      <div className="kanban-board">
        {COLUMNS.map((col, colIdx) => {
          const colCards = visibleCards.filter((c) => c.status === col.id);
          return (
            <div
              key={col.id}
              className="kanban-column"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedCardId) {
                  onUpdateCards(moveCardStatus(cards, draggedCardId, col.id));
                  setDraggedCardId(null);
                }
              }}
            >
              <div className="kanban-col-head">
                <span className="col-title">
                  <i className="dot" style={{ background: col.accent }} />
                  {t.columns[col.id]}
                </span>
                <span className="count-badge">{colCards.length}</span>
              </div>

              <div className="kanban-cards-stack">
                {colCards.length === 0 && (
                  <div className="kanban-empty">{t.dropCardHere}</div>
                )}

                {colCards.map((card) => {
                  const doneCount = card.checklist.filter((i) => i.done).length;
                  const chkPct =
                    card.checklist.length > 0
                      ? Math.round((doneCount / card.checklist.length) * 100)
                      : 0;
                  const latest = card.sessions[0];

                  return (
                    <article
                      key={card.id}
                      className="kanban-card"
                      draggable
                      onDragStart={() => setDraggedCardId(card.id)}
                      onDragEnd={() => setDraggedCardId(null)}
                    >
                      <div className="kcard-top">
                        <span className="week-pill">{card.weekLabel}</span>
                        <span className="iso-pill">{t.isoTags[card.isoTag]}</span>
                        <span className={`prio-pill ${card.priority}`}>{t.priorities[card.priority]}</span>
                      </div>

                      <h4>{card.title}</h4>
                      <div className="kcard-owner">
                        {t.ownerLabel}: {card.ownerName}
                      </div>
                      <p className="kcard-hyp">{card.hypothesis}</p>

                      {card.checklist.length > 0 && (
                        <div className="kcard-checklist">
                          <div className="chk-head">
                            <span>{t.checklistLabel}</span>
                            <span>
                              {doneCount}/{card.checklist.length} ({chkPct}%)
                            </span>
                          </div>
                          <div className="mini-bar" style={{ marginBottom: 6 }}>
                            <div className="mini-fill cyan" style={{ width: `${chkPct}%` }} />
                          </div>
                          {card.checklist.map((item) => (
                            <button
                              key={item.id}
                              className={`chk-row ${item.done ? 'done' : ''}`}
                              onClick={() => handleToggleChecklist(card.id, item.id)}
                            >
                              {item.done ? <CheckSquare size={13} /> : <Square size={13} />}
                              <span>{item.text}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {latest && (
                        <div className="kcard-session-box">
                          <div className="session-box-head">
                            <span
                              className="dot"
                              style={{ background: EMOTION_COLORS[latest.primaryEmotion] }}
                            />
                            <strong>{t.emotions[latest.primaryEmotion]}</strong>
                            <span className="session-count">
                              {card.sessions.length}{' '}
                              {card.sessions.length > 1 ? t.runsPlural : t.runsSingular}
                            </span>
                          </div>
                          <div className="session-metrics-line">
                            {t.stressIndex} {latest.stressIndex} · {t.cognitiveLoad} {latest.cognitiveLoad} · HR{' '}
                            {latest.heartRateBpm} bpm · HRV {latest.hrvRmssdMs} ms · p95{' '}
                            {latest.p95LatencyMs} ms
                          </div>
                        </div>
                      )}

                      <div className="kcard-actions">
                        <button
                          className="primary-btn compact-btn"
                          onClick={() => handleAttachLiveSnapshot(card.id)}
                        >
                          <Activity size={12} /> {t.attachLiveSnapshot}
                        </button>

                        <div className="move-btns">
                          <button
                            className="icon-mini-btn"
                            disabled={colIdx === 0}
                            onClick={() => handleStepColumn(card.id, -1)}
                            title="Move left"
                          >
                            <ArrowLeft size={12} />
                          </button>
                          <button
                            className="icon-mini-btn"
                            disabled={colIdx === COLUMNS.length - 1}
                            onClick={() => handleStepColumn(card.id, 1)}
                            title="Move right"
                          >
                            <ArrowRight size={12} />
                          </button>
                          <button
                            className="icon-mini-btn danger"
                            onClick={() => handleDeleteCard(card.id)}
                            title="Delete card"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
