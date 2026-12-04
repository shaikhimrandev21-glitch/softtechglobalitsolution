import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { getAdminSessionFn } from '@/lib/blog/local-auth.functions';
export const Route = createFileRoute('/_authenticated')({ ssr: false, beforeLoad: async () => { const { user } = await getAdminSessionFn(); if (!user) throw redirect({ to: '/auth' }); }, component: Outlet });
