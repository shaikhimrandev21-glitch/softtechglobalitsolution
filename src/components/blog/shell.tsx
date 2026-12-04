import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Moon, Sun, LogOut, LayoutDashboard, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { applyTheme, isDarkMode } from '@/lib/theme';
import { useBlogAuth } from './auth-context';
import { useEffect, useState } from 'react';

export function BlogShell({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, signOut } = useBlogAuth();
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(isDarkMode()), []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img src="/logo.png" alt="SoftTech Global" className="h-10 w-auto rounded-md bg-card" />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            {!admin && (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/">Home</Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/articles">Blog</Link>
                </Button>
                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                  <Link to="/media/photos">Photos</Link>
                </Button>
                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                  <Link to="/media/videos">Videos</Link>
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              title={dark ? 'Light mode' : 'Dark mode'}
              aria-label={dark ? 'Light mode' : 'Dark mode'}
              onClick={() => {
                applyTheme(dark ? 'light' : 'dark');
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            {admin && user && (
              <Button size="icon" variant="ghost" title="Sign out" aria-label="Sign out" onClick={() => void signOut()}>
                <LogOut />
              </Button>
            )}
          </div>
        </div>
      </header>
      {admin && (
        <nav className="border-b border-border">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 py-3">
            <Button variant="ghost" asChild>
              <Link to="/admin" activeProps={{ className: 'bg-secondary text-primary' }} activeOptions={{ exact: true }}>
                <LayoutDashboard />
                Admin panel
              </Link>
            </Button>
          </div>
        </nav>
      )}
      <main className="mx-auto max-w-7xl px-5 py-10 md:py-14">{children}</main>
      <footer className="mt-12 border-t border-border px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} SoftTech Global IT Solutions</span>
          <Link to="/" className="flex items-center gap-1">
            Back to website
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
