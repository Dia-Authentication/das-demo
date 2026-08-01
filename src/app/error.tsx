'use client';

import { Button } from '@/components/ui';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-6 text-center">
      <div className="font-serif text-3xl font-bold text-brand">DAS</div>
      <h1 className="mt-6 text-xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
        This is on us, not you. Try again -- and if it keeps happening, get in touch.
      </p>
      <div className="mt-6">
        <Button variant="primary" onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
