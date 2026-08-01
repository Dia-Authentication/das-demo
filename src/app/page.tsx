import { IconVerified, IconScan, IconVideo } from '@/components/icons';

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Top utility bar */}
      <div className="bg-[hsl(228_70%_10%)] text-white/60 text-[11px] tracking-wide">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-4 px-5 py-1.5">
          <a href="/login" className="hover:text-white transition-colors">Operator Login</a>
        </div>
      </div>

      {/* Navigation */}
      <header className="border-b border-line bg-surface sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <img src="/logo-dark.svg" alt="DAS" className="h-10 sm:h-12" />
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-ink-muted">
            <a href="#how-it-works" className="hover:text-ink transition-colors">How It Works</a>
            <a href="#about" className="hover:text-ink transition-colors">About</a>
            <a href="#verify" className="rounded-full bg-[hsl(228_57%_64%)] px-5 py-2 text-white font-semibold shadow-sm hover:bg-[hsl(228_57%_58%)] transition-colors">
              Verify Now
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-[hsl(228_70%_12%)] text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(228_70%_15%)] via-[hsl(228_70%_10%)] to-[hsl(228_70%_8%)]" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:py-24 text-center">
          <img src="/logo-white.svg" alt="" className="mx-auto mb-6 h-12 sm:h-16 opacity-80" aria-hidden="true" />
          <h1 className="mx-auto max-w-2xl font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl animate-fade-in">
            Authenticity You Can Trust
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg animate-fade-in stagger-1">
            DAS provides secure digital authentication for memorabilia, collectibles, and signed goods. Every item gets a permanent, verifiable record.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center animate-fade-in stagger-2">
            <a href="#verify" className="rounded-full bg-[hsl(228_57%_64%)] px-8 py-3.5 text-base font-semibold text-white shadow-md hover:bg-[hsl(228_57%_58%)] transition-colors">
              Verify a Sticker
            </a>
            <a href="#how-it-works" className="rounded-full border border-white/20 px-8 py-3.5 text-base font-semibold text-white hover:bg-white/5 transition-colors">
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-surface-sunken py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: <IconVerified className="h-7 w-7" strokeWidth={1.5} />,
                title: 'Verified Records',
                body: 'Every authenticated item gets a permanent digital record, locked at the moment of signing.',
              },
              {
                icon: <IconScan className="h-7 w-7" strokeWidth={1.5} />,
                title: 'QR Sticker System',
                body: 'Unique stickers with QR codes link directly to the authentication record. Scan to verify instantly.',
              },
              {
                icon: <IconVideo className="h-7 w-7" strokeWidth={1.5} />,
                title: 'Media Evidence',
                body: 'Photos and video captured at the moment of signing are attached to every record.',
              },
            ].map((f) => (
              <div key={f.title} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(228_57%_64%/0.12)] text-[hsl(228_57%_64%)]">
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold tracking-tight text-ink">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            How It Works
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-sm leading-relaxed text-ink-muted sm:text-base">
            A simple three-step process that creates a permanent, verifiable record of authenticity.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              { step: '1', title: 'Authenticate', body: 'The operator witnesses the signing, captures media, and seals the record on site.' },
              { step: '2', title: 'Apply Sticker', body: 'A unique QR sticker is placed on the item, permanently linking it to its digital record.' },
              { step: '3', title: 'Verify Anytime', body: 'Anyone can scan the QR code or enter the serial number to check the record instantly.' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">
                  {s.step}
                </div>
                <h3 className="text-lg font-bold tracking-tight text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verify section */}
      <section id="verify" className="bg-surface-sunken py-14 sm:py-20">
        <div className="mx-auto max-w-md px-5">
          <div className="text-center animate-fade-in">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10">
              <IconVerified className="h-7 w-7 text-brand" strokeWidth={1.75} />
            </div>

            <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Verify Authenticity
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
              Scan the QR code on any DAS sticker or enter the serial number to check its record.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-soft animate-fade-in-up stagger-1">
            <form action="/v" method="get">
              <label htmlFor="code" className="block text-sm font-semibold text-ink">
                Sticker serial number
              </label>
              <p className="mt-1 text-xs text-ink-muted">
                Printed beneath the QR on every sticker
              </p>
              <input
                id="code"
                name="code"
                placeholder="DAS-XXXX-XXXX-XXX"
                aria-label="Sticker serial code"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                className="mt-3 w-full rounded-xl border border-line-strong bg-surface px-4 py-3
                           font-mono text-base uppercase tracking-wider text-ink
                           placeholder:normal-case placeholder:tracking-normal
                           placeholder:text-ink-subtle
                           transition-[border-color,box-shadow] duration-150
                           focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10"
                style={{ minHeight: 48, fontSize: 16 }}
              />
              <button
                type="submit"
                className="mt-4 w-full rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white
                           shadow-sm transition-[background-color,box-shadow,transform] duration-150
                           hover:bg-[hsl(228_70%_16%)] hover:shadow-md active:scale-[0.98]"
                style={{ minHeight: 48 }}
              >
                Verify
              </button>
            </form>

            <div className="mt-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-line" />
              <span className="text-xs text-ink-subtle">or scan QR code</span>
              <div className="h-px flex-1 bg-line" />
            </div>

            <p className="mt-3 text-center text-sm text-ink-muted">
              Point your phone camera at the QR code on the sticker.
              It will open this page automatically.
            </p>
          </div>
        </div>
      </section>

      {/* About section */}
      <section id="about" className="bg-[hsl(228_70%_12%)] text-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 text-center">
          <img src="/logo-white.svg" alt="" className="mx-auto mb-6 h-10 opacity-60" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
            Trusted. Certified. Authentic.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
            DAS Authentication Services provides digital verification for the sports memorabilia and collectibles industry. Every record is permanent. Corrections are shown publicly with their reason and date. Nothing is changed silently.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[hsl(228_70%_8%)] text-white/40">
        <div className="mx-auto max-w-6xl px-5 py-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <img src="/logo-white.svg" alt="DAS" className="h-8 opacity-50" />
            <p className="text-xs text-center sm:text-right">
              &copy; {new Date().getFullYear()} DAS Authentication Services. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
