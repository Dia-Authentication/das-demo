'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button, Pill, KpiSkeleton, Skeleton, RecordSkeleton } from '@/components/ui';
import {
  IconVerified,
  IconSync,
  IconBatch,
  IconScan,
  IconArrowRight,
} from '@/components/icons';
import { DEMO_RECORDS } from '@/lib/demo-data';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

const STATE_TONE: Record<string, { tone: string; label: string }> = {
  sealed:    { tone: 'verified', label: 'Sealed' },
  disputed:  { tone: 'pending',  label: 'Under review' },
  voided:    { tone: 'voided',   label: 'Voided' },
  withdrawn: { tone: 'neutral',  label: 'Withdrawn' },
};

const KPIS = [
  {
    icon: <IconVerified className="h-4 w-4 text-verified" />,
    value: '247',
    label: 'Sealed',
    sub: null,
    accent: '',
  },
  {
    icon: <IconSync className="h-4 w-4 text-verified" />,
    value: '0',
    label: 'Pending',
    sub: 'Synced',
    accent: 'text-verified',
  },
  {
    icon: <IconBatch className="h-4 w-4 text-ink-muted" />,
    value: '12',
    label: 'Batches',
    sub: null,
    accent: '',
  },
  {
    icon: <IconScan className="h-4 w-4 text-ink-muted" />,
    value: '1,842',
    label: 'Scans',
    sub: null,
    accent: '',
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const recentRecords = DEMO_RECORDS.slice(0, 5);

  return (
    <div className="min-h-dvh bg-surface-sunken">
      <main className="mx-auto max-w-7xl px-4 py-5 md:px-8 md:py-10">

        {/* Greeting -- compact on mobile */}
        <section className="mb-5 animate-fade-in md:mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl md:font-serif">
            {greeting()}, Miguel
          </h1>
          <p className="mt-1 text-sm text-ink-muted md:text-base">
            Authentication overview
          </p>
        </section>

        {/* KPI cards -- horizontal scroll on mobile, grid on desktop */}
        <section className="mb-5 md:mb-8">
          {!loaded ? (
            <div className="grid grid-cols-4 gap-2.5 md:gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <KpiSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2.5 md:gap-4">
              {KPIS.map((kpi, i) => (
                <Card
                  key={kpi.label}
                  elevated
                  className={`rounded-xl p-3 md:rounded-2xl md:p-5 animate-fade-in-up`}
                  style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
                >
                  <div className="mb-1.5 md:mb-3">{kpi.icon}</div>
                  <p className="text-xl font-bold tabular-nums tracking-tight text-ink md:text-3xl">
                    {kpi.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted md:mt-1 md:text-sm">{kpi.label}</p>
                  {kpi.sub && (
                    <p className={`text-[10px] font-semibold md:text-xs ${kpi.accent}`}>
                      {kpi.sub}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Quick actions -- horizontal row always */}
        <section className={`mb-5 md:mb-8 ${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
          <div className="flex gap-2 md:gap-3">
            <Button
              variant="primary"
              size="sm"
              full
              icon={<IconScan className="h-4 w-4" />}
              onClick={() => router.push('/app/scan')}
            >
              Scan
            </Button>
            <Button
              variant="secondary"
              size="sm"
              full
              icon={<IconArrowRight className="h-4 w-4" />}
              onClick={() => router.push('/app/records')}
            >
              Records
            </Button>
            <Button
              variant="secondary"
              size="sm"
              full
              icon={<IconBatch className="h-4 w-4" />}
              onClick={() => router.push('/app/batches')}
            >
              Batches
            </Button>
          </div>
        </section>

        {/* Recent records */}
        <section className={`${loaded ? 'animate-fade-in' : 'opacity-0'}`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Recent
            </h2>
            <button
              onClick={() => router.push('/app/records')}
              className="flex items-center gap-1 text-xs font-semibold text-brand
                         transition-colors hover:text-ink"
            >
              All records
              <IconArrowRight className="h-3 w-3" />
            </button>
          </div>

          {!loaded ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <RecordSkeleton key={i} />
              ))}
            </div>
          ) : (
            <>
              {/* Mobile: compact list */}
              <div className="space-y-1.5 md:hidden">
                {recentRecords.map((r, i) => {
                  const st = STATE_TONE[r.state] ?? STATE_TONE.sealed;
                  return (
                    <button
                      key={r.id}
                      onClick={() => router.push(`/app/records/${r.id}`)}
                      className="flex w-full items-center gap-3 rounded-xl border border-line
                                 bg-surface p-3 text-left shadow-xs
                                 transition-colors active:bg-surface-sunken animate-fade-in"
                      style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both', minHeight: 52, touchAction: 'manipulation' }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-[13px] font-semibold tracking-tight text-ink">
                            {r.itemName}
                          </p>
                          <Pill tone={st.tone}>{st.label}</Pill>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                          <span className="truncate">{r.signerName ?? 'No signer'}</span>
                          <span className="text-line-strong">·</span>
                          <span className="shrink-0">{fmtDate(r.sealedAt)}</span>
                        </p>
                      </div>
                      <IconArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                    </button>
                  );
                })}
              </div>

              {/* Desktop: table */}
              <Card elevated className="hidden overflow-hidden rounded-2xl md:block animate-fade-in">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-line bg-surface-sunken/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">Item</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">Signer</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {recentRecords.map((r) => {
                      const st = STATE_TONE[r.state] ?? STATE_TONE.sealed;
                      return (
                        <tr
                          key={r.id}
                          onClick={() => router.push(`/app/records/${r.id}`)}
                          className="cursor-pointer transition-colors duration-150 hover:bg-surface-sunken/60"
                        >
                          <td className="px-4 py-3.5">
                            <span className="text-sm font-semibold tracking-tight text-ink">{r.itemName}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="text-sm text-ink-muted">{r.signerName ?? 'No signer'}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <Pill tone={st.tone}>{st.label}</Pill>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="text-sm tabular-nums text-ink-muted">{fmtDate(r.sealedAt)}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Card>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
