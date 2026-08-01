'use client';

import { useRouter } from 'next/navigation';
import { Card, Button } from '@/components/ui';
import { IconSettings, IconLogOut, IconUser, IconArrowRight } from '@/components/icons';

export default function SettingsPage() {
  const router = useRouter();

  return (
    <div className="min-h-dvh bg-surface-sunken">
      <main className="mx-auto max-w-lg px-4 py-5 md:py-10">

        {/* Header */}
        <section className="mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold tracking-tight text-ink">Settings</h1>
        </section>

        {/* Profile card */}
        <section className="mb-4 animate-fade-in" style={{ animationDelay: '60ms', animationFillMode: 'both' }}>
          <Card elevated className="rounded-2xl p-5">
            <div className="flex items-center gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full
                           bg-brand text-lg font-bold text-white select-none"
                aria-hidden="true"
              >
                M
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold text-ink">Miguel Rivera</p>
                <p className="text-sm text-ink-muted">miguel@dasauth.com</p>
                <p className="mt-0.5 text-xs font-medium text-ink-subtle">Operator</p>
              </div>
            </div>
          </Card>
        </section>

        {/* Account section */}
        <section className="mb-6 animate-fade-in" style={{ animationDelay: '120ms', animationFillMode: 'both' }}>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Account
          </h2>
          <Card elevated className="divide-y divide-line rounded-2xl">
            <button
              className="flex w-full items-center justify-between px-4 py-3.5
                         text-left transition-colors hover:bg-surface-sunken
                         first:rounded-t-2xl last:rounded-b-2xl"
              style={{ minHeight: 48, touchAction: 'manipulation' }}
            >
              <span className="text-sm font-medium text-ink">Edit profile</span>
              <IconArrowRight className="h-4 w-4 text-ink-subtle" />
            </button>
            <button
              className="flex w-full items-center justify-between px-4 py-3.5
                         text-left transition-colors hover:bg-surface-sunken
                         first:rounded-t-2xl last:rounded-b-2xl"
              style={{ minHeight: 48, touchAction: 'manipulation' }}
            >
              <span className="text-sm font-medium text-ink">Notification preferences</span>
              <IconArrowRight className="h-4 w-4 text-ink-subtle" />
            </button>
          </Card>
        </section>

        {/* Sign out */}
        <section className="animate-fade-in" style={{ animationDelay: '180ms', animationFillMode: 'both' }}>
          <Button
            variant="danger"
            full
            icon={<IconLogOut className="h-4 w-4" />}
            onClick={() => router.push('/login')}
          >
            Sign out
          </Button>
        </section>

      </main>
    </div>
  );
}
