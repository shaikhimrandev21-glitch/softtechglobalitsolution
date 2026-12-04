import { createHmac, timingSafeEqual } from 'node:crypto';
import { getRequestHeader } from '@tanstack/react-start/server';

const COOKIE = 'softtech_admin_session';
const SESSION_SECONDS = 60 * 60 * 8;

function credentials() {
  const email = process.env['ADMIN_EMAIL'];
  const password = process.env['ADMIN_PASSWORD'];
  if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local, then restart the dev server.');
  return { email: email.toLowerCase(), password };
}

function signature(value: string) {
  return createHmac('sha256', credentials().password).update(value).digest('base64url');
}

export function verifyAdminCredentials(email: string, password: string) {
  const configured = credentials();
  const supplied = Buffer.from(password);
  const expected = Buffer.from(configured.password);
  const passwordMatches = supplied.length === expected.length && timingSafeEqual(supplied, expected);
  return email.toLowerCase() === configured.email && passwordMatches ? { email: configured.email } : null;
}

export function issueAdminCookie() {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const value = `${expires}.${signature(expires)}`;
  const secure = process.env['NODE_ENV'] === 'production' ? '; Secure' : '';
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function clearAdminCookie() {
  const secure = process.env['NODE_ENV'] === 'production' ? '; Secure' : '';
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

export function getAdminSession(cookieHeader = getRequestHeader('cookie') ?? '') {
  const raw = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return null;
  const [expires, supplied] = raw.split('.');
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) <= Math.floor(Date.now() / 1000)) return null;
  const expectedBytes = Buffer.from(signature(expires));
  const suppliedBytes = Buffer.from(supplied);
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) return null;
  return { email: credentials().email };
}
