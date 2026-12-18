/**
 * Production Security Utilities for NeuroAffect Lab (AWS-Ready)
 *
 * Implements:
 * - PBKDF2-HMAC-SHA256 password hashing with cryptographic random salt (Web Crypto API)
 * - Client-side brute-force login rate limiting
 * - Input sanitization & email/password validation
 * - CSV Formula Injection (CWE-1236) neutralization
 * - Safe JSON import validation with prototype-pollution defense
 */

const PBKDF2_ITERATIONS = 100_000;
const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB hard cap

// In-memory brute-force protection per email
const failedLoginTracker = new Map<string, { attempts: number; lockedUntil: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 60_000; // 1 minute lockout after 5 failures

export function sanitizePlainText(input: string, maxLen = 200): string {
  // Strip ASCII control chars except newline/tab where appropriate, trim, and bound length
  // eslint-disable-next-line no-control-regex
  const cleaned = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLen);
}

export function sanitizeMultilineText(input: string, maxLen = 1200): string {
  // eslint-disable-next-line no-control-regex
  const cleaned = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  const norm = email.trim().toLowerCase();
  return norm.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(norm);
}

export function validatePasswordStrength(password: string): { valid: boolean; reason?: string } {
  if (password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, reason: 'Password exceeds maximum length (128).' };
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasDigit = /\d/.test(password);
  if (!hasLetter || !hasDigit) {
    return {
      valid: false,
      reason: 'Password must include at least one letter and one number.',
    };
  }
  return { valid: true };
}

/**
 * PBKDF2-HMAC-SHA256 password derivation with 16-byte random salt.
 * Format: pbkdf2_sha256$<iterations>$<saltHex>$<hashHex>
 */
export async function hashPasswordPbkdf2(password: string, explicitSaltHex?: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const saltBytes = explicitSaltHex
      ? hexToBytes(explicitSaltHex)
      : crypto.getRandomValues(new Uint8Array(16));
    const saltHex = bytesToHex(saltBytes);

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );

    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes as BufferSource,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );

    return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${saltHex}$${bytesToHex(new Uint8Array(derived))}`;
  }

  throw new Error('Web Crypto API (HTTPS / localhost) is required for secure password hashing.');
}

export async function verifyPasswordPbkdf2(password: string, storedHash: string): Promise<boolean> {
  if (!storedHash.startsWith('pbkdf2_sha256$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 4) return false;
  const [, iterStr, saltHex, expectedHex] = parts;
  const iterations = Number(iterStr);
  if (!Number.isFinite(iterations) || iterations < 10_000 || !saltHex || !expectedHex) {
    return false;
  }

  const candidate = await hashPasswordPbkdf2(password, saltHex);
  const candidateHex = candidate.split('$')[3] ?? '';
  return constantTimeEqual(candidateHex, expectedHex);
}

/** Constant-time string comparison to prevent timing side-channels */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function checkLoginRateLimit(email: string): { allowed: boolean; retryAfterSec: number } {
  const key = email.trim().toLowerCase();
  const entry = failedLoginTracker.get(key);
  if (!entry) return { allowed: true, retryAfterSec: 0 };

  const now = Date.now();
  if (entry.lockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000) };
  }
  if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
    failedLoginTracker.delete(key);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginAttempt(email: string, success: boolean): void {
  const key = email.trim().toLowerCase();
  if (success) {
    failedLoginTracker.delete(key);
    return;
  }
  const prev = failedLoginTracker.get(key) ?? { attempts: 0, lockedUntil: 0 };
  const attempts = prev.attempts + 1;
  failedLoginTracker.set(key, {
    attempts,
    lockedUntil: attempts >= MAX_LOGIN_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0,
  });
}

export function resetLoginRateLimiter(): void {
  failedLoginTracker.clear();
}

/**
 * Neutralizes CSV Formula Injection (CWE-1236) in Excel / LibreOffice / Google Sheets.
 * Prefixes cells starting with =, +, -, @, tab, or CR with a single quote.
 */
export function escapeCsvCellSafe(val: string | number): string {
  const str = String(val);
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(str);
  const safe = needsFormulaGuard ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Safely parses JSON while stripping prototype-pollution keys (__proto__, constructor, prototype)
 * and enforcing a strict byte size cap.
 */
export function safeParseJson<T>(raw: string): { ok: true; data: T } | { ok: false; error: string } {
  if (raw.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'Backup file exceeds the 2 MB security size limit.' };
  }
  try {
    const parsed = JSON.parse(raw, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    }) as T;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup JSON must be a valid object.' };
    }
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, error: 'Malformed JSON file.' };
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
