import { beforeEach, describe, expect, it } from 'vitest';
import {
  aggregateRecordedSession,
  authenticateUser,
  createInitialStore,
  createUserAccount,
  exportSessionsToCsv,
  exportTrackerToCsv,
  validateAndSanitizeWorkspaceImport,
} from '../accountStore';
import {
  constantTimeEqual,
  escapeCsvCellSafe,
  hashPasswordPbkdf2,
  resetLoginRateLimiter,
  safeParseJson,
  validatePasswordStrength,
  verifyPasswordPbkdf2,
} from '../../security/securityUtils';

describe('Security Layer & Account Store Hardening', () => {
  beforeEach(() => {
    localStorage.clear();
    resetLoginRateLimiter();
  });

  it('derives salted PBKDF2-HMAC-SHA256 hashes (unique salt per call) and verifies accurately', async () => {
    const h1 = await hashPasswordPbkdf2('SecureLab2027!');
    const h2 = await hashPasswordPbkdf2('SecureLab2027!');

    expect(h1.startsWith('pbkdf2_sha256$100000$')).toBe(true);
    expect(h1).not.toBe(h2); // random 16-byte salt must differ
    expect(await verifyPasswordPbkdf2('SecureLab2027!', h1)).toBe(true);
    expect(await verifyPasswordPbkdf2('WrongPassword1', h1)).toBe(false);
    expect(constantTimeEqual('abc', 'abc')).toBe(true);
    expect(constantTimeEqual('abc', 'abd')).toBe(false);
  });

  it('enforces password complexity and creates accounts securely', async () => {
    expect(validatePasswordStrength('short1').valid).toBe(false);
    expect(validatePasswordStrength('onlyletters').valid).toBe(false);
    expect(validatePasswordStrength('ValidPass2027').valid).toBe(true);

    const store = createInitialStore();
    const weakRes = await createUserAccount(store, {
      name: 'Test User',
      email: 'weak@lab.edu',
      role: 'student',
      cohort: 'SQ-1',
      password: '123',
    });
    expect(weakRes.error).toBeDefined();

    const okRes = await createUserAccount(store, {
      name: 'Ada Lovelace',
      email: 'ada@lab.edu',
      role: 'instructor',
      cohort: 'SQ-2027',
      password: 'Quality2027',
    });
    expect(okRes.error).toBeUndefined();
    expect(okRes.account.passwordHash.startsWith('pbkdf2_sha256$')).toBe(true);

    const authOk = await authenticateUser(okRes.store, 'ada@lab.edu', 'Quality2027');
    expect(authOk.account?.email).toBe('ada@lab.edu');
  });

  it('locks out brute-force login attempts after 5 consecutive failures', async () => {
    const store = createInitialStore();
    for (let i = 0; i < 5; i++) {
      const attempt = await authenticateUser(store, 'student.demo@lab.edu', 'wrong-pass-99');
      expect(attempt.account).toBeNull();
    }
    const locked = await authenticateUser(store, 'student.demo@lab.edu', 'student2026');
    expect(locked.account).toBeNull();
    expect(locked.error).toMatch(/Too many failed login attempts/i);
  });

  it('neutralizes CSV Formula Injection (CWE-1236) in exported tracker CSVs', () => {
    expect(escapeCsvCellSafe('=CMD|"/C calc"!A0')).toBe('"\'=CMD|""/C calc""!A0"');
    expect(escapeCsvCellSafe('+1+1')).toBe('"\'+1+1"');
    expect(escapeCsvCellSafe('@SUM(A1:A2)')).toBe('"\'@SUM(A1:A2)"');
    expect(escapeCsvCellSafe('Normal Title')).toBe('"Normal Title"');

    const store = createInitialStore();
    store.trackerCards[0].title = '=HYPERLINK("http://evil.example","Click")';
    const csv = exportTrackerToCsv(store.trackerCards);
    expect(csv).toContain('"\'=HYPERLINK(""http://evil.example"",""Click"")"');
  });

  it('blocks prototype pollution and rejects oversized/malformed JSON backup imports', () => {
    const pollutedRaw = '{"accounts":[{"id":"u1","name":"Safe","email":"a@b.com","role":"student"}],"__proto__":{"polluted":true}}';
    const parsed = safeParseJson<Record<string, unknown>>(pollutedRaw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    }

    const res = validateAndSanitizeWorkspaceImport(pollutedRaw);
    expect(res.ok).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    const bad = validateAndSanitizeWorkspaceImport('{"accounts":[]}');
    expect(bad.ok).toBe(false);

    const huge = 'x'.repeat(2 * 1024 * 1024 + 10);
    const tooBig = validateAndSanitizeWorkspaceImport(huge);
    expect(tooBig.ok).toBe(false);
  });

  it('aggregates grouped test session statistics and sanitizes exported session CSVs (CWE-1236)', () => {
    const start = 1_700_000_000_000;
    const end = start + 30_000;
    const session = aggregateRecordedSession(
      {
        testName: '=SUM(A1:A5) Stress Task',
        groupName: 'Group B · Defect UI',
        participantCode: 'P-07',
        linkedCardId: 'card-w7-usability-ab',
        notes: 'High stress peak',
      },
      { id: 'u1', name: 'Evaluator' },
      start,
      end,
      [
        {
          emotion: 'Calm / Flow',
          stressIndex: 20,
          cognitiveLoad: 30,
          incongruence: 10,
          valence: 0.3,
          arousal: -0.2,
          heartRateBpm: 70,
          hrvRmssdMs: 60,
          perclosPct: 4,
          scrollThrashPerMin: 2,
          backspaceRatePct: 3,
          p95LatencyMs: 0.3,
          modelUsed: 'literature-fusion',
        },
        {
          emotion: 'Stressed / Anxious',
          stressIndex: 80,
          cognitiveLoad: 70,
          incongruence: 30,
          valence: -0.5,
          arousal: 0.6,
          heartRateBpm: 96,
          hrvRmssdMs: 24,
          perclosPct: 6,
          scrollThrashPerMin: 12,
          backspaceRatePct: 17,
          p95LatencyMs: 0.5,
          modelUsed: 'literature-fusion',
        },
        {
          emotion: 'Stressed / Anxious',
          stressIndex: 86,
          cognitiveLoad: 80,
          incongruence: 20,
          valence: -0.4,
          arousal: 0.8,
          heartRateBpm: 100,
          hrvRmssdMs: 21,
          perclosPct: 5,
          scrollThrashPerMin: 16,
          backspaceRatePct: 22,
          p95LatencyMs: 0.4,
          modelUsed: 'literature-fusion',
        },
      ]
    );

    expect(session.durationSec).toBe(30);
    expect(session.sampleCount).toBe(3);
    expect(session.dominantEmotion).toBe('Stressed / Anxious');
    expect(session.peakStress).toBe(86);
    expect(session.avgStress).toBe(62);
    expect(session.groupName).toBe('Group B · Defect UI');

    const csv = exportSessionsToCsv([session]);
    expect(csv).toContain('"\'=SUM(A1:A5) Stress Task"');
    expect(csv).toContain('"Group B · Defect UI"');
  });
});
