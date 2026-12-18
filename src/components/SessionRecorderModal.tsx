import React, { useState } from 'react';
import { CircleDot, Play, X } from 'lucide-react';
import { SessionMetadataInput, TrackerCard } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';

interface SessionRecorderModalProps {
  open: boolean;
  existingGroups: string[];
  trackerCards: TrackerCard[];
  onClose: () => void;
  onStartSession: (meta: SessionMetadataInput) => void;
}

export const SessionRecorderModal: React.FC<SessionRecorderModalProps> = ({
  open,
  existingGroups,
  trackerCards,
  onClose,
  onStartSession,
}) => {
  const { t } = useI18n();
  const [testName, setTestName] = useState('');
  const [groupName, setGroupName] = useState(existingGroups[0] ?? 'Group A · Clean UI');
  const [participantCode, setParticipantCode] = useState('P-01');
  const [linkedCardId, setLinkedCardId] = useState<string>('');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim() || !groupName.trim()) return;
    onStartSession({
      testName: testName.trim(),
      groupName: groupName.trim(),
      participantCode: participantCode.trim() || 'P-01',
      linkedCardId: linkedCardId || null,
      notes: notes.trim(),
    });
    setTestName('');
    setNotes('');
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t.sessionModalTitle}>
      <div className="modal-card">
        <div className="modal-head">
          <div className="modal-title-group">
            <span className="modal-icon-circle">
              <CircleDot size={20} className="rose-text" />
            </span>
            <div>
              <span className="modality-tag tag-rose">{t.sessionModalTag}</span>
              <h2>{t.sessionModalTitle}</h2>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label={t.cancelBtn}>
            <X size={18} />
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            {t.sessionTestName}
            <input
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder={t.sessionTestNamePh}
              maxLength={140}
              required
              autoFocus
            />
          </label>

          <div className="form-grid-2">
            <label>
              {t.sessionGroupName}
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder={t.sessionGroupNamePh}
                maxLength={80}
                required
              />
            </label>
            <label>
              {t.sessionParticipant}
              <input
                type="text"
                value={participantCode}
                onChange={(e) => setParticipantCode(e.target.value)}
                placeholder="P-01"
                maxLength={32}
                required
              />
            </label>
          </div>

          {existingGroups.length > 0 && (
            <div className="chip-row">
              {existingGroups.slice(0, 6).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  className={`preset-pill ${groupName === grp ? 'active' : ''}`}
                  onClick={() => setGroupName(grp)}
                >
                  {grp}
                </button>
              ))}
            </div>
          )}

          <label>
            {t.sessionLinkedCard}
            <select value={linkedCardId} onChange={(e) => setLinkedCardId(e.target.value)}>
              <option value="">{t.sessionNoCard}</option>
              {trackerCards.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.weekLabel}] {c.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            {t.sessionNotes}
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.sessionNotesPh}
              maxLength={500}
            />
          </label>

          <div className="modal-footer">
            <button type="button" className="ghost-btn" onClick={onClose}>
              {t.cancelBtn}
            </button>
            <button type="submit" className="accent-btn">
              <Play size={14} /> {t.sessionStartSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
