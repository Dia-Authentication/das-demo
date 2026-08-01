import { verify, type VerifyState } from '@/lib/verify';
import {
  IconVerified, IconPending, IconUnknown, IconVoided,
  IconUnused, IconWithdrawn, IconUnderReview, IconArrowRight,
} from '@/components/icons';

export const dynamic = 'force-dynamic';

const PRESENT: Record<VerifyState, {
  token: string; label: string; Icon: typeof IconVerified;
}> = {
  AUTHENTICATED: { token: 'verified', label: 'Authenticated',     Icon: IconVerified },
  MEDIA_PENDING: { token: 'verified', label: 'Authenticated',     Icon: IconVerified },
  UNUSED:        { token: 'neutral',  label: 'Unused Sticker',    Icon: IconUnused },
  UNDER_REVIEW:  { token: 'pending',  label: 'Under Review',      Icon: IconUnderReview },
  VOIDED:        { token: 'voided',   label: 'Voided',            Icon: IconVoided },
  WITHDRAWN:     { token: 'neutral',  label: 'Details Withdrawn', Icon: IconWithdrawn },
  NOT_FOUND:     { token: 'unknown',  label: 'No Record Found',   Icon: IconUnknown },
  TYPO:          { token: 'neutral',  label: 'Check the Code',    Icon: IconUnknown },
  MALFORMED:     { token: 'neutral',  label: 'Not a DAS Code',    Icon: IconUnknown },
  RATE_LIMITED:  { token: 'neutral',  label: 'Slow Down',         Icon: IconPending },
};

const SKIN: Record<string, { bg: string; fg: string; ring: string }> = {
  verified: { bg: 'bg-verified-surface', fg: 'text-verified', ring: 'border-verified-border' },
  pending:  { bg: 'bg-pending-surface',  fg: 'text-pending',  ring: 'border-pending-border' },
  unknown:  { bg: 'bg-unknown-surface',  fg: 'text-unknown',  ring: 'border-unknown-border' },
  voided:   { bg: 'bg-voided-surface',   fg: 'text-voided',   ring: 'border-voided-border' },
  neutral:  { bg: 'bg-neutral-surface',  fg: 'text-neutral',  ring: 'border-neutral-border' },
};

export default async function VerifyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  const result = verify(code);
  const p = PRESENT[result.state];
  const skin = SKIN[p.token];
  const rec = result.record;
  const { Icon } = p;

  return (
    <div className="min-h-dvh bg-surface-sunken">
      {/* Header */}
      <header className="safe-top bg-[hsl(228_70%_12%)] border-b border-white/10">
        <div className="mx-auto flex max-w-lg items-center justify-between px-5 py-3">
          <a href="/" className="flex items-center gap-2.5">
            <img src="/logo-white.svg" alt="DAS" className="h-8" />
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/60">
              Verified
            </span>
          </a>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-lg">
        {/* Verdict */}
        <section
          className={`${skin.bg} mx-5 mt-6 rounded-2xl border ${skin.ring} shadow-soft animate-fade-in`}
          aria-labelledby="verdict"
          role="status"
          aria-live="polite"
        >
          <div className="px-6 py-10 text-center">
            <div
              className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center
                          rounded-full border-2 ${skin.ring} ${skin.fg} bg-surface/60`}
            >
              <Icon className="h-10 w-10" strokeWidth={1.75} />
            </div>

            <h1
              id="verdict"
              className={`text-[28px] font-bold leading-tight tracking-tight ${skin.fg}`}
            >
              {p.label}
            </h1>

            {result.message && (
              <p className={`mx-auto mt-3 max-w-xs text-[15px] leading-relaxed ${skin.fg} opacity-90`}>
                {result.message}
              </p>
            )}

            {result.code && (
              <p className="tabular mt-6 font-mono text-xs tracking-[0.15em] text-ink-muted">
                {fmtSerial(result.code)}
              </p>
            )}
          </div>
        </section>

        {/* Record details */}
        {rec && (
          <div className="px-5 py-6 space-y-5 animate-fade-in-up stagger-2">
            {/* Media */}
            {rec.media.length > 0 && (
              <section aria-label="Evidence captured at the signing" className="space-y-4">
                {rec.media.map((m, i) => (
                  <figure
                    key={i}
                    className="overflow-hidden rounded-2xl bg-surface shadow-md"
                  >
                    {m.kind === 'video' ? (
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        src={m.url}
                        className="w-full bg-ink"
                        style={{ aspectRatio: '16 / 9' }}
                        aria-label="Video recorded at the moment of signing"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.url}
                        alt="The item, photographed at the signing"
                        loading="lazy"
                        className="w-full"
                        style={{ aspectRatio: '16 / 10', objectFit: 'cover' }}
                      />
                    )}
                    <figcaption className="px-4 py-3 text-xs text-ink-muted">
                      {m.kind === 'video' ? 'Recorded at signing' : 'Photographed at signing'}
                      {' · '}
                      <time dateTime={m.capturedAt}>{fmtDate(m.capturedAt)}</time>
                    </figcaption>
                  </figure>
                ))}
              </section>
            )}

            {/* Media pending notice */}
            {result.state === 'MEDIA_PENDING' && (
              <div
                role="status"
                className="flex gap-3 rounded-2xl border border-pending-border
                           bg-pending-surface p-4 shadow-sm"
              >
                <IconPending className="mt-0.5 h-5 w-5 shrink-0 text-pending" />
                <p className="text-sm leading-relaxed text-pending">
                  Media was captured at the signing and is still uploading. It will
                  appear here shortly.
                </p>
              </div>
            )}

            {/* Details card */}
            <div className="rounded-2xl bg-surface shadow-soft">
              <dl className="divide-y divide-line px-5">
                <Row label="Item" value={rec.itemName} />
                {rec.signerName  && <Row label="Signed by"   value={rec.signerName} />}
                {rec.inscription && <Row label="Inscription" value={`"${rec.inscription}"`} />}
                {rec.eventName   && <Row label="Event"       value={rec.eventName} />}
                <Row label="Witnessed" value={fmtDate(rec.sealedAt)} tabular />
              </dl>
            </div>

            {/* Amendments */}
            {rec.amendments.length > 0 && (
              <section aria-labelledby="corrections">
                <h2
                  id="corrections"
                  className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Corrections
                </h2>
                <ul className="space-y-3">
                  {rec.amendments.map((a, i) => (
                    <li
                      key={i}
                      className="rounded-2xl bg-surface p-4 shadow-sm"
                    >
                      <p className="text-sm leading-relaxed text-ink">
                        <span className="font-semibold">{fieldLabel(a.field)}</span>
                        {' changed from '}
                        <span className="text-ink-muted line-through">{a.from}</span>
                        {' to '}
                        <span className="font-semibold">{a.to}</span>
                      </p>
                      <p className="mt-1.5 text-xs text-ink-muted">
                        {reasonLabel(a.reason)} · <time dateTime={a.at}>{fmtDate(a.at)}</time>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Void reason */}
            {rec.voidReason && (
              <div
                role="alert"
                className="flex gap-3 rounded-2xl border border-voided-border
                           bg-voided-surface p-4 shadow-sm"
              >
                <IconVoided className="mt-0.5 h-5 w-5 shrink-0 text-voided" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-voided">
                    Reason for voiding
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-voided">{rec.voidReason}</p>
                </div>
              </div>
            )}

            {/* Scan count */}
            <p className="tabular px-1 text-xs text-ink-subtle">
              Verified {rec.scanCount.toLocaleString()}{' '}
              {rec.scanCount === 1 ? 'time' : 'times'}
            </p>
          </div>
        )}

        {/* Manual entry + report (NOT_FOUND / TYPO / MALFORMED) */}
        {(result.state === 'NOT_FOUND' || result.state === 'TYPO' || result.state === 'MALFORMED') && (
          <div className="px-5 py-6 space-y-5">
            <ManualEntry />
            {result.state === 'NOT_FOUND' && (
              <section className="rounded-2xl bg-surface p-5 shadow-soft">
                <h2 className="text-[15px] font-semibold text-ink">
                  Believe this sticker should be registered?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  A genuine sticker always resolves. If you bought this item as
                  DAS-authenticated and the code does not resolve, get in touch and
                  we will look into it.
                </p>
                <a href="mailto:support@dasauth.com" className="btn btn-primary mt-4">
                  Report this
                  <IconArrowRight className="h-4 w-4" />
                </a>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-lg px-5 pb-12 pt-4">
        <p className="text-xs leading-relaxed text-ink-subtle text-center">
          DAS records what was witnessed at the moment of signing. Every record is
          permanent. Corrections are possible and are always shown publicly, with
          their reason and date. Nothing is ever changed silently.
        </p>
      </footer>
    </div>
  );
}

function Row({ label, value, tabular }: { label: string; value: string; tabular?: boolean }) {
  return (
    <div className="flex justify-between gap-6 py-4">
      <dt className="shrink-0 text-sm text-ink-muted">{label}</dt>
      <dd className={`text-right text-sm font-medium text-ink ${tabular ? 'tabular' : ''}`}>
        {value}
      </dd>
    </div>
  );
}

function ManualEntry() {
  return (
    <form action="/v" method="get" className="rounded-2xl bg-surface p-5 shadow-soft">
      <label htmlFor="code" className="block text-[15px] font-semibold text-ink">
        Enter the code from the sticker
      </label>
      <p id="code-help" className="mt-1 text-xs leading-relaxed text-ink-muted">
        The QR is not the only way in. Type the code printed beneath it.
      </p>
      <div className="mt-3 flex gap-2">
        <input
          id="code"
          name="code"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-describedby="code-help"
          placeholder="DAS-XXXX-XXXX-XXX"
          className="field tabular flex-1 font-mono uppercase tracking-wider
                     placeholder:normal-case placeholder:tracking-normal
                     placeholder:text-ink-subtle"
        />
        <button type="submit" className="btn btn-primary">Verify</button>
      </div>
    </form>
  );
}

function fmtSerial(code: string) {
  return `DAS-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`;
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}
function fieldLabel(f: string) {
  return ({ item_name: 'Item', signer_id: 'Signer', event_id: 'Event',
            inscription: 'Inscription', notes: 'Notes' } as Record<string, string>)[f] ?? f;
}
function reasonLabel(r: string) {
  return ({ typo: 'Typo', wrong_signer: 'Wrong signer', wrong_item: 'Wrong item',
            late_media: 'Media added later', clarification: 'Clarification',
            other: 'Other' } as Record<string, string>)[r] ?? r;
}
