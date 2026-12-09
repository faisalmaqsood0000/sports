import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_STORE_PATH = path.join(DATA_DIR, 'admin-auth.json');

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface TokenPayload {
  sub: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

// Signing secret from environment with an ephemeral in-memory random fallback
const SESSION_SIGNING_SECRET =
  (process.env.ADMIN_SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const revokedTokens = new Map<string, number>();

// Simple in-memory per-IP login rate limiter (10 failed attempts / 15 minutes)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

function cleanupExpiredState(): void {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= nowSec) revokedTokens.delete(jti);
  }
  const nowMs = Date.now();
  for (const [ip, record] of loginAttempts.entries()) {
    if (record.resetAt <= nowMs) loginAttempts.delete(ip);
  }
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function readStoredCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(AUTH_STORE_PATH)) return null;
    const raw = fs.readFileSync(AUTH_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (
      parsed &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length >= 16 &&
      parsed.hash.length >= 64
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function saveStoredCredential(passcode: string): StoredAdminCredential {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  const record: StoredAdminCredential = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(record, null, 2), { encoding: 'utf8', mode: 0o600 });
  return record;
}

function verifyAgainstEnvPasscode(submitted: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function verifyAgainstStoredCredential(submitted: string, stored: StoredAdminCredential): boolean {
  const derived = crypto.scryptSync(submitted, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function getAdminAuthStatus(): {
  configured: boolean;
  source: 'env' | 'claimed' | 'unset';
} {
  if (getEnvPasscode()) {
    return { configured: true, source: 'env' };
  }
  if (readStoredCredential()) {
    return { configured: true, source: 'claimed' };
  }
  return { configured: false, source: 'unset' };
}

export function claimInitialAdminPasscode(passcode: string): {
  ok: boolean;
  error?: string;
  token?: string;
} {
  const status = getAdminAuthStatus();
  if (status.configured) {
    return {
      ok: false,
      error: 'Admin password is already configured. Please sign in with your admin password.',
    };
  }

  const trimmed = passcode.trim();
  if (trimmed.length < 8 || trimmed.length > 128) {
    return {
      ok: false,
      error: 'Admin password must be between 8 and 128 characters.',
    };
  }

  saveStoredCredential(trimmed);
  return {
    ok: true,
    token: issueAdminToken(),
  };
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  cleanupExpiredState();
  const rec = loginAttempts.get(ip);
  if (!rec) return { allowed: true };
  if (rec.count >= MAX_LOGIN_ATTEMPTS && rec.resetAt > Date.now()) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((rec.resetAt - Date.now()) / 1000),
    };
  }
  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export function verifyAdminPasscode(submitted: string): boolean {
  const trimmed = (submitted || '').trim();
  if (!trimmed) return false;

  // Configured environment passcode always takes precedence over any claimed fallback hash
  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    return verifyAgainstEnvPasscode(trimmed, envPasscode);
  }

  const stored = readStoredCredential();
  if (!stored) return false;
  return verifyAgainstStoredCredential(trimmed, stored);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

export function issueAdminToken(): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    sub: 'admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: nowSec,
    exp: nowSec + TOKEN_TTL_SECONDS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encodedPayload)
    .digest();
  return `${encodedPayload}.${base64UrlEncode(sig)}`;
}

export function verifyAdminToken(token: string | null | undefined): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', SESSION_SIGNING_SECRET).update(encodedPayload).digest()
  );

  const a = Buffer.from(encodedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as TokenPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.sub !== 'admin' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec
    ) {
      return null;
    }
    if (revokedTokens.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function revokeAdminToken(token: string | null | undefined): void {
  const payload = verifyAdminToken(token);
  if (payload) {
    revokedTokens.set(payload.jti, payload.exp);
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  cleanupExpiredState();
  const token = extractBearerToken(req);
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({
      error: 'Admin authentication required. Please sign in to the Admin Panel.',
    });
    return;
  }
  next();
}
