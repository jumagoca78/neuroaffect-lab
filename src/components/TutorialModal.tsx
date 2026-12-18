import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Kanban,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';

interface TutorialModalProps {
  open: boolean;
  userName: string;
  onClose: (markCompleted: boolean) => void;
  onJumpToTab: (tab: 'dashboard' | 'calibration' | 'tracker' | 'research') => void;
}

const STEP_META: Array<{
  icon: React.ReactNode;
  targetTab?: 'dashboard' | 'calibration' | 'tracker' | 'research';
}> = [
  { icon: <ShieldCheck size={22} />, targetTab: 'dashboard' },
  { icon: <Activity size={22} />, targetTab: 'dashboard' },
  { icon: <Sparkles size={22} />, targetTab: 'dashboard' },
  { icon: <Brain size={22} />, targetTab: 'calibration' },
  { icon: <Kanban size={22} />, targetTab: 'tracker' },
  { icon: <UserCheck size={22} />, targetTab: 'research' },
];

export const TutorialModal: React.FC<TutorialModalProps> = ({
  open,
  userName,
  onClose,
  onJumpToTab,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const { t } = useI18n();

  if (!open) return null;

  const step = t.tourSteps[stepIdx];
  const meta = STEP_META[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === t.tourSteps.length - 1;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={step.title}>
      <div className="modal-card tutorial-modal">
        <div className="modal-head">
          <div className="modal-title-group">
            <span className="modal-icon-circle">{meta.icon}</span>
            <div>
              <span className="modality-tag tag-cyan">{step.badge}</span>
              <h2>{step.title}</h2>
            </div>
          </div>
          <button
            className="modal-close-btn"
            onClick={() => onClose(true)}
            aria-label="Close tutorial"
          >
            <X size={18} />
          </button>
        </div>

        <div className="tutorial-body">
          {isFirst && (
            <div className="welcome-pill">
              {t.tutorialWelcomePrefix} <strong>{userName}</strong> · {t.tutorialWelcomeSuffix}
            </div>
          )}
          <p className="tutorial-summary">{step.summary}</p>
          <ul className="tutorial-bullets">
            {step.bullets.map((b, i) => (
              <li key={i}>
                <CheckCircle2 size={15} className="bullet-icon" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {step.ctaLabel && meta.targetTab && (
            <button
              className="secondary-btn"
              onClick={() => {
                onJumpToTab(meta.targetTab!);
                onClose(true);
              }}
            >
              <BookOpen size={14} /> {step.ctaLabel}
            </button>
          )}
        </div>

        <div className="tutorial-progress">
          {t.tourSteps.map((s, idx) => (
            <button
              key={s.title}
              className={`progress-dot ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}`}
              onClick={() => setStepIdx(idx)}
              aria-label={`Step ${idx + 1}`}
            />
          ))}
        </div>

        <div className="modal-footer">
          <button className="ghost-btn" onClick={() => onClose(true)}>
            {t.skipTour}
          </button>
          <div className="footer-nav-btns">
            <button
              className="secondary-btn"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={15} /> {t.backBtn}
            </button>
            {!isLast ? (
              <button
                className="accent-btn"
                onClick={() => setStepIdx((i) => Math.min(t.tourSteps.length - 1, i + 1))}
              >
                {t.nextBtn} <ChevronRight size={15} />
              </button>
            ) : (
              <button className="accent-btn" onClick={() => onClose(true)}>
                <CheckCircle2 size={15} /> {t.finishTour}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
