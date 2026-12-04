import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { clearAdminCookie, getAdminSession, issueAdminCookie, verifyAdminCredentials } from './local-auth.server';

export const loginAdmin = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) }).parse(value))
  .handler(async ({ data }) => {
    const user = verifyAdminCredentials(data.email, data.password);
    if (!user) throw new Error('Email or password is incorrect.');
    setResponseHeader('Set-Cookie', issueAdminCookie());
    setResponseHeader('Cache-Control', 'no-store');
    return { user };
  });

export const getAdminSessionFn = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('Cache-Control', 'no-store');
  return { user: getAdminSession() };
});

export const logoutAdmin = createServerFn({ method: 'POST' }).handler(async () => {
  setResponseHeader('Set-Cookie', clearAdminCookie());
  setResponseHeader('Cache-Control', 'no-store');
  return { ok: true };
});
