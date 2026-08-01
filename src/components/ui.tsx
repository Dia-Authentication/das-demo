'use client';

import { forwardRef, createContext, useContext, useState, useCallback, useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { IconAlert, IconArrowRight, IconClose } from './icons';

/* ═══════════════════════════════════════════════════════════
   BUTTON
   ═══════════════════════════════════════════════════════════ */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  primary:   'bg-brand text-white hover:bg-[hsl(228_70%_16%)] shadow-sm hover:shadow-md',
  secondary: 'bg-surface text-ink border border-line hover:bg-surface-sunken shadow-xs',
  ghost:     'bg-transparent text-ink-muted hover:bg-surface-sunken hover:text-ink',
  danger:    'bg-voided text-white hover:bg-voided/90 shadow-sm',
};

const SIZE: Record<Size, string> = {
  sm: 'min-h-[44px] px-3 text-sm',
  md: 'min-h-[48px] px-5 text-[15px]',
  lg: 'min-h-[56px] px-6 text-base',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  full?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'secondary', size = 'md', loading, full, icon, children, className = '', disabled, ...rest }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`
        inline-flex items-center justify-center gap-2 rounded-xl font-semibold
        transition-[transform,background-color,box-shadow] duration-150
        [transition-timing-function:var(--ease-out)]
        active:not-disabled:scale-[0.97]
        disabled:cursor-not-allowed disabled:opacity-40
        ${VARIANT[variant]} ${SIZE[size]} ${full ? 'w-full' : ''} ${className}
      `}
      style={{ touchAction: 'manipulation' }}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  ),
);
Button.displayName = 'Button';

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════
   FIELD
   ═══════════════════════════════════════════════════════════ */

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  help?: string;
  error?: string | null;
  required?: boolean;
  mono?: boolean;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, help, error, required, mono, id, className = '', ...rest }, ref) => {
    const fid = id ?? rest.name ?? label.toLowerCase().replace(/\s+/g, '-');
    const helpId = help ? `${fid}-help` : undefined;
    const errId = error ? `${fid}-error` : undefined;

    return (
      <div className="w-full">
        <label htmlFor={fid} className="block text-sm font-semibold text-ink">
          {label}
          {required && (
            <>
              <span className="ml-0.5 text-voided" aria-hidden="true">*</span>
              <span className="sr-only">(required)</span>
            </>
          )}
        </label>

        {help && <p id={helpId} className="mt-1 text-xs leading-relaxed text-ink-muted">{help}</p>}

        <input
          ref={ref}
          id={fid}
          aria-invalid={!!error}
          aria-describedby={[helpId, errId].filter(Boolean).join(' ') || undefined}
          aria-required={required}
          className={`
            mt-2 w-full rounded-xl border bg-surface px-3.5 py-3
            text-base text-ink transition-[border-color,box-shadow] duration-150
            placeholder:text-ink-subtle
            focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10
            aria-[invalid=true]:border-voided aria-[invalid=true]:ring-4
            aria-[invalid=true]:ring-voided/10
            ${error ? 'border-voided' : 'border-line-strong'}
            ${mono ? 'font-mono uppercase tracking-wider tabular' : ''}
            ${className}
          `}
          style={{ minHeight: 48, fontSize: 16 }}
          {...rest}
        />

        {error && (
          <p id={errId} role="alert"
             className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-voided">
            <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
      </div>
    );
  },
);
Field.displayName = 'Field';

/* ═══════════════════════════════════════════════════════════
   CARD
   ═══════════════════════════════════════════════════════════ */

export function Card({ children, className = '', as: As = 'div', elevated, style }: {
  children: ReactNode; className?: string; as?: 'div' | 'section' | 'li' | 'article'; elevated?: boolean; style?: React.CSSProperties;
}) {
  return (
    <As className={`
      rounded-2xl border border-line bg-surface
      transition-shadow duration-200
      ${elevated ? 'shadow-soft hover:shadow-md' : ''}
      ${className}
    `} style={style}>
      {children}
    </As>
  );
}

/* ═══════════════════════════════════════════════════════════
   EMPTY STATE
   ═══════════════════════════════════════════════════════════ */

export function EmptyState({ icon, title, body, action }: {
  icon: ReactNode; title: string; body: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center animate-fade-in">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl
                      bg-surface-sunken text-ink-subtle">
        {icon}
      </div>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SKELETON — shimmer animation
   ═══════════════════════════════════════════════════════════ */

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-shimmer rounded-lg ${className}`}
      aria-hidden="true"
    />
  );
}

export function RecordSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-surface p-3 shadow-xs">
      <div className="flex items-center gap-2">
        <Skeleton className="h-3.5 w-2/5 rounded" />
        <Skeleton className="h-4 w-14 rounded-full" />
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <Skeleton className="h-3 w-1/3 rounded" />
        <Skeleton className="h-3 w-16 rounded" />
      </div>
    </div>
  );
}

export function KpiSkeleton() {
  return (
    <Card elevated className="rounded-xl p-3 md:rounded-2xl md:p-5">
      <Skeleton className="mb-1.5 h-4 w-4 rounded md:mb-3 md:h-5 md:w-5" />
      <Skeleton className="h-6 w-10 rounded md:h-9 md:w-16" />
      <Skeleton className="mt-1 h-3 w-12 rounded md:mt-2 md:h-4 md:w-24" />
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════
   STATUS PILL
   ═══════════════════════════════════════════════════════════ */

const PILL: Record<string, string> = {
  verified: 'bg-verified border-verified text-white',
  pending:  'bg-pending border-pending text-white',
  unknown:  'bg-unknown border-unknown text-white',
  voided:   'bg-voided border-voided text-white',
  neutral:  'bg-neutral border-neutral text-white',
};

export function Pill({ tone, children }: { tone: keyof typeof PILL | string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5
                      text-[10px] font-semibold uppercase tracking-wide
                      ${PILL[tone] ?? PILL.neutral}`}>
      <span className="h-1 w-1 rounded-full bg-white" aria-hidden="true" />
      {children}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   CONFIRM DIALOG
   ═══════════════════════════════════════════════════════════ */

export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel, loading, danger }: {
  open: boolean; title: string; body: string; confirmLabel: string;
  onConfirm: () => void; onCancel: () => void; loading?: boolean; danger?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <button
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm animate-fade-in"
        onClick={onCancel}
        aria-label="Cancel and close"
        tabIndex={-1}
      />
      <div className="safe-bottom relative w-full max-w-md rounded-t-3xl border border-line
                      bg-surface p-6 shadow-lg sm:rounded-3xl animate-fade-in-up">
        <h2 id="confirm-title" className="text-lg font-bold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SHEET (bottom sheet / modal)
   ═══════════════════════════════════════════════════════════ */

export function Sheet({ title, children, onClose }: {
  title: string; children: ReactNode; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center"
         role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button className="absolute inset-0 bg-ink/50 backdrop-blur-sm animate-fade-in"
              onClick={onClose} aria-label="Close" tabIndex={-1} />
      <div className="safe-bottom relative max-h-[90dvh] w-full max-w-lg overflow-y-auto
                      rounded-t-3xl border-t border-line bg-surface px-5 pt-5 shadow-lg
                      animate-fade-in-up">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="sheet-title" className="text-lg font-bold text-ink">{title}</h2>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close">
            <IconClose className="h-4 w-4" />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TOAST SYSTEM
   ═══════════════════════════════════════════════════════════ */

interface ToastItem {
  id: string;
  message: string;
  action?: { label: string; onClick: () => void };
}

const ToastContext = createContext<{
  toast: (message: string, action?: ToastItem['action']) => void;
}>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, action?: ToastItem['action']) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, message, action }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed inset-x-0 bottom-20 z-50 mx-auto flex max-w-lg flex-col gap-2 px-4 pointer-events-none">
        {toasts.map(t => (
          <ToastItem key={t.id} item={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(item.id), 4000);
    return () => clearTimeout(timer);
  }, [item.id, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl
                 bg-ink px-4 py-3 shadow-md animate-fade-in-up"
    >
      <span className="text-sm text-surface">{item.message}</span>
      {item.action && (
        <button
          onClick={() => { item.action!.onClick(); onDismiss(item.id); }}
          className="min-h-[44px] shrink-0 px-2 text-sm font-semibold text-surface underline"
        >
          {item.action.label}
        </button>
      )}
    </div>
  );
}

export { IconArrowRight };
