import React, { useState } from 'react';
import {
  Download,
  GraduationCap,
  LogIn,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { UserAccount, UserRole } from '../types/biosignals';
import {
  authenticateUser,
  createUserAccount,
  saveWorkspaceStore,
  validateAndSanitizeWorkspaceImport,
  WorkspaceStoreData,
} from '../storage/accountStore';
import { useI18n } from '../i18n/LanguageContext';

interface AccountModalProps {
  open: boolean;
  store: WorkspaceStoreData;
  currentUser: UserAccount;
  onClose: () => void;
  onUpdateStore: (nextStore: WorkspaceStoreData) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  open,
  store,
  currentUser,
  onClose,
  onUpdateStore,
}) => {
  const { t } = useI18n();
  const [mode, setMode] = useState<'switch' | 'login' | 'register'>('switch');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cohort, setCohort] = useState('SQ-2027-A');
  const [role, setRole] = useState<UserRole>('student');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);

  if (!open) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await createUserAccount(store, { name, email, role, cohort, password });
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onUpdateStore(res.store);
    setName('');
    setEmail('');
    setPassword('');
    setFeedback({ type: 'ok', text: `Created & signed into ${res.account.name}!` });
    setMode('switch');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await authenticateUser(store, email, password);
    if (!res.account) {
      setFeedback({ type: 'error', text: res.error ?? 'Authentication failed.' });
      return;
    }
    const nextStore = { ...store, currentUserId: res.account.id };
    saveWorkspaceStore(nextStore);
    onUpdateStore(nextStore);
    setPassword('');
    setFeedback({ type: 'ok', text: `Signed in as ${res.account.name}.` });
    setMode('switch');
  };

  const handleQuickSwitch = (accountId: string) => {
    const nextStore = { ...store, currentUserId: accountId };
    saveWorkspaceStore(nextStore);
    onUpdateStore(nextStore);
    setFeedback({ type: 'ok', text: 'Switched active profile.' });
  };

  const handleDeleteAccount = (accountId: string) => {
    if (store.accounts.length <= 1) return;
    const remaining = store.accounts.filter((a) => a.id !== accountId);
    const nextUserId =
      store.currentUserId === accountId ? remaining[0].id : store.currentUserId;
    const nextStore: WorkspaceStoreData = {
      ...store,
      accounts: remaining,
      currentUserId: nextUserId,
    };
    saveWorkspaceStore(nextStore);
    onUpdateStore(nextStore);
    setFeedback({ type: 'ok', text: 'Removed account.' });
  };

  const handleExportWorkspace = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neuroaffect-classroom-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportWorkspace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Backup file exceeds the 2 MB security size limit.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = validateAndSanitizeWorkspaceImport(String(reader.result));
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }
      saveWorkspaceStore(res.data);
      onUpdateStore(res.data);
      setFeedback({ type: 'ok', text: 'Restored validated classroom workspace backup!' });
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="User Account Manager">
      <div className="modal-card account-modal">
        <div className="modal-head">
          <div className="modal-title-group">
            <span className="modal-icon-circle">
              <Users size={20} />
            </span>
            <div>
              <span className="modality-tag tag-violet">{t.accountTag}</span>
              <h2>{t.accountTitle}</h2>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close accounts modal">
            <X size={18} />
          </button>
        </div>

        <div className="seg-group" style={{ marginBottom: 14 }}>
          <button
            className={`seg-btn ${mode === 'switch' ? 'active' : ''}`}
            onClick={() => {
              setMode('switch');
              setFeedback(null);
            }}
          >
            <Users size={13} /> {t.profilesTab} ({store.accounts.length})
          </button>
          <button
            className={`seg-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setFeedback(null);
            }}
          >
            <LogIn size={13} /> {t.signInTab}
          </button>
          <button
            className={`seg-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setFeedback(null);
            }}
          >
            <UserPlus size={13} /> {t.createAccountTab}
          </button>
        </div>

        {feedback && (
          <div className={feedback.type === 'error' ? 'inline-error' : 'inline-success'}>
            {feedback.text}
          </div>
        )}

        {mode === 'switch' && (
          <div className="account-list">
            {store.accounts.map((acc) => {
              const isCurrent = acc.id === currentUser.id;
              const hasBaseline = Boolean(store.baselinesByUser[acc.id]);
              const sampleCount = (store.samplesByUser[acc.id] ?? []).length;
              const cardCount = store.trackerCards.filter((c) => c.ownerId === acc.id).length;

              return (
                <div key={acc.id} className={`account-row ${isCurrent ? 'current' : ''}`}>
                  <div className="account-info">
                    <div className="account-name-line">
                      <strong>{acc.name}</strong>
                      <span className={`role-badge ${acc.role}`}>
                        {acc.role === 'instructor' ? (
                          <>
                            <Shield size={11} /> {t.roleInstructor}
                          </>
                        ) : (
                          <>
                            <GraduationCap size={11} /> {t.roleStudent}
                          </>
                        )}
                      </span>
                      <span className="cohort-tag">{acc.cohort}</span>
                    </div>
                    <div className="account-meta">
                      {acc.email} · {hasBaseline ? t.baselineCalibrated : t.noBaseline} ·{' '}
                      {sampleCount} {t.mlSamplesLabel} · {cardCount} {t.testCardsLabel}
                    </div>
                  </div>

                  <div className="account-actions">
                    {isCurrent ? (
                      <span className="active-tag">{t.activeLabel}</span>
                    ) : (
                      <button
                        className="primary-btn compact-btn"
                        onClick={() => handleQuickSwitch(acc.id)}
                      >
                        {t.switchBtn}
                      </button>
                    )}
                    {store.accounts.length > 1 && (
                      <button
                        className="ghost-btn compact-btn"
                        onClick={() => handleDeleteAccount(acc.id)}
                        title="Delete profile"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="backup-bar">
              <span>{t.backupLabel}</span>
              <div className="backup-btns">
                <button className="secondary-btn compact-btn" onClick={handleExportWorkspace}>
                  <Download size={13} /> {t.exportBackupBtn}
                </button>
                <label className="ghost-btn compact-btn upload-label">
                  <Upload size={13} /> {t.restoreJsonBtn}
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportWorkspace}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {mode === 'login' && (
          <form className="auth-form" onSubmit={handleLogin}>
            <p className="panel-desc" style={{ marginBottom: 8 }}>
              {t.demoCredsHint} <code>student.demo@lab.edu</code> / <code>student2026</code> ·{' '}
              <code>prof.quality@lab.edu</code> / <code>quality2026</code>
            </p>
            <label>
              {t.emailLabel}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student.demo@lab.edu"
                required
              />
            </label>
            <label>
              {t.passwordLabel}
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>
            <button type="submit" className="accent-btn">
              <LogIn size={15} /> {t.signInBtn}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-grid-2">
              <label>
                {t.fullNameLabel}
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maria Gonzalez"
                  required
                />
              </label>
              <label>
                {t.emailLabel}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maria@university.edu"
                  required
                />
              </label>
              <label>
                {t.roleLabel}
                <select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                  <option value="student">{t.roleOptionStudent}</option>
                  <option value="instructor">{t.roleOptionInstructor}</option>
                </select>
              </label>
              <label>
                {t.cohortLabel}
                <input
                  type="text"
                  value={cohort}
                  onChange={(e) => setCohort(e.target.value)}
                  placeholder="SQ-2027-A"
                />
              </label>
            </div>
            <label>
              {t.passwordHashHint}
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, letters + numbers"
                minLength={8}
                required
              />
            </label>
            <button type="submit" className="accent-btn">
              <UserPlus size={15} /> {t.createSwitchBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
