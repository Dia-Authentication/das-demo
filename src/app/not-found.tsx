import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-6 text-center">
      <div className="font-serif text-3xl font-bold text-brand">DAS</div>
      <h1 className="mt-6 text-xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
        If you are trying to verify a sticker, scan its QR code or type the code
        printed beneath it.
      </p>
      <Link href="/"
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl
                       bg-brand px-6 font-semibold text-white shadow-sm
                       transition-[background-color,box-shadow] duration-150
                       hover:bg-[hsl(228_70%_16%)] hover:shadow-md">
        Verify a sticker
      </Link>
    </div>
  );
}
