'use client';

/**
 * Batch list -- shows all generated sticker batches.
 *
 * Desktop: table layout with status pills.
 * Mobile: card-based layout matching the records page pattern.
 */

import { useRouter } from 'next/navigation';
import { Button, Card, EmptyState, Pill, RecordSkeleton } from '@/components/ui';
import { IconBatch, IconArrowRight } from '@/components/icons';

interface Batch {
  id: string;
  name: string;
  quantity: number;
  createdAt: string;
  status: 'generated' | 'printed' | 'distributed';
}

const STATUS_TONE: Record<string, { tone: string; label: string }> = {
  distributed: { tone: 'verified', label: 'Distributed' },
  printed:     { tone: 'pending',  label: 'Printed' },
  generated:   { tone: 'neutral',  label: 'Generated' },
};

const DEMO_BATCHES: Batch[] = [
  { id: 'batch-001', name: 'NBA All-Star 2025', quantity: 500, createdAt: '2025-01-15T10:00:00Z', status: 'distributed' },
  { id: 'batch-002', name: 'NFL Draft Day', quantity: 250, createdAt: '2025-02-20T14:30:00Z', status: 'printed' },
  { id: 'batch-003', name: 'MLB Opening Day', quantity: 1000, createdAt: '2025-03-01T09:00:00Z', status: 'generated' },
  { id: 'batch-004', name: 'UFC 310 VIP', quantity: 100, createdAt: '2025-03-10T16:00:00Z', status: 'distributed' },
  { id: 'batch-005', name: 'Premier League Finals', quantity: 750, createdAt: '2025-03-15T11:00:00Z', status: 'printed' },
];

export default function BatchesPage() {
  const router = useRouter();
  const batches = DEMO_BATCHES;

  return (
    <div className="min-h-dvh bg-surface-sunken">
      {/* Header */}
      <header className="safe-top sticky top-12 md:top-16 z-10 border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-6">
          <div className="flex items-baseline gap-2">
            <h1 className="text-lg font-bold tracking-tight text-ink md:font-serif md:text-xl">Batches</h1>
            <span className="text-xs text-ink-muted">{batches.length}</span>
          </div>
          <Button
            size="sm"
            variant="primary"
            icon={<IconBatch className="h-4 w-4" />}
            onClick={() => router.push('/app/batches/new')}
          >
            New batch
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 animate-fade-in">
        {/* Empty state */}
        {batches.length === 0 && (
          <EmptyState
            icon={<IconBatch className="h-7 w-7" />}
            title="No batches yet"
            body="Create your first sticker batch to get started. Each batch generates unique codes that are registered before a print file is produced."
            action={
              <Button
                variant="primary"
                size="lg"
                icon={<IconBatch className="h-5 w-5" />}
                onClick={() => router.push('/app/batches/new')}
              >
                New batch
              </Button>
            }
          />
        )}

        {/* Desktop table (md+) */}
        {batches.length > 0 && (
          <div className="hidden md:block">
            <Card className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line bg-surface-sunken/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Batch name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Quantity
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Created
                    </th>
                    <th className="w-12 px-4 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {batches.map(b => {
                    const st = STATUS_TONE[b.status];
                    return (
                      <tr
                        key={b.id}
                        className="cursor-pointer transition-colors duration-150 ease-out hover:bg-surface-sunken/60"
                      >
                        <td className="px-4 py-3.5">
                          <span className="text-sm font-semibold text-ink">{b.name}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-sm tabular text-ink-muted">
                            {b.quantity.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <Pill tone={st.tone}>{st.label}</Pill>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-sm text-ink-muted">{fmtDate(b.createdAt)}</span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <IconArrowRight className="inline-block h-4 w-4 text-ink-subtle" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* Mobile cards (<md) */}
        {batches.length > 0 && (
          <ul className="space-y-1.5 md:hidden">
            {batches.map((b, i) => {
              const st = STATUS_TONE[b.status];
              return (
                <li key={b.id}>
                  <button
                    className="flex w-full items-center gap-3 rounded-xl border border-line
                               bg-surface p-3 text-left shadow-xs
                               transition-colors duration-150 active:bg-surface-sunken
                               animate-fade-in"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both', minHeight: 48, touchAction: 'manipulation' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[13px] font-semibold tracking-tight text-ink">
                          {b.name}
                        </p>
                        <Pill tone={st.tone}>{st.label}</Pill>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                        <span className="shrink-0 tabular">{b.quantity.toLocaleString()} stickers</span>
                        <span className="text-line-strong">&middot;</span>
                        <span className="shrink-0">{fmtDate(b.createdAt)}</span>
                      </p>
                    </div>
                    <IconArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}

function fmtDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}
