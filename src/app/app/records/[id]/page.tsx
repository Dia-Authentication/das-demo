'use client';

/**
 * Record detail -- and the AMEND and VOID flows.
 *
 * ═══════════════════════════════════════════════════════════════════
 * THE HONESTY MECHANISM LIVES HERE.
 *
 * With ONE operator, Miguel seals, amends AND voids. He can rewrite his own
 * history by being the only authorized party. Append-only DISCLOSES
 * tampering; it does not PREVENT it.
 *
 * The ONLY thing that makes this ledger mean anything is that EVERY
 * correction is published -- with a reason and a date -- on the page the
 * collector reads.
 *
 * So the amend UI must say so, in plain words, BEFORE he commits. Not in a
 * footnote. Not in the terms. Right there on the button.
 * ═══════════════════════════════════════════════════════════════════
 */

import { useEffect, useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Field, ConfirmDialog, Pill, Skeleton, Sheet, useToast } from '@/components/ui';
import { IconAlert, IconVoided, IconArrowRight, IconChevronLeft } from '@/components/icons';

interface Detail {
  id: string;
  stickerCode: string;
  itemName: string;
  signerName: string | null;
  eventName: string | null;
  inscription: string | null;
  sealedAt: string;
  state: 'sealed' | 'disputed' | 'voided' | 'withdrawn';
  clockSkewFlagged: boolean;
  media: Array<{ kind: 'photo' | 'video'; url: string; state: string }>;
  amendments: Array<{ field: string; from: string; to: string; reason: string; at: string }>;
}

const AMEND_REASONS = [
  { value: 'typo',          label: 'Typo' },
  { value: 'wrong_signer',  label: 'Wrong signer' },
  { value: 'wrong_item',    label: 'Wrong item' },
  { value: 'clarification', label: 'Clarification' },
  { value: 'other',         label: 'Other' },
] as const;

const VOID_REASONS = [
  { value: 'signer_disputes',    label: 'The signer disputes this' },
  { value: 'item_misidentified', label: 'Item was misidentified' },
  { value: 'duplicate_record',   label: 'Duplicate record' },
  { value: 'fraud_confirmed',    label: 'Fraud confirmed' },
  { value: 'other',              label: 'Other' },
] as const;

export default function RecordDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [rec, setRec] = useState<Detail | null>(null);
  const [mode, setMode] = useState<'view' | 'amend' | 'void'>('view');
  const [fetchError, setFetchError] = useState(false);

  const fetchRecord = useCallback(() => {
    setFetchError(false);
    fetch(`/api/records/${id}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => setRec(d.record))
      .catch(() => setFetchError(true));
  }, [id]);

  useEffect(() => { fetchRecord(); }, [fetchRecord]);

  if (fetchError) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center animate-fade-in">
        <IconAlert className="mb-4 h-10 w-10 text-ink-subtle" />
        <h2 className="text-lg font-bold text-ink">Could not load record</h2>
        <p className="mt-2 max-w-xs text-sm text-ink-muted">
          Check your connection and try again. If this keeps happening, the record may have been removed.
        </p>
        <div className="mt-6 flex gap-2">
          <Button variant="secondary" onClick={() => router.push('/app/records')}>
            Back to records
          </Button>
          <Button variant="primary" onClick={fetchRecord}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!rec) {
    return (
      <div className="mx-auto max-w-lg space-y-3 p-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface-sunken pb-8">
      <header className="safe-top sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 pb-3">
          <Button size="sm" variant="ghost" onClick={() => router.push('/app/records')}
                  aria-label="Back to records">
            <IconChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="flex-1 truncate text-lg font-bold text-ink">{rec.itemName}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={rec.state === 'sealed' ? 'verified' : rec.state === 'voided' ? 'voided' : 'pending'}>
            {rec.state}
          </Pill>
          <span className="tabular font-mono text-xs text-ink-muted">
            {fmtSerial(rec.stickerCode)}
          </span>
        </div>

        {rec.clockSkewFlagged && (
          <Card className="flex gap-3 border-pending-border bg-pending-surface p-4">
            <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-pending" />
            <p className="text-sm leading-relaxed text-pending">
              This device&apos;s clock was more than 48 hours out when the record was
              sealed. The <strong>server</strong> timestamp is authoritative and is what
              collectors see.
            </p>
          </Card>
        )}

        {rec.media.length > 0 && (
          <Card className="overflow-hidden">
            {rec.media.map((m, i) => (
              <figure key={i}>
                {m.kind === 'video'
                  ? <video controls playsInline src={m.url} className="w-full bg-ink"
                           style={{ aspectRatio: '16/9' }} />
                  : <img src={m.url} alt="Item photographed at the signing"
                         className="w-full" style={{ aspectRatio: '16/10', objectFit: 'cover' }} />}
                {m.state !== 'stored' && (
                  <figcaption className="bg-pending-surface px-4 py-2 text-xs text-pending">
                    Still uploading
                  </figcaption>
                )}
              </figure>
            ))}
          </Card>
        )}

        <Card className="divide-y divide-line">
          <Row label="Item" value={rec.itemName} />
          <Row label="Signed by" value={rec.signerName ?? '--'} />
          <Row label="Event" value={rec.eventName ?? '--'} />
          <Row label="Inscription" value={rec.inscription ?? '--'} />
          <Row label="Sealed" value={fmtDate(rec.sealedAt)} tabular />
        </Card>

        {rec.amendments.length > 0 && (
          <section>
            <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Corrections (public)
            </h2>
            <ul className="space-y-2">
              {rec.amendments.map((a, i) => (
                <Card as="li" key={i} className="p-4">
                  <p className="text-sm leading-relaxed text-ink">
                    <span className="font-semibold">{fieldLabel(a.field)}</span>
                    {' changed from '}
                    <span className="text-ink-muted line-through">{a.from}</span>
                    {' to '}
                    <span className="font-semibold">{a.to}</span>
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    {a.reason} · {fmtDate(a.at)}
                  </p>
                </Card>
              ))}
            </ul>
          </section>
        )}

        {rec.state === 'sealed' && (
          <div className="space-y-2 pt-2">
            <Button variant="secondary" full onClick={() => setMode('amend')}>
              Correct a detail
            </Button>
            <Button variant="danger" full onClick={() => setMode('void')}
                    icon={<IconVoided className="h-4 w-4" />}>
              Void this record
            </Button>
          </div>
        )}

        <a href={`/v/${rec.stickerCode}`} target="_blank" rel="noopener"
           className="flex items-center justify-center gap-1.5 py-2 text-sm
                      font-medium text-ink-muted underline">
          View the public page
          <IconArrowRight className="h-4 w-4" />
        </a>
      </main>

      {mode === 'amend' && (
        <AmendSheet rec={rec} onClose={() => setMode('view')}
                    onDone={(updated) => { setMode('view'); setRec(updated); }} />
      )}
      {mode === 'void' && (
        <VoidSheet rec={rec} onClose={() => setMode('view')}
                   onDone={() => router.push('/app/records')} />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   AMEND
   ═══════════════════════════════════════════════════════════ */
function AmendSheet({ rec, onClose, onDone }: {
  rec: Detail; onClose: () => void; onDone: (updated: Detail) => void;
}) {
  const { toast } = useToast();
  const [field, setField] = useState<'item_name' | 'signer_id' | 'inscription'>('item_name');
  const [value, setValue] = useState(rec.itemName);
  const [reason, setReason] = useState<string>('typo');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const needsNote = reason === 'other';
  const noteTooShort = needsNote && note.trim().length < 20;

  const submit = async () => {
    if (!value.trim()) { setErr('Enter the corrected value.'); return; }
    if (noteTooShort) {
      setErr('Explain the correction in at least 20 characters. Collectors will read this.');
      return;
    }
    setBusy(true); setErr(null);
    try {
      const res = await fetch('/api/amend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordId: rec.id, field, newValue: value.trim(), reason, note: note.trim() || undefined }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json().catch(() => null);
      const updated = data?.record ?? rec;
      toast('Correction published');
      onDone(updated);
    } catch {
      setErr('Could not save the correction. Check your connection and try again.');
    } finally { setBusy(false); }
  };

  return (
    <Sheet title="Correct a detail" onClose={onClose}>
      <Card className="mb-5 flex gap-3 border-pending-border bg-pending-surface p-4">
        <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-pending" />
        <p className="text-sm leading-relaxed text-pending">
          <strong>This correction will be public.</strong> The original value, the new
          value, your reason and today&apos;s date will all appear on the collector&apos;s
          page. The original record is never overwritten.
        </p>
      </Card>

      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-semibold text-ink">What is wrong?</legend>
        <div className="grid grid-cols-3 gap-2">
          {([
            ['item_name', 'Item', rec.itemName],
            ['signer_id', 'Signer', rec.signerName ?? ''],
            ['inscription', 'Inscription', rec.inscription ?? ''],
          ] as const).map(([f, label, current]) => (
            <button key={f}
              onClick={() => { setField(f); setValue(current); }}
              aria-pressed={field === f}
              className={`rounded-xl border px-3 py-3 text-sm font-medium transition-colors
                ${field === f
                  ? 'border-brand bg-brand/5 text-brand'
                  : 'border-line-strong bg-surface text-ink-muted hover:bg-surface-sunken'}`}
              style={{ minHeight: 44, touchAction: 'manipulation' }}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <Field label="Corrected value" value={value} required
             onChange={e => { setValue(e.target.value); setErr(null); }} />

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold text-ink">Reason</legend>
        <div className="flex flex-wrap gap-2">
          {AMEND_REASONS.map(r => (
            <button key={r.value} onClick={() => setReason(r.value)}
              aria-pressed={reason === r.value}
              className={`rounded-full border px-3.5 text-sm font-medium transition-colors
                ${reason === r.value
                  ? 'border-brand bg-brand/5 text-brand'
                  : 'border-line-strong bg-surface text-ink-muted'}`}
              style={{ minHeight: 44, touchAction: 'manipulation' }}>
              {r.label}
            </button>
          ))}
        </div>
      </fieldset>

      {needsNote && (
        <div className="mt-4">
          <Field label="Explain the correction" value={note} required
                 help="At least 20 characters. Collectors will read this."
                 onChange={e => { setNote(e.target.value); setErr(null); }} />
        </div>
      )}

      {err && (
        <p role="alert" className="mt-4 flex items-start gap-1.5 text-sm text-voided">
          <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />{err}
        </p>
      )}

      <Button variant="primary" size="lg" full loading={busy} onClick={submit} className="mt-6">
        Publish correction
      </Button>
    </Sheet>
  );
}

/* ═══════════════════════════════════════════════════════════
   VOID
   ═══════════════════════════════════════════════════════════ */
function VoidSheet({ rec, onClose, onDone }: {
  rec: Detail; onClose: () => void; onDone: () => void;
}) {
  const [reason, setReason] = useState<string>('signer_disputes');
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true); setErr(null);
    try {
      const res = await fetch('/api/void', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordId: rec.id, reason, note: note.trim() || undefined }),
      });
      if (!res.ok) throw new Error();
      onDone();
    } catch {
      setErr('Could not void the record. Check your connection and try again.');
      setBusy(false);
      setConfirm(false);
    }
  };

  return (
    <>
      <Sheet title="Void this record" onClose={onClose}>
        <Card className="mb-5 flex gap-3 border-voided-border bg-voided-surface p-4">
          <IconVoided className="mt-0.5 h-5 w-5 shrink-0 text-voided" />
          <p className="text-sm leading-relaxed text-voided">
            <strong>This is permanent.</strong> The record stays visible, marked as
            voided, with your reason shown publicly. The sticker code is retired
            and can never be reused.
          </p>
        </Card>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Why?</legend>
          <div className="space-y-2">
            {VOID_REASONS.map(r => (
              <button key={r.value} onClick={() => setReason(r.value)}
                aria-pressed={reason === r.value}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3
                            text-left text-sm font-medium transition-colors
                  ${reason === r.value
                    ? 'border-brand bg-brand/5 text-brand'
                    : 'border-line-strong bg-surface text-ink hover:bg-surface-sunken'}`}
                style={{ minHeight: 48, touchAction: 'manipulation' }}>
                <span className={`h-4 w-4 shrink-0 rounded-full border-2
                  ${reason === r.value ? 'border-brand bg-brand' : 'border-line-strong'}`}
                  aria-hidden="true" />
                {r.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <Field label="Note (shown publicly)" value={note}
                 help="Optional. Collectors will read this."
                 onChange={e => setNote(e.target.value)} />
        </div>

        {err && (
          <p role="alert" className="mt-4 flex items-start gap-1.5 text-sm text-voided">
            <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />{err}
          </p>
        )}

        <Button variant="danger" size="lg" full onClick={() => setConfirm(true)} className="mt-6">
          Void record
        </Button>
      </Sheet>

      <ConfirmDialog
        open={confirm}
        danger
        title="Void this record?"
        body={`"${rec.itemName}" will be marked voided, publicly, with your reason. The sticker code is retired forever. This cannot be undone.`}
        confirmLabel="Yes, void it"
        loading={busy}
        onConfirm={submit}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}

function Row({ label, value, tabular }: { label: string; value: string; tabular?: boolean }) {
  return (
    <div className="flex justify-between gap-6 px-4 py-3.5">
      <dt className="shrink-0 text-sm text-ink-muted">{label}</dt>
      <dd className={`text-right text-sm font-medium text-ink ${tabular ? 'tabular' : ''}`}>{value}</dd>
    </div>
  );
}
function fmtSerial(c: string) {
  return c.length === 11 ? `DAS-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8)}` : c;
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}
function fieldLabel(f: string) {
  return ({ item_name: 'Item', signer_id: 'Signer', inscription: 'Inscription' } as Record<string,string>)[f] ?? f;
}
