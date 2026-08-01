'use client';

import { usePathname, useRouter } from 'next/navigation';
import { IconDashboard, IconScan, IconVerified, IconBatch, IconSettings } from './icons';

const TABS = [
  { href: '/app',        label: 'Dashboard', Icon: IconDashboard },
  { href: '/app/scan',   label: 'Scan',      Icon: IconScan },
  { href: '/app/records', label: 'Records',  Icon: IconVerified },
  { href: '/app/batches', label: 'Batches',  Icon: IconBatch },
  { href: '/app/settings', label: 'Settings', Icon: IconSettings },
];

function isActive(path: string, href: string) {
  if (href === '/app') return path === '/app';
  return path.startsWith(href);
}

function currentLabel(path: string) {
  const tab = TABS.find((t) => isActive(path, t.href));
  return tab?.label ?? '';
}

function DesktopNav({ path, router }: { path: string; router: ReturnType<typeof useRouter> }) {
  return (
    <header
      className="hidden md:flex fixed inset-x-0 top-0 z-30 h-16 items-center
                 border-b border-white/10 bg-[hsl(228_70%_12%)]"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center px-6">
        <div className="flex items-center gap-3 mr-10">
          <img src="/logo-white.svg" alt="DAS" className="h-8" />
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/70 select-none">
            Operator
          </span>
        </div>

        <nav aria-label="Main" className="flex h-16 items-center gap-1">
          {TABS.map(({ href, label, Icon }) => {
            const active = isActive(path, href);
            return (
              <button
                key={href}
                onClick={() => router.push(href)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-16 items-center gap-2 px-4 text-sm font-medium
                  transition-colors duration-150
                  ${active
                    ? 'text-white'
                    : 'text-white/50 hover:text-white/80'}
                `}
                style={{ touchAction: 'manipulation', minWidth: 44, minHeight: 44 }}
              >
                <Icon className="h-4 w-4" strokeWidth={active ? 2.25 : 1.75} />
                {label}
                {active && (
                  <span
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[hsl(228_57%_64%)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          <span className="text-sm text-white/60">Miguel</span>
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full
                       bg-white/10 text-xs font-semibold text-white select-none"
            aria-hidden="true"
          >
            M
          </div>
        </div>
      </div>
    </header>
  );
}

function MobileTopBar({ path }: { path: string }) {
  return (
    <header
      className="md:hidden fixed inset-x-0 top-0 z-30 flex h-12 items-center
                 border-b border-white/10 bg-[hsl(228_70%_12%)] px-4"
    >
      <img src="/logo-white.svg" alt="DAS" className="h-6" />
      <span className="mx-2 text-white/20 select-none">/</span>
      <span className="text-sm font-medium text-white/60">{currentLabel(path)}</span>
    </header>
  );
}

function MobileBottomNav({ path, router }: { path: string; router: ReturnType<typeof useRouter> }) {
  return (
    <nav
      aria-label="Main"
      className="md:hidden safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line
                 bg-surface/95 backdrop-blur"
    >
      <ul className="mx-auto flex max-w-lg">
        {TABS.map(({ href, label, Icon }) => {
          const active = isActive(path, href);
          return (
            <li key={href} className="flex-1">
              <button
                onClick={() => router.push(href)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full flex-col items-center gap-1 py-2.5 transition-colors
                  ${active ? 'text-brand' : 'text-ink-subtle hover:text-ink-muted'}`}
                style={{ minHeight: 56, touchAction: 'manipulation' }}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                <span className={`text-[11px] ${active ? 'font-semibold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function OperatorNav() {
  const path = usePathname();
  const router = useRouter();

  return (
    <>
      <DesktopNav path={path} router={router} />
      <MobileTopBar path={path} />
      <MobileBottomNav path={path} router={router} />
    </>
  );
}

export function BottomNav() {
  return <OperatorNav />;
}
