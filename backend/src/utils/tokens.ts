import { randomBytes, createHash } from 'node:crypto';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from './httpError.js';

export interface AccessTokenClaims {
  userId: string;
  role: string;
}

export function signAccessToken(claims: AccessTokenClaims): string {
  if (!env.JWT_ACCESS_SECRET) {
    throw new HttpError(500, 'JWT access secret is not configured');
  }

  return jwt.sign(
    { role: claims.role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    {
      subject: claims.userId,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    },
  );
}

export function verifyAccessToken(token: string): AccessTokenClaims {
  if (!env.JWT_ACCESS_SECRET) {
    throw new HttpError(500, 'JWT access secret is not configured');
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch {
    throw new HttpError(401, 'Invalid or expired access token');
  }

  if (
    typeof payload === 'string' ||
    payload.type !== 'access' ||
    typeof payload.sub !== 'string' ||
    typeof payload.role !== 'string'
  ) {
    throw new HttpError(401, 'Invalid or expired access token');
  }

  return {
    userId: payload.sub,
    role: payload.role,
  };
}

export function createOpaqueToken(): string {
  return randomBytes(48).toString('hex');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function parseDurationMs(duration: string): number {
  const match = /^(\d+)(ms|s|m|h|d|w|y)$/.exec(duration);
  if (!match) {
    throw new HttpError(500, 'Invalid duration configuration');
  }

  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1_000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
    w: 604_800_000,
    y: 31_536_000_000,
  };
  const multiplier = multipliers[unit ?? ''];
  if (!multiplier) {
    throw new HttpError(500, 'Invalid duration configuration');
  }

  const milliseconds = value * multiplier;

  if (!Number.isSafeInteger(milliseconds)) {
    throw new HttpError(500, 'Invalid duration configuration');
  }

  return milliseconds;
}
