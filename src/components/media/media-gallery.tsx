import { useEffect, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { applyTheme, isDarkMode } from '@/lib/theme';

export const ASYMMETRIC_GALLERY_SHAPES = [
  'sm:col-span-2 aspect-[16/10] min-h-[15rem] rounded-tl-[2.75rem] rounded-tr-xl rounded-br-[2.75rem] rounded-bl-xl',
  'aspect-square min-h-[15rem] rounded-tr-[2.75rem] rounded-tl-xl rounded-bl-[2.75rem] rounded-br-xl',
  'sm:row-span-2 aspect-[4/5] sm:aspect-auto min-h-[15rem] sm:min-h-[26rem] sm:h-full rounded-tl-[2.25rem] rounded-tr-[3rem] rounded-bl-xl rounded-br-[2.25rem]',
  'aspect-square min-h-[15rem] rounded-bl-[2.75rem] rounded-tr-[2rem] rounded-tl-xl rounded-br-xl',
  'sm:col-span-2 aspect-[16/9] min-h-[15rem] rounded-tr-[2.75rem] rounded-bl-[2.75rem] rounded-tl-xl rounded-br-xl',
  'aspect-[4/3] min-h-[15rem] rounded-tl-[2rem] rounded-br-[2.75rem] rounded-tr-xl rounded-bl-xl',
] as const;

export function MediaPublicShell({
  eyebrow,
  title,
  description,
  active,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  active: 'photos' | 'videos';
  children: ReactNode;
}) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(isDarkMode());
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img src="/logo.png" alt="SoftTech Global" className="h-10 w-auto rounded-md bg-card p-0.5" />
            <span className="hidden font-display text-lg font-bold sm:block">
              SoftTech <span className="text-gradient">Global</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" asChild>
              <Link to="/">Home</Link>
            </Button>
            <Button variant={active === 'photos' ? 'secondary' : 'ghost'} asChild>
              <Link to="/media/photos">Photos</Link>
            </Button>
            <Button variant={active === 'videos' ? 'secondary' : 'ghost'} asChild>
              <Link to="/media/videos">Videos</Link>
            </Button>
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link to="/articles">Blog</Link>
            </Button>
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
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 md:py-14">
        <div className="mb-10">
          <Link
            to="/"
            className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">{eyebrow}</p>
          <h1 className="mt-2 text-4xl font-bold md:text-5xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
        </div>
        {children}
      </main>

      <footer className="mt-14 border-t border-border px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} SoftTech Global IT Solutions</span>
          <Link to="/" className="flex items-center gap-1 hover:text-foreground">
            Back to website
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </footer>
    </div>
  );
}

export function MediaLightbox({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-4xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
