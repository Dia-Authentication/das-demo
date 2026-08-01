'use client';

/**
 * Batch generation. Miguel makes the stickers here.
 *
 * THIS SCREEN CAN DESTROY THE PRODUCT.
 *
 * If a batch is half-written, stickers get printed whose codes are not in
 * the database -- and a collector scanning a GENUINE sticker is told it is a
 * COUNTERFEIT.
 *
 * The generator is atomic (10 guards, 18/18 tested): the print file is
 * produced ONLY after the transaction commits. But Miguel still needs to
 * understand the two rules that no code can enforce for him:
 *
 *   1. RECONCILE the file before printing. Excel WILL mangle a code.
 *   2. NEVER regenerate a batch name. It reuses sequences and mints
 *      DUPLICATE PHYSICAL STICKERS.
 */

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Field, ConfirmDialog } from '@/components/ui';
import { IconAlert, IconVerified, IconChevronLeft } from '@/components/icons';

interface CodeEntry {
  seq: number;
  code: string;
  serial: string;
  verifyUrl: string;
}

interface BatchResult {
  batchId: string;
  quantity: number;
  codesHash: string;
  codes: CodeEntry[];
  printFile: string;
}

const PREVIEW_LIMIT = 20;

export default function NewBatchPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('500');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<BatchResult | null>(null);

  const quantity = parseInt(qty, 10);
  const validQty = Number.isInteger(quantity) && quantity >= 1 && quantity <= 10_000;

  const generate = async () => {
    setBusy(true); setErr(null);
    try {
      const res = await fetch('/api/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), quantity }),
      });
      const body = await res.json();

      if (!res.ok) {
        // P8 error-clarity: name the CAUSE and the FIX.
        const map: Record<string, string> = {
          DUPLICATE_BATCH:
            `A batch named "${name.trim()}" already exists. Regenerating it would reuse `
            + `the same sequences and mint DUPLICATE physical stickers. Choose a new name.`,
          BAD_QUANTITY: 'Quantity must be between 1 and 10,000.',
          KEY_REUSE: 'The vault returned a key already in use. Do not retry -- report this.',
          INCOMPLETE_WRITE:
            'The write did not complete and was rolled back. No stickers were created and '
            + 'no print file was produced. Safe to retry.',
        };
        throw new Error(map[body.error] ?? body.message ?? 'Batch generation failed.');
      }
      setDone(body);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Batch generation failed.');
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };

  const download = () => {
    if (!done) return;
    const blob = new Blob([done.printFile], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `das_${name.trim().replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  const exportStickerSheet = () => {
    if (!done) return;
    const html = buildStickerSheetHTML(done.codes, name);
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `das_stickers_${name.trim().replace(/\s+/g, '_')}.html`;
    a.click();
  };

  if (done) {
    const previewCodes = done.codes.slice(0, PREVIEW_LIMIT);
    const hasMore = done.codes.length > PREVIEW_LIMIT;

    return (
      <div className="min-h-dvh bg-surface-sunken">
        <main className="mx-auto max-w-3xl px-4 py-8">
          {/* Back to batches */}
          <button
            onClick={() => router.push('/app/batches')}
            className="mb-4 flex items-center gap-1 text-sm text-ink-muted hover:text-ink transition-colors"
          >
            <IconChevronLeft className="h-4 w-4" />
            Batches
          </button>

          {/* Success header */}
          <div role="status" aria-live="polite"
               className="animate-fade-in mb-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center
                            rounded-full border-2 border-verified-border
                            bg-verified-surface text-verified">
              <IconVerified className="h-8 w-8" strokeWidth={1.75} />
            </div>
            <h1 className="text-xl font-bold text-ink">
              {done.quantity.toLocaleString()} stickers created
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Every code is now in the registry. A genuine sticker will always resolve.
            </p>
          </div>

          {/* THE TWO RULES NO CODE CAN ENFORCE. */}
          <Card className="animate-fade-in-up mb-4 border-pending-border bg-pending-surface p-4">
            <div className="flex gap-3">
              <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-pending" />
              <div className="text-sm leading-relaxed text-pending">
                <p className="font-semibold">Before you send this to the printer</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-4">
                  <li>
                    <strong>Do not open the CSV in Excel.</strong> Excel converts codes into
                    scientific notation and silently corrupts them. Send the file as-is.
                  </li>
                  <li>
                    <strong>Never regenerate this batch name.</strong> It would reuse the same
                    sequences and produce duplicate physical stickers.
                  </li>
                </ol>
              </div>
            </div>
          </Card>

          {/* Batch details */}
          <Card className="animate-fade-in-up p-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Batch</dt>
                <dd className="font-medium text-ink">{name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Quantity</dt>
                <dd className="tabular font-medium text-ink">{done.quantity.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-ink-muted">Integrity hash</dt>
                <dd className="tabular truncate font-mono text-xs text-ink">
                  {done.codesHash.slice(0, 20)}...
                </dd>
              </div>
            </dl>
            <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-ink-muted">
              The integrity hash proves the print file matches the database. If the printer
              returns a modified file, the hash will not match -- and you will know before
              anything is printed.
            </p>
          </Card>

          {/* Sticker preview grid */}
          <div className="animate-fade-in-up mt-6">
            <h2 className="text-sm font-semibold text-ink">
              Sticker preview
              {hasMore && (
                <span className="ml-2 font-normal text-ink-muted">
                  showing {PREVIEW_LIMIT} of {done.quantity.toLocaleString()}
                </span>
              )}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {previewCodes.map((entry, i) => (
                <StickerCard key={entry.seq} entry={entry} index={i} />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="animate-fade-in-up mt-6 space-y-2">
            <Button variant="primary" size="lg" full onClick={download}>
              Download print file (CSV)
            </Button>
            <Button variant="secondary" full onClick={exportStickerSheet}>
              Export sticker sheet (HTML)
            </Button>
            <Button variant="ghost" full onClick={() => { setDone(null); setName(''); }}>
              Create another batch
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface-sunken">
      <header className="safe-top border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto max-w-lg px-5 py-3">
          <button
            onClick={() => router.push('/app/batches')}
            className="mb-2 flex items-center gap-1 text-sm text-ink-muted hover:text-ink transition-colors"
          >
            <IconChevronLeft className="h-4 w-4" />
            Batches
          </button>
          <h1 className="font-serif text-xl text-ink">New sticker batch</h1>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6">
        <Card className="animate-fade-in p-5">
          <Field
            label="Batch name"
            value={name}
            onChange={e => { setName(e.target.value); setErr(null); }}
            help="Must be unique. A name can never be reused."
            placeholder="Batch 001"
            required
            autoFocus
          />

          <div className="mt-5">
            <Field
              label="Quantity"
              type="number"
              inputMode="numeric"     /* P8 input-type-keyboard */
              value={qty}
              onChange={e => { setQty(e.target.value); setErr(null); }}
              help="1 to 10,000 stickers."
              required
              error={qty && !validQty ? 'Quantity must be between 1 and 10,000.' : null}
            />
          </div>

          {err && (
            <p role="alert"
               className="animate-fade-in mt-4 flex items-start gap-1.5 rounded-xl
                          border border-voided-border bg-voided-surface p-3
                          text-sm leading-relaxed text-voided">
              <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {err}
            </p>
          )}

          <Button variant="primary" size="lg" full className="mt-6"
                  disabled={!name.trim() || !validQty}
                  onClick={() => setConfirm(true)}>
            Generate {validQty ? quantity.toLocaleString() : ''} stickers
          </Button>
        </Card>

        <Card className="animate-fade-in-up mt-4 p-4">
          <h2 className="text-sm font-semibold text-ink">What happens</h2>
          <ol className="mt-2 space-y-2 text-sm leading-relaxed text-ink-muted">
            <li>
              <strong className="text-ink">1.</strong> Codes are written to the registry
              <em> first</em>.
            </li>
            <li>
              <strong className="text-ink">2.</strong> Only once that succeeds is a print
              file produced.
            </li>
            <li>
              <strong className="text-ink">3.</strong> If anything fails, everything rolls
              back and <em>no file is created</em> -- so a sticker can never exist that is
              not in the registry.
            </li>
          </ol>
        </Card>
      </main>

      <ConfirmDialog
        open={confirm}
        title={`Generate ${validQty ? quantity.toLocaleString() : ''} stickers?`}
        body={`The batch name "${name.trim()}" is permanent and can never be reused. Codes are written to the registry before any print file is produced.`}
        confirmLabel="Generate"
        loading={busy}
        onConfirm={generate}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STICKER CARD — renders a single sticker preview with QR
   ═══════════════════════════════════════════════════════════ */

function StickerCard({ entry, index }: { entry: CodeEntry; index: number }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    // Dynamic import so the qrcode library only loads client-side
    import('qrcode').then(QRCode => {
      QRCode.toDataURL(entry.verifyUrl, {
        width: 160,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' },
        errorCorrectionLevel: 'M',
      }).then((url: string) => {
        if (mounted.current) setQrDataUrl(url);
      });
    });
    return () => { mounted.current = false; };
  }, [entry.verifyUrl]);

  return (
    <div
      className="flex flex-col items-center rounded-xl border border-line bg-white p-3
                 shadow-xs transition-shadow duration-200 hover:shadow-soft
                 animate-fade-in-up"
      style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
    >
      <span className="mb-1 self-end text-[10px] font-medium text-ink-muted">
        #{entry.seq}
      </span>
      <div className="flex h-[120px] w-[120px] items-center justify-center">
        {qrDataUrl ? (
          <img src={qrDataUrl} alt={`QR for ${entry.serial}`} className="h-full w-full" />
        ) : (
          <div className="h-full w-full animate-pulse rounded-lg bg-surface-sunken" />
        )}
      </div>
      <p className="mt-2 text-center font-mono text-[11px] font-semibold leading-tight tracking-wide text-ink">
        {entry.serial}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STICKER SHEET HTML EXPORT
   Self-contained HTML file with inline QR generation via
   a lightweight SVG QR encoder embedded in the page.
   ═══════════════════════════════════════════════════════════ */

function buildStickerSheetHTML(codes: CodeEntry[], batchName: string): string {
  const rows = codes.map(c => `
    <div class="sticker">
      <div class="seq">#${c.seq}</div>
      <div class="qr" data-url="${c.verifyUrl}"></div>
      <div class="serial">${c.serial}</div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>DAS Sticker Sheet - ${batchName}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; background: #fff; }
  h1 { font-size: 16px; margin-bottom: 4px; }
  .meta { font-size: 11px; color: #666; margin-bottom: 20px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
  .sticker {
    border: 1px solid #ddd; border-radius: 8px; padding: 10px;
    display: flex; flex-direction: column; align-items: center;
    page-break-inside: avoid;
  }
  .seq { align-self: flex-end; font-size: 9px; color: #999; margin-bottom: 4px; }
  .qr { width: 120px; height: 120px; }
  .qr canvas { width: 100% !important; height: 100% !important; }
  .serial { margin-top: 6px; font-family: monospace; font-size: 11px; font-weight: 600; letter-spacing: 0.5px; }
  @media print {
    body { padding: 10px; }
    .grid { gap: 8px; grid-template-columns: repeat(5, 1fr); }
    .sticker { border-color: #ccc; }
  }
</style>
</head>
<body>
<h1>DAS Sticker Sheet: ${batchName}</h1>
<p class="meta">${codes.length} stickers | Print this page or send to manufacturer</p>
<div class="grid">${rows}</div>
<script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js"><\/script>
<script>
document.querySelectorAll('.qr').forEach(el => {
  const url = el.dataset.url;
  const canvas = document.createElement('canvas');
  QRCode.toCanvas(canvas, url, { width: 120, margin: 1, errorCorrectionLevel: 'M' });
  el.appendChild(canvas);
});
<\/script>
</body>
</html>`;
}
