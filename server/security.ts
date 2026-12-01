import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';
import type { AdminRole } from '../src/types/cms.ts';
import { getDb, persistDb, UPLOADS_DIR, type CmsDatabase, type SessionInternal } from './cmsStore.ts';

const COOKIE_NAME = 'aac_admin_session';
const RUNTIME_HMAC_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface RateBucket {
  failures: number[];
  blockedUntil: number;
}

const loginBuckets = new Map<string, RateBucket>();
const pending2faTokens = new Map<string, { actor: string; role: AdminRole; expiresAt: number }>();

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd?.split(',')[0] || req.socket.remoteAddress || 'unknown';
  return raw.trim();
}

export function maskIp(ip: string): string {
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.*.*`;
  }
  if (ip.includes(':')) {
    return `${ip.split(':').slice(0, 3).join(':')}::*`;
  }
  return 'hidden';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginBuckets.get(ip) || { failures: [], blockedUntil: 0 };
  if (bucket.blockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.blockedUntil - now) / 1000) };
  }
  bucket.failures = bucket.failures.filter((ts) => now - ts < 15 * 60 * 1000);
  loginBuckets.set(ip, bucket);
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginAttempt(ip: string, success: boolean, reason: string, db: CmsDatabase): void {
  const now = Date.now();
  const bucket = loginBuckets.get(ip) || { failures: [], blockedUntil: 0 };

  if (success) {
    loginBuckets.delete(ip);
  } else {
    bucket.failures = bucket.failures.filter((ts) => now - ts < 15 * 60 * 1000);
    bucket.failures.push(now);
    if (bucket.failures.length >= 5) {
      bucket.blockedUntil = now + 15 * 60 * 1000;
    }
    loginBuckets.set(ip, bucket);
  }

  db.security.loginHistory.unshift({
    id: `log_${now}_${crypto.randomBytes(2).toString('hex')}`,
    timestamp: new Date().toISOString(),
    success,
    ipMask: maskIp(ip),
    reason,
  });
  if (db.security.loginHistory.length > 100) {
    db.security.loginHistory = db.security.loginHistory.slice(0, 100);
  }
}

export function hashSecret(secret: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(secret, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifySecretScrypt(input: string, salt: string, expectedHash: string): boolean {
  if (!input || !salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(input, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeEqualsSha256(a: string, b: string): boolean {
  const da = crypto.createHash('sha256').update(a).digest();
  const db = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(da, db);
}

export function verifyPin(pin: string, db: CmsDatabase): boolean {
  const envOverride = process.env.ADMIN_ACCESS_PIN?.trim();
  if (envOverride) {
    return timingSafeEqualsSha256(pin.trim(), envOverride);
  }
  return verifySecretScrypt(pin.trim(), db.security.pinSalt, db.security.pinHash);
}

// Base32 RFC 4648 helpers for TOTP 2FA
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecret(): string {
  const bytes = crypto.randomBytes(20);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < bytes.length; i += 1) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32Decode(input: string): Buffer {
  const cleaned = input.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < cleaned.length; i += 1) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function buildOtpAuthUri(secret: string, label: string, issuer = 'AAC Royal Art Creation'): string {
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`;
}

export function verifyTotpCode(secret: string, code: string): boolean {
  const cleanCode = code.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanCode) || !secret) return false;
  const key = base32Decode(secret);
  const step = Math.floor(Date.now() / 1000 / 30);

  for (let offset = -1; offset <= 1; offset += 1) {
    const counter = BigInt(step + offset);
    const buf = Buffer.alloc(8);
    buf.writeBigInt64BE(counter);
    const hmac = crypto.createHmac('sha1', key).update(buf).digest();
    const pos = hmac[hmac.length - 1] & 0x0f;
    const binCode =
      ((hmac[pos] & 0x7f) << 24) |
      ((hmac[pos + 1] & 0xff) << 16) |
      ((hmac[pos + 2] & 0xff) << 8) |
      (hmac[pos + 3] & 0xff);
    const otp = String(binCode % 1_000_000).padStart(6, '0');
    if (timingSafeEqualsSha256(otp, cleanCode)) return true;
  }
  return false;
}

export function createPending2faToken(actor: string, role: AdminRole): string {
  const token = crypto.randomBytes(24).toString('hex');
  pending2faTokens.set(token, {
    actor,
    role,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });
  return token;
}

export function consumePending2faToken(token: string): { actor: string; role: AdminRole } | null {
  const rec = pending2faTokens.get(token);
  if (!rec) return null;
  pending2faTokens.delete(token);
  if (rec.expiresAt < Date.now()) return null;
  return { actor: rec.actor, role: rec.role };
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHmac('sha256', RUNTIME_HMAC_SECRET).update(rawToken).digest('hex');
}

export function purgeExpiredSessions(db: CmsDatabase): boolean {
  const now = Date.now();
  const idleMs = Math.max(5, db.security.idleTimeoutMinutes || 30) * 60 * 1000;
  const before = db.security.activeSessions.length;
  db.security.activeSessions = db.security.activeSessions.filter((s) => {
    const exp = new Date(s.expiresAt).getTime();
    const seen = new Date(s.lastSeenAt).getTime();
    return exp > now && now - seen <= idleMs;
  });
  return db.security.activeSessions.length !== before;
}

export function createSession(
  db: CmsDatabase,
  actor: string,
  role: AdminRole,
  req: Request
): { rawToken: string; session: SessionInternal } {
  purgeExpiredSessions(db);
  const rawToken = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 12 * 60 * 60 * 1000);
  const session: SessionInternal = {
    id: `sess_${now.getTime()}_${crypto.randomBytes(3).toString('hex')}`,
    tokenHash: hashSessionToken(rawToken),
    actor,
    role,
    createdAt: now.toISOString(),
    lastSeenAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    userAgent: String(req.headers['user-agent'] || 'Unknown').slice(0, 120),
    ipMask: maskIp(getClientIp(req)),
  };
  db.security.activeSessions.unshift(session);
  if (db.security.activeSessions.length > 25) {
    db.security.activeSessions = db.security.activeSessions.slice(0, 25);
  }
  return { rawToken, session };
}

export function setSessionCookie(res: Response, rawToken: string): void {
  const cookie = `${COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=43200`;
  res.setHeader('Set-Cookie', cookie);
}

export function clearSessionCookie(res: Response): void {
  const cookie = `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
  res.setHeader('Set-Cookie', cookie);
}

function extractRawToken(req: Request): { token: string | null; viaCookie: boolean } {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return { token: auth.slice(7).trim(), viaCookie: false };
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const parts = cookieHeader.split(';');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx > -1) {
        const k = part.slice(0, idx).trim();
        const v = part.slice(idx + 1).trim();
        if (k === COOKIE_NAME && v) {
          return { token: decodeURIComponent(v), viaCookie: true };
        }
      }
    }
  }
  return { token: null, viaCookie: false };
}

export interface AuthedRequest extends Request {
  adminSession?: SessionInternal;
}

export function authenticateRequest(req: AuthedRequest): SessionInternal | null {
  const { token, viaCookie } = extractRawToken(req);
  if (!token) return null;

  // CSRF check for cookie-authenticated mutations
  if (viaCookie && !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) {
    const xhr = req.headers['x-requested-with'];
    const origin = req.headers.origin;
    const host = req.headers.host;
    const originOk = Boolean(origin && host && origin.includes(host));
    if (xhr !== 'XMLHttpRequest' && !originOk) {
      return null;
    }
  }

  const db = getDb();
  const changed = purgeExpiredSessions(db);
  const hashed = hashSessionToken(token);
  const session = db.security.activeSessions.find((s) => {
    try {
      return crypto.timingSafeEqual(Buffer.from(s.tokenHash, 'hex'), Buffer.from(hashed, 'hex'));
    } catch {
      return false;
    }
  });

  if (!session) {
    if (changed) persistDb(db);
    return null;
  }

  session.lastSeenAt = new Date().toISOString();
  persistDb(db);
  return session;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = authenticateRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.adminSession = session;
  next();
}

export function requireRole(allowed: AdminRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.adminSession) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowed.includes(req.adminSession.role)) {
      res.status(403).json({ error: 'Insufficient role permissions' });
      return;
    }
    next();
  };
}

export function createRecoveryToken(db: CmsDatabase): string {
  const raw = crypto.randomBytes(18).toString('hex').toUpperCase();
  const tokenHash = crypto.createHash('sha256').update(raw).digest('hex');
  db.security.recoveryTokens = db.security.recoveryTokens.filter(
    (t) => !t.used && new Date(t.expiresAt).getTime() > Date.now()
  );
  db.security.recoveryTokens.push({
    tokenHash,
    expiresAt: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
    used: false,
  });
  return raw;
}

export function consumeRecoveryToken(db: CmsDatabase, rawToken: string): boolean {
  const tokenHash = crypto.createHash('sha256').update(rawToken.trim().toUpperCase()).digest('hex');
  const now = Date.now();
  const found = db.security.recoveryTokens.find(
    (t) => !t.used && new Date(t.expiresAt).getTime() > now && t.tokenHash === tokenHash
  );
  if (!found) return false;
  found.used = true;
  return true;
}

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '169.254.169.254'
    ) {
      return false;
    }
    const ipv4Match = host.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
    if (ipv4Match) {
      const a = Number(ipv4Match[1]);
      const b = Number(ipv4Match[2]);
      if (a === 10 || a === 127 || a === 0) return false;
      if (a === 172 && b >= 16 && b <= 31) return false;
      if (a === 192 && b === 168) return false;
      if (a === 169 && b === 254) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function saveValidatedDataUrlMedia(
  dataUrl: string,
  expectedType: 'image' | 'video'
): { url: string; mimeType: string; bytes: number } {
  const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Invalid media payload format');
  }

  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');

  const maxBytes = expectedType === 'video' ? 25 * 1024 * 1024 : 8 * 1024 * 1024;
  if (buffer.length > maxBytes || buffer.length < 16) {
    throw new Error(
      expectedType === 'video'
        ? 'Video size must be under 25MB.'
        : 'Image size must be under 8MB.'
    );
  }

  let ext = '';
  if (expectedType === 'image') {
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    const isGif = buffer.subarray(0, 3).toString('ascii') === 'GIF';

    if (isPng) ext = '.png';
    else if (isJpg) ext = '.jpg';
    else if (isWebp) ext = '.webp';
    else if (isGif) ext = '.gif';
    else if (mimeType === 'image/svg+xml') {
      const svgText = buffer.toString('utf8');
      const cleaned = svgText
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, '')
        .replace(/javascript:/gi, '');
      const filename = `media_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.svg`;
      fs.writeFileSync(path.join(UPLOADS_DIR, filename), cleaned, 'utf8');
      return { url: `/uploads/${filename}`, mimeType: 'image/svg+xml', bytes: Buffer.byteLength(cleaned, 'utf8') };
    } else {
      throw new Error('Unsupported or invalid image signature (use PNG, JPG, WebP, GIF, or SVG).');
    }
  } else {
    const isMp4 = buffer.subarray(4, 8).toString('ascii') === 'ftyp';
    const isWebm = buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
    if (isMp4) ext = '.mp4';
    else if (isWebm) ext = '.webm';
    else {
      throw new Error('Unsupported or invalid video format (use MP4 or WebM).');
    }
  }

  const filename = `media_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return { url: `/uploads/${filename}`, mimeType, bytes: buffer.length };
}
