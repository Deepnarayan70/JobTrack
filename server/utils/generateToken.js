import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'jobtrack_token';
export const CSRF_COOKIE_NAME = 'jobtrack_csrf';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'your_long_random_secret') {
    throw new Error('JWT_SECRET is not configured properly in environment variables.');
  }
  return secret;
};

export const getCookieBaseOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const configuredSameSite = process.env.COOKIE_SAMESITE?.toLowerCase();
  const sameSite = configuredSameSite || (isProduction ? 'none' : 'lax');

  return {
    secure: isProduction || sameSite === 'none',
    sameSite,
    path: '/',
  };
};

export const parseDurationToMs = (duration = '1d') => {
  if (typeof duration === 'number') {
    return duration * 1000;
  }

  const match = String(duration).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};

export const signAuthToken = (userId) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn });
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

export const setAuthCookie = (res, userId) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  const token = signAuthToken(userId);

  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieBaseOptions(),
    httpOnly: true,
    maxAge: parseDurationToMs(expiresIn),
  });

  return token;
};

export const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getCookieBaseOptions(),
    httpOnly: true,
  });
};

export const issueCsrfToken = (res, existingToken = null) => {
  const token =
    existingToken && typeof existingToken === 'string' && existingToken.length >= 32
      ? existingToken
      : crypto.randomBytes(32).toString('hex');

  res.cookie(CSRF_COOKIE_NAME, token, {
    ...getCookieBaseOptions(),
    httpOnly: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};
