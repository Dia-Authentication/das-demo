/**
 * DAS Demo -- verification logic with mock data.
 *
 * Preserves the full state machine and copy rules from the spec.
 * Uses demo-data.ts instead of Supabase.
 *
 * For the demo, checksum validation is relaxed: we try to match
 * against known demo codes first, then fall back to format checks.
 */

import { DEMO_CODES } from './demo-data';

export type VerifyState =
  | 'AUTHENTICATED'
  | 'MEDIA_PENDING'
  | 'UNUSED'
  | 'UNDER_REVIEW'
  | 'VOIDED'
  | 'WITHDRAWN'
  | 'NOT_FOUND'
  | 'TYPO'
  | 'MALFORMED'
  | 'RATE_LIMITED';

export interface PublicRecord {
  itemName: string;
  signerName: string | null;
  eventName: string | null;
  inscription: string | null;
  sealedAt: string;
  media: Array<{ kind: 'photo' | 'video'; url: string; capturedAt: string }>;
  amendments: Array<{ field: string; from: string; to: string; reason: string; at: string }>;
  scanCount: number;
  voidReason?: string;
}

export interface VerifyResult {
  state: VerifyState;
  code?: string;
  record?: PublicRecord;
  message: string;
}

export const COPY: Record<VerifyState, string> = {
  AUTHENTICATED: '',
  MEDIA_PENDING:
    'Media for this record was captured at the signing and is still uploading.',
  UNUSED:
    'This is a genuine DAS sticker, registered by us before it was printed. ' +
    'No item has been authenticated with it yet.',
  UNDER_REVIEW:
    'This record is under review. It is shown below exactly as it was sealed.',
  VOIDED:
    'This record was voided. The code is permanently retired and will not be reused.',
  WITHDRAWN:
    'This record exists and its integrity is verifiable. Identifying details ' +
    'were withdrawn at the request of the individual concerned.',
  NOT_FOUND:
    'No record found for this code. Every genuine DAS sticker is registered ' +
    'before it is printed, so a real sticker always resolves — even if it has ' +
    'never been used.',
  TYPO:
    'That code has a typo. Check the characters and try again.',
  MALFORMED:
    'That does not look like a DAS code. Codes look like DAS-XXXX-XXXX-XXX.',
  RATE_LIMITED:
    'Too many lookups from this address. Wait a moment and try again.',
};

function normalize(raw: string): string {
  let s = raw.toUpperCase().trim();
  s = s.replace(/^DAS[-\s]?/, '');
  s = s.replace(/[-\s_./]/g, '');
  return s;
}

function toPub(rec: NonNullable<(typeof DEMO_CODES)[string]['record']>): PublicRecord {
  return {
    itemName: rec.itemName,
    signerName: rec.signerName,
    eventName: rec.eventName,
    inscription: rec.inscription,
    sealedAt: rec.sealedAt,
    media: rec.media,
    amendments: rec.amendments,
    scanCount: rec.scanCount,
    voidReason: rec.voidNote,
  };
}

export function verify(raw: string): VerifyResult {
  const code = normalize(raw);

  if (code.length === 0) return { state: 'MALFORMED', message: COPY.MALFORMED };
  if (code.length < 5) return { state: 'MALFORMED', message: COPY.MALFORMED };

  // Demo: look up directly in our known codes
  const sticker = DEMO_CODES[code];

  if (!sticker) {
    // For demo purposes, if the code is well-formed (11 chars, valid chars)
    // show NOT_FOUND. Otherwise show MALFORMED.
    if (code.length !== 11) return { state: 'MALFORMED', message: COPY.MALFORMED };
    if (!/^[0-9A-Z]{11}$/.test(code)) return { state: 'MALFORMED', message: COPY.MALFORMED };
    return { state: 'NOT_FOUND', code, message: COPY.NOT_FOUND };
  }

  if (sticker.stickerState === 'voided' || sticker.record?.state === 'voided') {
    return {
      state: 'VOIDED', code,
      record: sticker.record ? toPub(sticker.record) : undefined,
      message: sticker.record?.voidNote
        ? `${COPY.VOIDED} Reason: ${sticker.record.voidNote}`
        : COPY.VOIDED,
    };
  }

  if (sticker.stickerState === 'manufactured' || !sticker.record) {
    return { state: 'UNUSED', code, message: COPY.UNUSED };
  }

  const rec = sticker.record;
  const pub = toPub(rec);

  if (rec.state === 'withdrawn') {
    return { state: 'WITHDRAWN', code, record: pub, message: COPY.WITHDRAWN };
  }
  if (rec.state === 'disputed') {
    return { state: 'UNDER_REVIEW', code, record: pub, message: COPY.UNDER_REVIEW };
  }
  if (!rec.mediaAllStored) {
    return { state: 'MEDIA_PENDING', code, record: pub, message: COPY.MEDIA_PENDING };
  }

  return { state: 'AUTHENTICATED', code, record: pub, message: '' };
}
