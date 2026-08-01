'use client';

/**
 * The success screen. The emotional peak of the loop.
 *
 * P4 `primary-action`: ONE primary CTA. `Scan Next` is it. The loop IS the
 * product — Miguel has a queue, and the fastest path back to the scanner
 * wins.
 */

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconVerified } from '@/components/icons';
import { Button } from '@/components/ui';

function SealedInner() {
  const router = useRouter();
  const params = useSearchParams();
  const code = params.get('code');
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 60);
    // Auto-return to the scanner. Miguel should not have to tap to continue.
    const back = setTimeout(() => router.push('/app/scan'), 4000);
    return () => { clearTimeout(t); clearTimeout(back); };
  }, [router]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-verified-surface px-6">
      {/* P7 transform-performance: animate transform/opacity ONLY — never
          width/height, which reflows the page.
          P1 reduced-motion: globals.css disables this for users who ask. */}
      <div
        role="status"
        aria-live="polite"
        className={`flex h-24 w-24 items-center justify-center rounded-full border-2
                    border-verified-border bg-surface/60 text-verified
                    transition-[transform,opacity] duration-500 ease-out
                    ${drawn ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
      >
        <IconVerified className="h-12 w-12" strokeWidth={1.75} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-verified">Item Authenticated</h1>
      {code && (
        <p className="tabular mt-2 font-mono text-sm tracking-wider text-verified">
          {fmtSerial(code)}
        </p>
      )}

      <div className="mt-10 w-full max-w-xs space-y-3">
        {/* THE primary action. */}
        <Button variant="primary" size="lg" full onClick={() => router.push('/app/scan')}>
          Scan Next
        </Button>
        <Button variant="secondary" full onClick={() => router.push('/app/records')}>
          View Records
        </Button>
      </div>
    </div>
  );
}

function fmtSerial(c: string) {
  return c.length === 11 ? `DAS-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8)}` : c;
}

export default function SealedPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-ink-muted">Loading…</div>}>
      <SealedInner />
    </Suspense>
  );
}
