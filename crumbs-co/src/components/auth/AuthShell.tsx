import type { ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Logo, ThemeToggle } from '@/components/layout/Navbar';
import { FloatingTreats } from '@/components/illustrations';

/** Split layout: floating treats on the left, form on the right. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="grain relative hidden flex-col justify-between overflow-hidden bg-sand/60 p-10 dark:bg-surface lg:flex">
        <Logo />
        <FloatingTreats />
        <p className="max-w-sm font-display text-2xl leading-snug">
          Small-batch cookies and celebration cakes, baked the morning they reach you.
        </p>
      </aside>
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <Logo />
          </span>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-5xl font-semibold tracking-tight">{title}</h1>
          <p className="mb-8 mt-3 text-muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-full p-2.5 text-muted transition-colors hover:bg-line/60 hover:text-ink"
      aria-label={shown ? 'Hide password' : 'Show password'}
      aria-pressed={shown}
    >
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );
}
