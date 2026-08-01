/**
 * DAS — icons.
 *
 * ui-ux-pro-max P4 `no-emoji-icons` / "No Emoji as Structural Icons":
 * the previous build used ✓ ✕ ○ ? as text glyphs. Those are FONT-DEPENDENT
 * — they render differently on iOS, Android, and Windows, cannot be
 * controlled by design tokens, and are read aloud unpredictably by screen
 * readers.
 *
 * These are Lucide-geometry SVGs, inlined so there is no icon-font
 * dependency. One family, one stroke width (2px), one visual language.
 *
 * ACCESSIBILITY: every icon is `aria-hidden` — it is DECORATIVE. The
 * meaning is always carried by adjacent TEXT (P1 `color-not-only`). A
 * collector who is colourblind, or using a screen reader, still gets the
 * verdict.
 */

interface IconProps {
  className?: string;
  strokeWidth?: number;
}

const base = (className?: string) =>
  ({
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,      // decorative — text carries the meaning
    focusable: false,
  });

/** AUTHENTICATED. A seal, not a bare tick — this is the product's badge. */
export const IconVerified = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M12 2 4 5v6c0 4.4 3.4 8.5 8 9.9 4.6-1.4 8-5.5 8-9.9V5l-8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

/** MEDIA_PENDING. Sealed offline; evidence still syncing. Not an error. */
export const IconPending = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

/** ⚠️ NOT_FOUND. A QUESTION, not an alarm.
 *  We do not know the item is fake. We know the CODE is not ours. */
export const IconUnknown = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </svg>
);

/** VOIDED. The one genuinely negative state. */
export const IconVoided = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15 9-6 6M9 9l6 6" />
  </svg>
);

/** UNUSED. A genuine sticker, nothing recorded against it yet. */
export const IconUnused = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="12" r="9" strokeDasharray="3 3" />
  </svg>
);

/** WITHDRAWN. Crypto-shredded at the subject's request. */
export const IconWithdrawn = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12h8" />
  </svg>
);

export const IconUnderReview = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12h.01M12 12h.01M16 12h.01" />
  </svg>
);

// ── Action icons ──

export const IconVideo = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="m22 8-6 4 6 4V8Z" />
    <rect width="14" height="12" x="2" y="6" rx="2" />
  </svg>
);

export const IconCamera = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

export const IconScan = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
    <path d="M7 12h10" />
  </svg>
);

export const IconTrash = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
  </svg>
);

export const IconAlert = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </svg>
);

export const IconSync = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16M16 16h5v5" />
  </svg>
);

export const IconArrowRight = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

/** Dashboard — 4-square grid/layout icon. */
export const IconDashboard = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

/** User — person circle. */
export const IconUser = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="12" cy="8" r="4" />
    <path d="M20 21a8 8 0 0 0-16 0" />
  </svg>
);

/** Menu — hamburger (3 horizontal lines). */
export const IconMenu = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

/** Batch — layers/stack icon. */
export const IconBatch = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="m12 2 10 5-10 5L2 7l10-5Z" />
    <path d="m2 12 10 5 10-5" />
    <path d="m2 17 10 5 10-5" />
  </svg>
);

/** ChevronDown — small down chevron. */
export const IconChevronDown = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** ChevronLeft — back navigation. */
export const IconChevronLeft = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

/** Search — magnifying glass. */
export const IconSearch = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

/** Close — X mark. */
export const IconClose = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

/** Settings — gear icon. */
export const IconSettings = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/** LogOut — exit/sign-out. */
export const IconLogOut = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className)} strokeWidth={strokeWidth}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </svg>
);
