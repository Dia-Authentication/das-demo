'use client';

/**
 * Records list -- table view with filter tabs.
 *
 * Desktop: sortable-looking table with alternating hover states.
 * Mobile: card-based layout with status pills and serial codes.
 * Filter tabs narrow by state; search filters by item, signer, or code.
 */

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Field, EmptyState, RecordSkeleton, Pill } from '@/components/ui';
import { IconScan, IconAlert, IconSync, IconArrowRight, IconSearch } from '@/components/icons';
import { pendingCount, pendingWarning, drain, all as queuedAll } from '@/lib/queue';

interface RecordRow {
  id: string;
  stickerCode: string;
  itemName: string;
  signerName: string | null;
  sealedAt: string;
  state: 'sealed' | 'disputed' | 'voided' | 'withdrawn';
  mediaCount: number;
  pendingSync?: boolean;
}

const STATE_TONE: Record<string, { tone: string; label: string }> = {
  sealed:    { tone: 'verified', label: 'Sealed' },
  disputed:  { tone: 'pending',  label: 'Under review' },
  voided:    { tone: 'voided',   label: 'Voided' },
  withdrawn: { tone: 'neutral',  label: 'Withdrawn' },
  pending:   { tone: 'pending',  label: 'Not synced' },
};

type FilterTab = 'all' | 'sealed' | 'disputed' | 'voided' | 'withdrawn';

const TABS: { key: FilterTab; label: string; color: string; activeColor: string }[] = [
  { key: 'all',       label: 'All',           color: 'text-ink-muted',  activeColor: 'bg-ink text-white' },
  { key: 'sealed',    label: 'Sealed',        color: 'text-verified',   activeColor: 'bg-verified text-white' },
  { key: 'disputed',  label: 'Under Review',  color: 'text-pending',    activeColor: 'bg-pending text-white' },
  { key: 'voided',    label: 'Voided',        color: 'text-voided',     activeColor: 'bg-voided text-white' },
  { key: 'withdrawn', label: 'Withdrawn',     color: 'text-ink-subtle', activeColor: 'bg-ink-subtle text-white' },
];

export default function RecordsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<RecordRow[] | null>(null);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => { void load(); }, []);

  async function load() {
    const local = (await queuedAll())
      .filter(q => q.state !== 'synced')
      .map<RecordRow>(q => ({
        id: q.clientUuid,
        stickerCode: q.stickerCode,
        itemName: q.itemName,
        signerName: q.signerName ?? null,
        sealedAt: q.clientSealedAt,
        state: 'sealed',
        mediaCount: q.media.length,
        pendingSync: true,
      }));

    setPending(await pendingCount());

    try {
      const res = await fetch('/api/records');
      const server: RecordRow[] = res.ok ? (await res.json()).records : [];
      setRows([...local, ...server]);
    } catch {
      setRows(local);
    }
  }

  const tabCounts = useMemo(() => {
    if (!rows) return {} as Record<FilterTab, number>;
    return {
      all: rows.length,
      sealed: rows.filter(r => r.state === 'sealed' && !r.pendingSync).length,
      disputed: rows.filter(r => r.state === 'disputed').length,
      voided: rows.filter(r => r.state === 'voided').length,
      withdrawn: rows.filter(r => r.state === 'withdrawn').length,
    };
  }, [rows]);

  const filtered = useMemo(() => {
    if (!rows) return null;

    let result = rows;

    // filter by tab
    if (tab !== 'all') {
      result = result.filter(r => r.state === tab && !r.pendingSync);
    }

    // filter by search
    const needle = q.trim().toLowerCase();
    if (needle) {
      result = result.filter(r =>
        r.itemName.toLowerCase().includes(needle) ||
        r.signerName?.toLowerCase().includes(needle) ||
        r.stickerCode.toLowerCase().includes(needle),
      );
    }
    return result;
  }, [rows, q, tab]);

  const doSync = async () => {
    setSyncing(true);
    await drain();
    await load();
    setSyncing(false);
  };

  const warn = pendingWarning(pending);

  return (
    <div className="min-h-dvh bg-surface-sunken">
      {/* Header */}
      <header className="safe-top sticky top-12 md:top-16 z-10 border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-6">
          <div className="flex items-baseline gap-2">
            <h1 className="text-lg font-bold tracking-tight text-ink md:font-serif md:text-xl">Records</h1>
            {rows && (
              <span className="text-xs text-ink-muted">{rows.length}</span>
            )}
          </div>
          <Button
            size="sm"
            variant="primary"
            icon={<IconScan className="h-4 w-4" />}
            onClick={() => router.push('/app/scan')}
          >
            Scan
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 animate-fade-in">
        {/* Unsynced warning */}
        {warn && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-4 flex items-center justify-between gap-3 rounded-xl border p-3
              ${warn.level === 'urgent'
                ? 'border-voided-border bg-voided-surface text-voided'
                : 'border-pending-border bg-pending-surface text-pending'}`}
          >
            <span className="flex items-start gap-2 text-sm font-medium leading-snug">
              <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {warn.message}
            </span>
            <Button
              size="sm"
              variant="secondary"
              loading={syncing}
              onClick={doSync}
              icon={!syncing ? <IconSync className="h-4 w-4" /> : undefined}
            >
              Sync
            </Button>
          </div>
        )}

        {/* Filter tabs */}
        {rows && rows.length > 0 && (
          <div className="mb-3 flex gap-1.5 overflow-x-auto scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
            {TABS.map(t => {
              const active = tab === t.key;
              const count = tabCounts[t.key] ?? 0;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium
                    transition-all duration-150
                    ${active
                      ? `${t.activeColor}`
                      : `bg-surface border border-line ${t.color} hover:bg-surface-sunken`
                    }`}
                >
                  {t.label}
                  <span className={`ml-1 ${active ? 'opacity-80' : 'opacity-50'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Search */}
        {rows && rows.length > 0 && (
          <div className="relative mb-3">
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle">
              <IconSearch className="h-3.5 w-3.5" />
            </div>
            <input
              type="search"
              inputMode="search"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search items, signers, codes..."
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3
                         text-[13px] text-ink placeholder:text-ink-subtle
                         focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/10
                         transition-[border-color,box-shadow] duration-150"
            />
          </div>
        )}

        {/* Loading skeletons */}
        {filtered === null && (
          <div className="space-y-2">
            <RecordSkeleton /><RecordSkeleton /><RecordSkeleton />
          </div>
        )}

        {/* Empty state: no records at all */}
        {filtered?.length === 0 && rows?.length === 0 && (
          <EmptyState
            icon={<IconScan className="h-7 w-7" />}
            title="No records yet"
            body="Scan a sticker to authenticate the first item. Records you seal offline will appear here immediately."
            action={
              <Button
                variant="primary"
                size="lg"
                icon={<IconScan className="h-5 w-5" />}
                onClick={() => router.push('/app/scan')}
              >
                Scan a sticker
              </Button>
            }
          />
        )}

        {/* Empty state: search/filter returned nothing */}
        {filtered?.length === 0 && (rows?.length ?? 0) > 0 && (
          <EmptyState
            icon={<IconAlert className="h-7 w-7" />}
            title="Nothing matches"
            body={
              q
                ? `No record matches "${q}". Try the sticker code, or clear the search.`
                : `No ${TABS.find(t => t.key === tab)?.label.toLowerCase()} records found.`
            }
            action={
              <Button
                variant="secondary"
                onClick={() => { setQ(''); setTab('all'); }}
              >
                Clear filters
              </Button>
            }
          />
        )}

        {/* Desktop table (md+) */}
        {filtered && filtered.length > 0 && (
          <div className="hidden md:block">
            <Card className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line bg-surface-sunken/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Item
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Signer
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Sealed Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Code
                    </th>
                    <th className="w-12 px-4 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map(r => {
                    const st = r.pendingSync ? STATE_TONE.pending : STATE_TONE[r.state];
                    return (
                      <tr
                        key={r.id}
                        onClick={() => !r.pendingSync && router.push(`/app/records/${r.id}`)}
                        className={`transition-colors duration-150 ease-out
                          ${r.pendingSync
                            ? 'cursor-default opacity-70'
                            : 'cursor-pointer hover:bg-surface-sunken/60'
                          }`}
                      >
                        <td className="px-4 py-3.5">
                          <span className="text-sm font-semibold text-ink">{r.itemName}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-sm text-ink-muted">
                            {r.signerName ?? 'No signer'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <Pill tone={st.tone}>{st.label}</Pill>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-sm text-ink-muted">{fmtDate(r.sealedAt)}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs text-ink-subtle">
                            {fmtSerial(r.stickerCode)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {!r.pendingSync && (
                            <IconArrowRight className="inline-block h-4 w-4 text-ink-subtle" />
                          )}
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
        {filtered && filtered.length > 0 && (
          <ul className="space-y-1.5 md:hidden">
            {filtered.map((r, i) => {
              const st = r.pendingSync ? STATE_TONE.pending : STATE_TONE[r.state];
              return (
                <li key={r.id}>
                  <button
                    onClick={() => !r.pendingSync && router.push(`/app/records/${r.id}`)}
                    disabled={r.pendingSync}
                    className="flex w-full items-center gap-3 rounded-xl border border-line
                               bg-surface p-3 text-left shadow-xs
                               transition-colors duration-150 active:bg-surface-sunken
                               disabled:cursor-default disabled:opacity-70
                               animate-fade-in"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both', minHeight: 48, touchAction: 'manipulation' }}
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
                        <span className="shrink-0 font-mono tabular">{fmtSerial(r.stickerCode)}</span>
                      </p>
                    </div>
                    {!r.pendingSync && (
                      <IconArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                    )}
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

function fmtSerial(c: string) {
  return c.length === 11 ? `DAS-${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}` : c;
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
