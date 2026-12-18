import { beforeEach, describe, expect, it } from 'vitest';
import {
  authenticateUser,
  createInitialStore,
  createUserAccount,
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
});
