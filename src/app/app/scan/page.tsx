'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconArrowRight, IconScan } from '@/components/icons';
import { Pill } from '@/components/ui';

const DEMO_STICKERS = [
  {
    code: 'RXAVZQGSA7P',
    label: 'Authenticated',
    item: 'Wilson Official NBA Basketball',
    pill: 'verified' as const,
  },
  {
    code: 'BKQM7NW3G4D',
    label: 'Media Pending',
    item: 'Rawlings Official MLB Baseball',
    pill: 'pending' as const,
  },
  {
    code: 'FHPJ2RT8Y6N',
    label: 'Unused',
    item: 'Unused sticker',
    pill: 'neutral' as const,
  },
  {
    code: 'WMCX9KE5V3H',
    label: 'Under Review',
    item: 'Spalding Legacy Basketball',
    pill: 'pending' as const,
  },
  {
    code: 'TDNP6ZA8Q2K',
    label: 'Voided',
    item: 'Nike Air Max 1 Sneaker',
    pill: 'voided' as const,
  },
  {
    code: 'GHSY4MV7C9R',
    label: 'Withdrawn',
    item: 'Details withdrawn',
    pill: 'neutral' as const,
  },
] as const;

function formatSerial(code: string) {
  return `DAS-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`;
}

function normalize(s: string) {
  return s.toUpperCase().replace(/^DAS[-\s]?/, '').replace(/[-\s]/g, '');
}

export default function ScanPage() {
  const router = useRouter();
  const [manual, setManual] = useState('');

  return (
    <div className="min-h-dvh bg-surface-sunken">
      <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[1fr_1fr] lg:gap-6 lg:px-6 lg:py-6">

        {/* Camera area -- compact on mobile */}
        <div
          className="relative flex h-[28dvh] flex-col items-center justify-center overflow-hidden
                     bg-ink lg:h-auto lg:min-h-[600px] lg:rounded-2xl"
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand/8 via-transparent to-brand/4" />
          <div className="relative flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-brand/20 lg:h-48 lg:w-48 lg:rounded-3xl">
            <span className="absolute -left-px -top-px h-4 w-4 rounded-tl-2xl border-l-2 border-t-2 border-brand/40 lg:h-5 lg:w-5" />
            <span className="absolute -right-px -top-px h-4 w-4 rounded-tr-2xl border-r-2 border-t-2 border-brand/40 lg:h-5 lg:w-5" />
            <span className="absolute -bottom-px -left-px h-4 w-4 rounded-bl-2xl border-b-2 border-l-2 border-brand/40 lg:h-5 lg:w-5" />
            <span className="absolute -bottom-px -right-px h-4 w-4 rounded-br-2xl border-b-2 border-r-2 border-brand/40 lg:h-5 lg:w-5" />
            <div className="text-center">
              <IconScan className="mx-auto h-8 w-8 text-brand/50 lg:h-10 lg:w-10" />
              <p className="mt-2 text-xs font-medium text-white/40 lg:text-sm">Demo mode</p>
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="px-4 py-4 lg:px-0 lg:py-0">

          {/* Manual entry -- prominent at top on mobile */}
          <div className="animate-fade-in rounded-2xl border border-line bg-surface p-4 shadow-xs">
            <label htmlFor="manual" className="block text-sm font-semibold tracking-tight text-ink">
              Enter sticker code
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="manual"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="DAS-XXXX-XXXX-XXX"
                inputMode="text"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                className="field tabular flex-1 font-mono text-sm uppercase
                           placeholder:normal-case placeholder:text-ink-subtle"
              />
              <button
                onClick={() =>
                  manual.trim() && router.push(`/app/record?code=${normalize(manual)}`)
                }
                disabled={!manual.trim()}
                className="btn btn-primary shrink-0 px-4"
              >
                Go
                <IconArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Demo stickers -- horizontal scroll on mobile */}
          <div className="mt-4 animate-fade-in">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-tight text-ink">Demo stickers</h2>
              <span className="text-[11px] text-ink-subtle">Tap to record</span>
            </div>

            <div className="mt-2.5 -mx-4 px-4 flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory
                            scrollbar-none lg:mx-0 lg:px-0 lg:grid lg:grid-cols-3 lg:gap-3 lg:overflow-visible lg:pb-0">
              {DEMO_STICKERS.map(({ code, label, item, pill }) => (
                <button
                  key={code}
                  onClick={() => router.push(`/app/record?code=${code}`)}
                  className="flex-none snap-start w-[140px] rounded-xl border border-line bg-surface
                             p-3 text-left shadow-xs
                             transition-[transform,box-shadow] duration-150
                             hover:shadow-soft active:scale-[0.97]
                             lg:w-auto lg:flex-auto"
                  style={{ touchAction: 'manipulation' }}
                >
                  <Pill tone={pill}>{label}</Pill>
                  <p className="mt-1.5 text-[13px] font-medium leading-snug tracking-tight text-ink line-clamp-1">{item}</p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-wide text-ink-muted">
                    {formatSerial(code)}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Quick verify links */}
          <div className="mt-4 animate-fade-in">
            <p className="text-[11px] font-medium text-ink-muted mb-2">Consumer verify links</p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_STICKERS.map(({ code, label }) => (
                <Link
                  key={code}
                  href={`/v/${code}`}
                  className="inline-flex items-center rounded-full border border-line bg-surface
                             px-3 py-1.5 text-[11px] font-semibold text-ink-muted shadow-xs
                             transition-all duration-150 hover:bg-brand hover:text-white
                             hover:border-brand hover:shadow-sm"
                  style={{ minHeight: 32 }}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
