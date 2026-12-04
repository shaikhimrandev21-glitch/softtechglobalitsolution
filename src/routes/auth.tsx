import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { BlogShell } from '@/components/blog/shell';
import { useBlogAuth } from '@/components/blog/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { blogHead } from '@/lib/blog/head';
import { loginAdmin } from '@/lib/blog/local-auth.functions';

export const Route = createFileRoute('/auth')({ head: () => blogHead('Admin sign in', 'Private blog administration for SoftTech Global IT Solutions.'), component: Auth });

function Auth() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { user, setSignedIn } = useBlogAuth();
  const navigate = useNavigate();
  const login = useServerFn(loginAdmin);

  useEffect(() => { if (user) void navigate({ to: '/admin', replace: true }); }, [user, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await login({ data: { email: String(form.get('email')), password: String(form.get('password')) } });
      setSignedIn(result.user);
      await navigate({ to: '/admin', replace: true });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <BlogShell><div className="mx-auto max-w-md py-6">
    <p className="text-sm font-semibold uppercase tracking-wide text-primary">SoftTech Global · Local admin</p>
    <h1 className="mt-4 text-4xl font-bold">Admin sign in</h1>
    <p className="mt-3 text-sm text-muted-foreground">Sign in to manage blog articles stored on this computer.</p>
    <form onSubmit={(event) => void submit(event)} className="mt-8 space-y-5">
      <label className="block text-sm font-medium">Email<Input name="email" type="email" autoComplete="username" defaultValue="shaikhimrandev21@gmail.com" required className="mt-2" /></label>
      <label className="block text-sm font-medium">Password<Input name="password" type="password" autoComplete="current-password" required className="mt-2" /></label>
      <Button className="w-full" disabled={busy}>{busy ? 'Please wait…' : 'Sign in'}</Button>
    </form>
    {message && <p role="alert" className="mt-4 rounded-md border border-border bg-secondary p-4 text-sm">{message}</p>}
  </div></BlogShell>;
}
