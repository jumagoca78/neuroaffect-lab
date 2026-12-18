import {
  BaselineProfile,
  BiosignalSessionSnapshot,
  EmotionLabel,
  KanbanStatus,
  RecordedTestSession,
  SessionMetadataInput,
  TrackerCard,
  TrainingSample,
  UserAccount,
  UserRole,
} from '../types/biosignals';
import {
  checkLoginRateLimit,
  escapeCsvCellSafe,
  hashPasswordPbkdf2,
  isValidEmail,
  recordLoginAttempt,
  safeParseJson,
  sanitizePlainText,
  validatePasswordStrength,
  verifyPasswordPbkdf2,
} from '../security/securityUtils';
import { interpretRecordedSession } from '../engines/reportInterpreter';
import { LanguageCode } from '../i18n/translations';

const STORAGE_KEY = 'neuroaffect_lab_workspace_v2';

export interface WorkspaceStoreData {
  accounts: UserAccount[];
  currentUserId: string;
  baselinesByUser: Record<string, BaselineProfile | null>;
  samplesByUser: Record<string, TrainingSample[]>;
  trackerCards: TrackerCard[];
  recordedSessions: RecordedTestSession[];
}

export interface RawSessionTick {
  emotion: EmotionLabel;
  stressIndex: number;
  cognitiveLoad: number;
  incongruence: number;
  valence: number;
  arousal: number;
  heartRateBpm: number;
  hrvRmssdMs: number;
  perclosPct: number;
  scrollThrashPerMin: number;
  backspaceRatePct: number;
  p95LatencyMs: number;
  modelUsed: 'literature-fusion' | 'personalized-mlp';
}

export async function hashPasswordLegacySha256(plain: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(`neuroaffect-salt-v2:${plain}`);
    const digest = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return '';
}

function buildSeedCards(): TrackerCard[] {
  const now = Date.now();
  return [
    {
      id: 'card-w2-iso25010',
      ownerId: 'usr-student-demo',
      ownerName: 'Alex Rivera (Student)',
      title: 'Week 2: ISO/IEC 25010 Quality & Privacy Audit',
      weekLabel: 'Week 2',
      status: 'completed',
      priority: 'high',
      isoTag: 'Privacy / Security',
      hypothesis:
        'Verify 100% client-side execution: zero raw webcam video, mic audio, or keystroke content leaves localhost.',
      checklist: [
        { id: 'c1', text: 'Inspect Chrome DevTools Network tab during live webcam/mic capture', done: true },
        { id: 'c2', text: 'Verify graceful degradation when camera/mic permissions are denied', done: true },
        { id: 'c3', text: 'Export JSON telemetry report and verify schema integrity', done: true },
      ],
      sessions: [
        {
          id: 'ses-seed-1',
          capturedAt: now - 86400000 * 5,
          capturedBy: 'Alex Rivera (Student)',
          primaryEmotion: 'Calm / Flow',
          stressIndex: 18,
          cognitiveLoad: 22,
          incongruence: 11,
          heartRateBpm: 68,
          hrvRmssdMs: 62,
          perclosPct: 4.1,
          scrollThrashPerMin: 1,
          backspaceRatePct: 3,
          p95LatencyMs: 0.42,
          modelUsed: 'literature-fusion',
          notes: 'Baseline privacy audit passed with 0 outbound media requests.',
        },
      ],
      createdAt: now - 86400000 * 7,
      updatedAt: now - 86400000 * 5,
    },
    {
      id: 'card-w4-baseline',
      ownerId: 'usr-student-demo',
      ownerName: 'Alex Rivera (Student)',
      title: 'Week 4: Resting Baseline Z-Score Calibration Lab',
      weekLabel: 'Week 4',
      status: 'qa_review',
      priority: 'high',
      isoTag: 'Reliability',
      hypothesis:
        'Personal resting baseline normalization reduces false stress alarms caused by inter-individual variance (Freihaut & Göritz 2021).',
      checklist: [
        { id: 'c1', text: 'Record neutral resting baseline using live keyboard + mouse', done: true },
        { id: 'c2', text: 'Compare raw Stress Index vs Baseline Z-score under timed typing task', done: true },
        { id: 'c3', text: 'Peer-review Z-score drift across 2 participants', done: false },
      ],
      sessions: [
        {
          id: 'ses-seed-2',
          capturedAt: now - 86400000 * 2,
          capturedBy: 'Alex Rivera (Student)',
          primaryEmotion: 'Stressed / Anxious',
          stressIndex: 76,
          cognitiveLoad: 71,
          incongruence: 19,
          heartRateBpm: 94,
          hrvRmssdMs: 26,
          perclosPct: 5.8,
          scrollThrashPerMin: 11,
          backspaceRatePct: 16,
          p95LatencyMs: 0.51,
          modelUsed: 'literature-fusion',
          notes: 'Timed coding bug-fix produced +2.4σ stress elevation over resting baseline.',
        },
      ],
      createdAt: now - 86400000 * 4,
      updatedAt: now - 86400000 * 2,
    },
    {
      id: 'card-w7-usability-ab',
      ownerId: 'usr-student-demo',
      ownerName: 'Alex Rivera (Student)',
      title: 'Week 7: Affective Usability A/B Test (Clean UI vs Defect UI)',
      weekLabel: 'Week 7',
      status: 'in_progress',
      priority: 'high',
      isoTag: 'Usability',
      hypothesis:
        'Poor form validation & ambiguous error messages trigger measurable spikes in Scroll Thrashing, Backspace errors, AU23 Lip Press, and Stress Index.',
      checklist: [
        { id: 'c1', text: 'Run Participant A on Clean Checkout Form & attach snapshot', done: true },
        { id: 'c2', text: 'Run Participant A on Buggy Checkout Form & attach snapshot', done: false },
        { id: 'c3', text: 'Export CSV and compute paired t-test on Stress & Cognitive Load', done: false },
      ],
      sessions: [],
      createdAt: now - 86400000 * 2,
      updatedAt: now - 86400000,
    },
    {
      id: 'card-w10-ml-overfit',
      ownerId: 'usr-prof-demo',
      ownerName: 'Prof. Quality (Instructor)',
      title: 'Week 10: ML Quality — Overfitting & Confusion Matrix Lab',
      weekLabel: 'Week 10',
      status: 'in_progress',
      priority: 'medium',
      isoTag: 'ML Quality',
      hypothesis:
        'Demonstrate how imbalanced user samples yield 100% train accuracy but degraded Macro-F1 on the held-out 25% test split.',
      checklist: [
        { id: 'c1', text: 'Train MLP with imbalanced dataset (22 Calm vs 2 Stressed)', done: false },
        { id: 'c2', text: 'Inspect 6×6 Confusion Matrix & Overfit Gap warning', done: false },
        { id: 'c3', text: 'Re-balance dataset and verify Macro-F1 > 0.85', done: false },
      ],
      sessions: [],
      createdAt: now - 86400000,
      updatedAt: now - 86400000,
    },
    {
      id: 'card-w12-metamorphic',
      ownerId: 'usr-student-demo',
      ownerName: 'Alex Rivera (Student)',
      title: 'Week 12: Metamorphic & Performance Profiling (p95 & Memory)',
      weekLabel: 'Week 12',
      status: 'backlog',
      priority: 'medium',
      isoTag: 'Performance',
      hypothesis:
        'Fusion loop stays under p95 < 5 ms and MediaPipe webcam toggle exhibits zero MediaStream/WebGL memory leaks in Chrome DevTools.',
      checklist: [
        { id: 'c1', text: 'Profile 10 repeated webcam enable/disable cycles in Chrome DevTools Memory', done: false },
        { id: 'c2', text: 'Verify p95 fusion latency stays < 5 ms under rapid mouse + typing load', done: false },
        { id: 'c3', text: 'Document defect report & mitigation PR', done: false },
      ],
      sessions: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function buildSeedSessions(): RecordedTestSession[] {
  const now = Date.now();
  return [
    {
      id: 'rec-seed-a1',
      ownerId: 'usr-student-demo',
      ownerName: 'Alex Rivera (Student)',
      testName: 'Checkout Form A — Clean Validation',
      groupName: 'Group A · Clean UI',
      participantCode: 'P-01',
      linkedCardId: 'card-w7-usability-ab',
      notes: 'Smooth completion with minimal corrections and steady gaze.',
      startedAt: now - 86400000 * 2 - 65000,
      endedAt: now - 86400000 * 2,
      durationSec: 65,
      sampleCount: 420,
      dominantEmotion: 'Calm / Flow',
      avgStress: 24,
      peakStress: 38,
      avgCognitiveLoad: 28,
      avgIncongruence: 12,
      avgValence: 0.36,
      avgArousal: -0.18,
      avgHrBpm: 71,
      avgHrvMs: 58,
      avgPerclosPct: 4.5,
      avgScrollThrash: 1,
      avgBackspacePct: 4,
      p95LatencyMs: 0.35,
      modelUsed: 'literature-fusion',
    },
    {
      id: 'rec-seed-b1',
      ownerId: 'usr-student-demo',
      ownerName: 'Alex Rivera (Student)',
      testName: 'Checkout Form B — Ambiguous Errors',
      groupName: 'Group B · Defect UI',
      participantCode: 'P-01',
      linkedCardId: 'card-w7-usability-ab',
      notes: 'Repeated silent validation failures triggered scroll thrashing and AU23 lip press.',
      startedAt: now - 86400000 - 82000,
      endedAt: now - 86400000,
      durationSec: 82,
      sampleCount: 530,
      dominantEmotion: 'Stressed / Anxious',
      avgStress: 74,
      peakStress: 89,
      avgCognitiveLoad: 72,
      avgIncongruence: 26,
      avgValence: -0.44,
      avgArousal: 0.61,
      avgHrBpm: 93,
      avgHrvMs: 25,
      avgPerclosPct: 6.1,
      avgScrollThrash: 13,
      avgBackspacePct: 19,
      p95LatencyMs: 0.41,
      modelUsed: 'literature-fusion',
    },
  ];
}

export function createInitialStore(): WorkspaceStoreData {
  const now = Date.now();
  const accounts: UserAccount[] = [
    {
      id: 'usr-student-demo',
      name: 'Alex Rivera (Student)',
      email: 'student.demo@lab.edu',
      role: 'student',
      cohort: 'SQ-2027-A',
      passwordHash: 'demo-student-account',
      createdAt: now - 86400000 * 10,
      tutorialCompleted: false,
    },
    {
      id: 'usr-prof-demo',
      name: 'Prof. Quality (Instructor)',
      email: 'prof.quality@lab.edu',
      role: 'instructor',
      cohort: 'SQ-2027-ALL',
      passwordHash: 'demo-instructor-account',
      createdAt: now - 86400000 * 14,
      tutorialCompleted: true,
    },
  ];

  return {
    accounts,
    currentUserId: accounts[0].id,
    baselinesByUser: {},
    samplesByUser: {},
    trackerCards: buildSeedCards(),
    recordedSessions: buildSeedSessions(),
  };
}

export function loadWorkspaceStore(): WorkspaceStoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStore();
    const res = validateAndSanitizeWorkspaceImport(raw);
    if (!res.ok) return createInitialStore();
    return res.data;
  } catch {
    return createInitialStore();
  }
}

export function saveWorkspaceStore(data: WorkspaceStoreData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Validates and sanitizes an imported JSON workspace backup against
 * prototype pollution, malformed schemas, and oversized payloads.
 */
export function validateAndSanitizeWorkspaceImport(
  rawJson: string
): { ok: true; data: WorkspaceStoreData } | { ok: false; error: string } {
  const parsed = safeParseJson<Partial<WorkspaceStoreData>>(rawJson);
  if (!parsed.ok) return parsed;

  const candidate = parsed.data;
  if (!Array.isArray(candidate.accounts) || candidate.accounts.length === 0) {
    return { ok: false, error: 'Backup JSON must contain at least one valid user account.' };
  }
  if (candidate.accounts.length > 500) {
    return { ok: false, error: 'Account limit exceeded (max 500 accounts per workspace).' };
  }

  const validAccounts: UserAccount[] = [];
  for (const a of candidate.accounts) {
    if (!a || typeof a !== 'object') continue;
    if (typeof a.id !== 'string' || typeof a.name !== 'string' || typeof a.email !== 'string') {
      continue;
    }
    const role: UserRole = a.role === 'instructor' ? 'instructor' : 'student';
    validAccounts.push({
      id: sanitizePlainText(a.id, 64),
      name: sanitizePlainText(a.name, 80),
      email: sanitizePlainText(a.email, 160).toLowerCase(),
      role,
      cohort: sanitizePlainText(typeof a.cohort === 'string' ? a.cohort : 'SQ-2027-A', 40),
      passwordHash: typeof a.passwordHash === 'string' ? a.passwordHash.slice(0, 200) : '',
      createdAt: typeof a.createdAt === 'number' ? a.createdAt : Date.now(),
      tutorialCompleted: Boolean(a.tutorialCompleted),
    });
  }

  if (validAccounts.length === 0) {
    return { ok: false, error: 'No valid accounts found inside backup file.' };
  }

  const validStatuses = new Set<KanbanStatus>(['backlog', 'in_progress', 'qa_review', 'completed']);
  const rawCards = Array.isArray(candidate.trackerCards) ? candidate.trackerCards.slice(0, 500) : [];
  const validCards: TrackerCard[] = rawCards
    .filter((c): c is TrackerCard => Boolean(c && typeof c === 'object' && typeof c.id === 'string' && typeof c.title === 'string'))
    .map((c) => ({
      ...c,
      id: sanitizePlainText(c.id, 64),
      ownerId: sanitizePlainText(String(c.ownerId ?? validAccounts[0].id), 64),
      ownerName: sanitizePlainText(String(c.ownerName ?? validAccounts[0].name), 80),
      title: sanitizePlainText(c.title, 160),
      weekLabel: sanitizePlainText(String(c.weekLabel ?? 'Week 1'), 32),
      status: validStatuses.has(c.status) ? c.status : 'backlog',
      priority: c.priority === 'high' || c.priority === 'low' ? c.priority : 'medium',
      hypothesis: sanitizePlainText(String(c.hypothesis ?? ''), 600),
      checklist: Array.isArray(c.checklist)
        ? c.checklist.slice(0, 30).map((i, idx) => ({
            id: sanitizePlainText(String(i?.id ?? `chk-${idx}`), 48),
            text: sanitizePlainText(String(i?.text ?? ''), 200),
            done: Boolean(i?.done),
          }))
        : [],
      sessions: Array.isArray(c.sessions) ? c.sessions.slice(0, 100) : [],
      createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
      updatedAt: typeof c.updatedAt === 'number' ? c.updatedAt : Date.now(),
    }));

  const currentUserId =
    typeof candidate.currentUserId === 'string' &&
    validAccounts.some((a) => a.id === candidate.currentUserId)
      ? candidate.currentUserId
      : validAccounts[0].id;

  const rawSessions = Array.isArray(candidate.recordedSessions)
    ? candidate.recordedSessions.slice(0, 500)
    : [];
  const validSessions: RecordedTestSession[] = rawSessions
    .filter(
      (s): s is RecordedTestSession =>
        Boolean(s && typeof s === 'object' && typeof s.id === 'string' && typeof s.testName === 'string')
    )
    .map((s) => ({
      ...s,
      id: sanitizePlainText(s.id, 64),
      ownerId: sanitizePlainText(String(s.ownerId ?? validAccounts[0].id), 64),
      ownerName: sanitizePlainText(String(s.ownerName ?? validAccounts[0].name), 80),
      testName: sanitizePlainText(s.testName, 140),
      groupName: sanitizePlainText(String(s.groupName ?? 'Default Group'), 80),
      participantCode: sanitizePlainText(String(s.participantCode ?? 'P-01'), 32),
      linkedCardId: typeof s.linkedCardId === 'string' ? sanitizePlainText(s.linkedCardId, 64) : null,
      notes: sanitizePlainText(String(s.notes ?? ''), 500),
    }));

  return {
    ok: true,
    data: {
      accounts: validAccounts,
      currentUserId,
      baselinesByUser:
        candidate.baselinesByUser && typeof candidate.baselinesByUser === 'object'
          ? candidate.baselinesByUser
          : {},
      samplesByUser:
        candidate.samplesByUser && typeof candidate.samplesByUser === 'object'
          ? candidate.samplesByUser
          : {},
      trackerCards: validCards,
      recordedSessions: validSessions,
    },
  };
}

export async function createUserAccount(
  store: WorkspaceStoreData,
  input: { name: string; email: string; role: UserRole; cohort: string; password: string }
): Promise<{ store: WorkspaceStoreData; account: UserAccount; error?: string }> {
  const cleanName = sanitizePlainText(input.name, 80);
  const normEmail = sanitizePlainText(input.email, 160).toLowerCase();
  const cleanCohort = sanitizePlainText(input.cohort, 40) || 'SQ-2027-A';

  if (!cleanName || !isValidEmail(normEmail)) {
    return {
      store,
      account: store.accounts[0],
      error: 'Please enter a valid name and email address.',
    };
  }

  const pwdCheck = validatePasswordStrength(input.password);
  if (!pwdCheck.valid) {
    return {
      store,
      account: store.accounts[0],
      error: pwdCheck.reason,
    };
  }

  if (store.accounts.some((a) => a.email.toLowerCase() === normEmail)) {
    return {
      store,
      account: store.accounts[0],
      error: 'An account with that email already exists.',
    };
  }

  const passwordHash = await hashPasswordPbkdf2(input.password);
  const account: UserAccount = {
    id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: normEmail,
    role: input.role === 'instructor' ? 'instructor' : 'student',
    cohort: cleanCohort,
    passwordHash,
    createdAt: Date.now(),
    tutorialCompleted: false,
  };

  const nextStore: WorkspaceStoreData = {
    ...store,
    accounts: [...store.accounts, account],
    currentUserId: account.id,
  };
  saveWorkspaceStore(nextStore);
  return { store: nextStore, account };
}

export async function authenticateUser(
  store: WorkspaceStoreData,
  email: string,
  password: string
): Promise<{ account: UserAccount | null; error?: string }> {
  const normEmail = sanitizePlainText(email, 160).toLowerCase();

  const limit = checkLoginRateLimit(normEmail);
  if (!limit.allowed) {
    return {
      account: null,
      error: `Too many failed login attempts. Try again in ${limit.retryAfterSec}s.`,
    };
  }

  const found = store.accounts.find((a) => a.email.toLowerCase() === normEmail);
  if (!found) {
    recordLoginAttempt(normEmail, false);
    return { account: null, error: 'Invalid email or password.' };
  }

  // Seeded classroom demo accounts
  if (
    (found.passwordHash === 'demo-student-account' && password === 'student2026') ||
    (found.passwordHash === 'demo-instructor-account' && password === 'quality2026')
  ) {
    recordLoginAttempt(normEmail, true);
    return { account: found };
  }

  // Modern PBKDF2-HMAC-SHA256 verification
  if (found.passwordHash.startsWith('pbkdf2_sha256$')) {
    const matched = await verifyPasswordPbkdf2(password, found.passwordHash);
    recordLoginAttempt(normEmail, matched);
    return matched ? { account: found } : { account: null, error: 'Invalid email or password.' };
  }

  // Legacy SHA-256 fallback for pre-upgrade local profiles
  const legacyHash = await hashPasswordLegacySha256(password);
  const matchedLegacy = Boolean(legacyHash && legacyHash === found.passwordHash);
  recordLoginAttempt(normEmail, matchedLegacy);
  return matchedLegacy
    ? { account: found }
    : { account: null, error: 'Invalid email or password.' };
}

export function exportTrackerToCsv(cards: TrackerCard[]): string {
  const headers = [
    'Card ID',
    'Week',
    'Title',
    'Owner',
    'Status',
    'Priority',
    'ISO 25010 Tag',
    'Checklist Done %',
    'Sessions Logged',
    'Latest Emotion',
    'Latest Stress Index',
    'Latest Cognitive Load',
    'Latest Incongruence %',
    'Latest HR (BPM)',
    'Latest HRV (ms)',
    'Latest PERCLOS %',
    'Latest p95 Latency (ms)',
  ];

  const rows = cards.map((c) => {
    const done = c.checklist.filter((i) => i.done).length;
    const pct = c.checklist.length > 0 ? Math.round((done / c.checklist.length) * 100) : 0;
    const latest: BiosignalSessionSnapshot | undefined = c.sessions[0];
    return [
      c.id,
      c.weekLabel,
      c.title,
      c.ownerName,
      c.status,
      c.priority,
      c.isoTag,
      pct,
      c.sessions.length,
      latest?.primaryEmotion ?? '',
      latest?.stressIndex ?? '',
      latest?.cognitiveLoad ?? '',
      latest?.incongruence ?? '',
      latest?.heartRateBpm ?? '',
      latest?.hrvRmssdMs ?? '',
      latest?.perclosPct ?? '',
      latest?.p95LatencyMs ?? '',
    ]
      .map(escapeCsvCellSafe)
      .join(',');
  });

  return [headers.map(escapeCsvCellSafe).join(','), ...rows].join('\n');
}

export function moveCardStatus(
  cards: TrackerCard[],
  cardId: string,
  status: KanbanStatus
): TrackerCard[] {
  return cards.map((c) => (c.id === cardId ? { ...c, status, updatedAt: Date.now() } : c));
}

export function aggregateRecordedSession(
  meta: SessionMetadataInput,
  owner: { id: string; name: string },
  startedAt: number,
  endedAt: number,
  ticks: RawSessionTick[]
): RecordedTestSession {
  const n = Math.max(1, ticks.length);
  const avg = (getter: (t: RawSessionTick) => number) =>
    ticks.reduce((acc, item) => acc + getter(item), 0) / n;

  const emotionCounts = new Map<EmotionLabel, number>();
  let peakStress = 0;
  for (const t of ticks) {
    emotionCounts.set(t.emotion, (emotionCounts.get(t.emotion) ?? 0) + 1);
    if (t.stressIndex > peakStress) peakStress = t.stressIndex;
  }

  let dominantEmotion: EmotionLabel = 'Calm / Flow';
  let maxCount = -1;
  emotionCounts.forEach((cnt, emo) => {
    if (cnt > maxCount) {
      maxCount = cnt;
      dominantEmotion = emo;
    }
  });

  const validHr = ticks.filter((t) => t.heartRateBpm > 0);
  const avgHrBpm =
    validHr.length > 0
      ? Math.round(validHr.reduce((a, t) => a + t.heartRateBpm, 0) / validHr.length)
      : 0;
  const validHrv = ticks.filter((t) => t.hrvRmssdMs > 0);
  const avgHrvMs =
    validHrv.length > 0
      ? Math.round(validHrv.reduce((a, t) => a + t.hrvRmssdMs, 0) / validHrv.length)
      : 0;

  return {
    id: `rec-${endedAt}-${Math.random().toString(36).slice(2, 5)}`,
    ownerId: owner.id,
    ownerName: owner.name,
    testName: sanitizePlainText(meta.testName, 140) || 'Untitled Test Session',
    groupName: sanitizePlainText(meta.groupName, 80) || 'General Group',
    participantCode: sanitizePlainText(meta.participantCode, 32) || 'P-01',
    linkedCardId: meta.linkedCardId,
    notes: sanitizePlainText(meta.notes, 500),
    startedAt,
    endedAt,
    durationSec: Math.max(1, Math.round((endedAt - startedAt) / 1000)),
    sampleCount: ticks.length,
    dominantEmotion,
    avgStress: Math.round(avg((t) => t.stressIndex)),
    peakStress: Math.round(peakStress),
    avgCognitiveLoad: Math.round(avg((t) => t.cognitiveLoad)),
    avgIncongruence: Math.round(avg((t) => t.incongruence)),
    avgValence: Number(avg((t) => t.valence).toFixed(2)),
    avgArousal: Number(avg((t) => t.arousal).toFixed(2)),
    avgHrBpm,
    avgHrvMs,
    avgPerclosPct: Number(avg((t) => t.perclosPct).toFixed(1)),
    avgScrollThrash: Math.round(avg((t) => t.scrollThrashPerMin)),
    avgBackspacePct: Math.round(avg((t) => t.backspaceRatePct)),
    p95LatencyMs: Number(avg((t) => t.p95LatencyMs).toFixed(2)),
    modelUsed: ticks[ticks.length - 1]?.modelUsed ?? 'literature-fusion',
  };
}

export function exportSessionsToCsv(
  sessions: RecordedTestSession[],
  lang: LanguageCode = 'es'
): string {
  const headers = [
    'Session ID',
    'Group / Condition',
    'Test Name',
    'Participant',
    'Evaluator',
    'Started At',
    'Duration (s)',
    'Samples',
    'Dominant Emotion',
    'Avg Stress',
    'Peak Stress',
    'Avg Cognitive Load',
    'Avg Incongruence %',
    'Avg Valence',
    'Avg Arousal',
    'Avg HR (BPM)',
    'Avg HRV (ms)',
    'Avg PERCLOS %',
    'Avg Scroll Thrash/m',
    'Avg Backspace %',
    'p95 Latency (ms)',
    'Model',
    'Risk Level',
    'Literature Interpretation',
    'Notes',
  ];

  const rows = sessions.map((s) => {
    const interp = interpretRecordedSession(s, lang);
    return [
      s.id,
      s.groupName,
      s.testName,
      s.participantCode,
      s.ownerName,
      new Date(s.startedAt).toISOString(),
      s.durationSec,
      s.sampleCount,
      s.dominantEmotion,
      s.avgStress,
      s.peakStress,
      s.avgCognitiveLoad,
      s.avgIncongruence,
      s.avgValence,
      s.avgArousal,
      s.avgHrBpm,
      s.avgHrvMs,
      s.avgPerclosPct,
      s.avgScrollThrash,
      s.avgBackspacePct,
      s.p95LatencyMs,
      s.modelUsed,
      interp.riskLevel.toUpperCase(),
      interp.summary,
      s.notes,
    ]
      .map(escapeCsvCellSafe)
      .join(',');
  });

  return [headers.map(escapeCsvCellSafe).join(','), ...rows].join('\n');
}
