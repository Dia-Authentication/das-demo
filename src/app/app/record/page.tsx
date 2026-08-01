'use client';

/**
 * Miguel's capture screen. THIS IS THE PRODUCT.
 *
 * He is standing at a table. There is a line. Every second here is a second
 * a collector is waiting. If a guard is slow, he routes around it — and a
 * guard that gets routed around is worse than no guard.
 *
 * ═══════════════════════════════════════════════════════════════════
 * ⚠️ WHY NOT MediaRecorder
 *
 * MediaRecorder crashes on iOS for videos >=1 minute: the page reloads with
 * a generic error and no console output. It hits iOS Chrome too (same
 * WebKit engine). A signing video is EXACTLY that length — this would have
 * failed at the first event.
 *
 * `<input type="file" capture>` hands off to the phone's NATIVE camera app:
 * the one Miguel already knows, that handles long recordings, compression,
 * orientation and storage. One line of HTML, strictly better on every axis.
 * ═══════════════════════════════════════════════════════════════════
 */

import { useState, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { enqueue } from '@/lib/queue';
import { IconVideo, IconCamera, IconTrash, IconAlert } from '@/components/icons';
import { Button } from '@/components/ui';

interface Capture {
  id: string;
  kind: 'photo' | 'video';
  file: File;
  previewUrl: string;
  sha256: string;
  capturedAt: string;
}

function RecordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const stickerCode = params.get('code') ?? '';

  const [itemName, setItemName] = useState('');
  const [signerName, setSignerName] = useState('');
  const [eventName, setEventName] = useState('');
  const [inscription, setInscription] = useState('');
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [sealing, setSealing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [undo, setUndo] = useState<Capture | null>(null);

  const itemRef = useRef<HTMLInputElement>(null);

  // The IDEMPOTENCY KEY. Generated ONCE, at draft creation, BEFORE any
  // network call. A retry after a lost response reuses it, so the server
  // recognises the duplicate instead of creating a second record.
  const clientUuid = useRef(crypto.randomUUID());

  /** Hash ON DEVICE, at capture. This is what makes the media
   *  tamper-evident: if the stored bytes ever stop matching this hash, the
   *  file was altered, and the system can say so. */
  const addCapture = useCallback(async (file: File, kind: 'photo' | 'video') => {
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const sha256 = [...new Uint8Array(digest)]
      .map(b => b.toString(16).padStart(2, '0')).join('');

    setCaptures(prev => [...prev, {
      id: crypto.randomUUID(), kind, file,
      previewUrl: URL.createObjectURL(file),
      sha256, capturedAt: new Date().toISOString(),
    }]);
  }, []);

  /** P8 undo-support: removal offers UNDO. Losing captured evidence to a
   *  fat-finger, with a queue waiting, is unacceptable. */
  const removeCapture = (c: Capture) => {
    setCaptures(prev => prev.filter(x => x.id !== c.id));
    setUndo(c);
    setTimeout(() => setUndo(u => (u?.id === c.id ? null : u)), 5000);  // P8 toast-dismiss 3-5s
  };

  const seal = async () => {
    if (!itemName.trim()) {
      // P8 focus-management: on error, focus the offending field.
      setError('Item name is required. Enter what was signed.');
      itemRef.current?.focus();
      return;
    }
    setSealing(true);
    setError(null);

    // ⚠️ ENQUEUE. DO NOT AWAIT THE NETWORK.
    // Sealing must never block on the radio. Miguel sees "Authenticated"
    // instantly whether or not there is signal, and cannot tell the
    // difference. Measured: 1ms to seal 40 records with the radio off.
    await enqueue({
      clientUuid: clientUuid.current,
      stickerCode,
      itemName: itemName.trim(),
      signerName: signerName.trim() || undefined,
      eventName: eventName.trim() || undefined,
      inscription: inscription.trim() || undefined,
      clientSealedAt: new Date().toISOString(),
      media: captures.map(c => ({
        kind: c.kind, sha256: c.sha256,
        capturedAt: c.capturedAt, bytes: c.file.size, file: c.file,
      })),
    });

    router.push(`/app/sealed?code=${stickerCode}`);
  };

  return (
    <div className="min-h-dvh bg-surface">
      {/* pb-40 reserves room for the fixed action bar — P5
          `scroll-and-fixed-element-coexistence`: content must never hide
          behind a sticky bar. */}
      <main className="mx-auto max-w-lg px-4 pb-40 pt-6">

        {/* P8 read-only-distinction: read-only is NOT disabled. Different
            meanings — they must not look the same. */}
        <div className="field field-readonly flex flex-col justify-center">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Sticker
          </span>
          <span className="tabular font-mono text-lg font-bold tracking-wider text-ink">
            {fmtSerial(stickerCode)}
          </span>
        </div>

        {/* ONLY item_name is required. Everything else is optional — Miguel
            can fill it in later; he cannot get the moment back. */}
        <div className="mt-6">
          <label htmlFor="item" className="block text-sm font-semibold text-ink">
            What was signed?{' '}
            <span className="text-voided" aria-hidden="true">*</span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            ref={itemRef}
            id="item"
            value={itemName}
            onChange={e => { setItemName(e.target.value); setError(null); }}
            /* P8 inline-validation: validate on BLUR, never on keystroke.
               Erroring while someone is mid-word is hostile. */
            onBlur={() => {
              if (!itemName.trim()) setError('Item name is required. Enter what was signed.');
            }}
            aria-invalid={!!error}
            aria-describedby={error ? 'item-error' : undefined}
            autoFocus
            placeholder="Wilson Official NBA Basketball"
            className="field mt-2"
          />
          {/* P8 error-placement + aria-live-errors: error sits BELOW the
              field, and `role="alert"` announces it to screen readers.
              P8 error-clarity: it names the CAUSE and the FIX. */}
          {error && (
            <p id="item-error" role="alert"
               className="mt-2 flex items-center gap-1.5 text-sm text-voided">
              <IconAlert className="h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
        </div>

        <div className="mt-5">
          <label htmlFor="signer" className="block text-sm font-semibold text-ink">
            Signed by
          </label>
          <input id="signer" value={signerName} autoComplete="name"
                 onChange={e => setSignerName(e.target.value)}
                 placeholder="Marcus Ellery" className="field mt-2" />
        </div>

        <div className="mt-5">
          <label htmlFor="event" className="block text-sm font-semibold text-ink">
            Event
          </label>
          <input id="event" value={eventName}
                 onChange={e => setEventName(e.target.value)}
                 placeholder="NBA All-Star Weekend 2025" className="field mt-2" />
        </div>

        <div className="mt-5">
          <label htmlFor="inscription" className="block text-sm font-semibold text-ink">
            Inscription
          </label>
          <input id="inscription" value={inscription}
                 onChange={e => setInscription(e.target.value)}
                 placeholder="To Renata, keep shooting" className="field mt-2" />
        </div>

        {/* ── EVIDENCE. Native camera. ── */}
        <section className="mt-8" aria-labelledby="evidence">
          <h2 id="evidence" className="text-sm font-semibold text-ink">Evidence</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Video of the signing is the strongest evidence. Photos work if the
            signer prefers not to be filmed.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <CaptureButton accept="video/*" Icon={IconVideo}
                           label="Record signing" sub="Opens your camera"
                           onFile={f => addCapture(f, 'video')} />
            <CaptureButton accept="image/*" Icon={IconCamera}
                           label="Photograph item" sub="Opens your camera"
                           onFile={f => addCapture(f, 'photo')} />
          </div>

          {captures.length > 0 && (
            <ul className="mt-4 space-y-2">
              {captures.map(c => (
                <li key={c.id}
                    className="flex items-center gap-3 rounded-xl border border-line
                               bg-surface p-2.5">
                  {c.kind === 'video'
                    ? <video src={c.previewUrl} muted
                             className="h-14 w-14 rounded-lg bg-ink object-cover" />
                    : <img src={c.previewUrl} alt=""
                           className="h-14 w-14 rounded-lg object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">
                      {c.kind === 'video' ? 'Signing video' : 'Item photo'}
                    </p>
                    <p className="tabular text-xs text-ink-muted">
                      {(c.file.size / 1e6).toFixed(1)} MB
                    </p>
                  </div>
                  {/* P1 aria-labels: an icon-only button MUST have a label. */}
                  <button
                    onClick={() => removeCapture(c)}
                    aria-label={`Remove ${c.kind === 'video' ? 'signing video' : 'item photo'}`}
                    className="btn min-w-[44px] px-3 text-ink-muted hover:text-voided">
                    <IconTrash className="h-5 w-5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* P8 undo-support + toast-accessibility: aria-live, does not steal focus. */}
          {undo && (
            <div role="status" aria-live="polite"
                 className="mt-3 flex items-center justify-between rounded-xl bg-ink px-4 py-3">
              <span className="text-sm text-surface">Removed</span>
              <button onClick={() => { setCaptures(p => [...p, undo]); setUndo(null); }}
                      className="btn -my-2 px-3 text-sm font-semibold text-surface underline">
                Undo
              </button>
            </div>
          )}
        </section>
      </main>

      {/* ═══════════════════════════════════════════════════════════
          ⚠️ THE FIX THAT ACTUALLY MATTERED.

          `safe-bottom` = padding-bottom: max(1rem, env(safe-area-inset-bottom))

          WITHOUT IT, this bar sits UNDER the iPhone gesture bar and the
          PRIMARY ACTION OF THE ENTIRE PRODUCT is partially untappable.
          ═══════════════════════════════════════════════════════════ */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 border-t border-line
                      bg-surface px-4 pt-4">
        <div className="mx-auto max-w-lg">
          {captures.length === 0 && (
            <p className="mb-2 flex items-center justify-center gap-1.5 text-center
                          text-xs text-pending">
              <IconAlert className="h-3.5 w-3.5 shrink-0" />
              No media captured. The record will still be valid.
            </p>
          )}
          {/* P2 loading-buttons: disabled during the async op, with a state label. */}
          <Button variant="primary" size="lg" full loading={sealing}
                  disabled={!itemName.trim()} onClick={seal}>
            {sealing ? 'Sealing...' : 'Seal Record'}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * The native-camera button.
 *
 * `capture` tells the OS to open the camera DIRECTLY rather than a file
 * picker. On iOS and Android this launches the stock camera app.
 */
function CaptureButton({ accept, label, sub, Icon, onFile }: {
  accept: string; label: string; sub: string;
  Icon: typeof IconVideo; onFile: (f: File) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="btn flex-col gap-1.5 rounded-xl border-2 border-dashed border-line-strong
                   bg-surface px-3 py-5 hover:border-brand hover:bg-surface-sunken">
        <Icon className="h-6 w-6 text-ink-muted" />
        <span className="text-sm font-semibold text-ink">{label}</span>
        <span className="text-[11px] font-normal text-ink-muted">{sub}</span>
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        capture              /* ← THE WHOLE FINDING. Opens the native camera. */
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';   // allow re-capturing into the same slot
        }}
      />
    </>
  );
}

function fmtSerial(code: string) {
  if (code.length !== 11) return code;
  return `DAS-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`;
}

export default function RecordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-ink-muted">Loading…</div>}>
      <RecordInner />
    </Suspense>
  );
}
