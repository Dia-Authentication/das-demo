'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, Card } from '@/components/ui';
import { IconVerified } from '@/components/icons';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => router.push('/app'), 2000);
    return () => clearTimeout(timer);
  }, [sent, router]);

  const send = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true); setError(null);
    try {
      const res = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error('Could not send the link.');
      setSent(true);
    } catch {
      setError('Could not send the link. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[hsl(228_70%_12%)]">
      {/* Dark background with centered card */}
      <div className="flex flex-1 flex-col items-center justify-center px-5">
        <div className="mb-8 text-center animate-fade-in">
          <img src="/logo-white.svg" alt="DAS" className="mx-auto h-14" />
          <div className="mt-3 text-[11px] font-semibold tracking-[0.2em] text-white/40 uppercase">
            Authentication Services
          </div>
        </div>

        <Card className="w-full max-w-sm p-6 shadow-lg animate-fade-in-up stagger-1">
          {sent ? (
            <div role="status" aria-live="polite" className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center
                              rounded-full border-2 border-verified-border
                              bg-verified-surface text-verified">
                <IconVerified className="h-7 w-7" strokeWidth={1.75} />
              </div>
              <h1 className="text-lg font-bold text-ink">Check your email</h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                We sent a sign-in link to <span className="font-medium text-ink">{email}</span>.
                It stays valid for 60 minutes.
              </p>
              <p className="mt-4 rounded-xl bg-pending-surface px-3 py-2.5 text-xs
                            leading-relaxed text-pending">
                Sign in <strong>before</strong> you travel. Your session lasts 90 days,
                so you will not need signal at the event.
              </p>
              <Button variant="primary" size="lg" full className="mt-5"
                      onClick={() => router.push('/app')}>
                Continue to Dashboard
              </Button>
              <p className="mt-3 text-xs text-ink-subtle">Redirecting in 2 seconds...</p>
            </div>
          ) : (
            <>
              <h1 className="text-lg font-bold text-ink">Sign in</h1>
              <p className="mt-1 text-sm text-ink-muted">
                We will email you a link. No password.
              </p>

              <div className="mt-5">
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(null); }}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  error={error}
                  placeholder="miguel@example.com"
                  required
                  autoFocus
                />
              </div>

              <Button variant="primary" size="lg" full loading={busy}
                      onClick={send} className="mt-5">
                {busy ? 'Sending...' : 'Send sign-in link'}
              </Button>

              <p className="mt-4 text-center text-xs leading-relaxed text-ink-subtle">
                Your session lasts 90 days so you never have to sign in at a table.
              </p>
              <p className="mt-3 text-center text-xs font-medium text-ink-muted">
                Demo mode: any email works
              </p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
