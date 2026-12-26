import crypto from 'crypto';
import { CSRF_COOKIE_NAME } from '../utils/generateToken.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const getAllowedOrigins = () => {
  const rawOrigins = process.env.CLIENT_URL || 'http://localhost:5173';
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

const tokensMatch = (cookieToken, headerToken) => {
  if (typeof cookieToken !== 'string' || typeof headerToken !== 'string') {
    return false;
  }

  const cookieBuf = Buffer.from(cookieToken);
  const headerBuf = Buffer.from(headerToken);

  if (cookieBuf.length === 0 || cookieBuf.length !== headerBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(cookieBuf, headerBuf);
};

const isOriginAllowed = (req, allowedOrigins) => {
  const originHeader = req.get('origin');
  const refererHeader = req.get('referer');

  if (originHeader) {
    const normalizedOrigin = originHeader.replace(/\/+$/, '');
    return allowedOrigins.includes(normalizedOrigin);
  }

  if (refererHeader) {
    try {
      const refererOrigin = new URL(refererHeader).origin;
      return allowedOrigins.includes(refererOrigin);
    } catch {
      return false;
    }
  }

  // Allow requests without Origin/Referer (e.g., direct server/CLI clients)
  // as they are still protected by the double-submit CSRF token check.
  return true;
};

export const verifyCsrf = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const allowedOrigins = getAllowedOrigins();
  if (!isOriginAllowed(req, allowedOrigins)) {
    return res.status(403).json({
      success: false,
      code: 'CSRF_ORIGIN_INVALID',
      message: 'Request blocked due to untrusted origin.',
    });
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get('x-csrf-token');

  if (!tokensMatch(cookieToken, headerToken)) {
    return res.status(403).json({
      success: false,
      code: 'CSRF_TOKEN_INVALID',
      message: 'Invalid or missing CSRF token. Please refresh the page and try again.',
    });
  }

  next();
};
