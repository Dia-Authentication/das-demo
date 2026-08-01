/**
 * DAS Demo -- mock data for all screens.
 *
 * These demo codes map to the seven verify states so every flow is testable.
 * The operator screens use a static list of records.
 */

export const DEMO_CODES: Record<string, {
  stickerState: 'manufactured' | 'assigned' | 'voided';
  record?: {
    id: string;
    state: 'sealed' | 'disputed' | 'voided' | 'withdrawn';
    itemName: string;
    signerName: string | null;
    eventName: string | null;
    inscription: string | null;
    sealedAt: string;
    mediaAllStored: boolean;
    voidReason?: string;
    voidNote?: string;
    media: Array<{ kind: 'photo' | 'video'; url: string; capturedAt: string }>;
    amendments: Array<{ field: string; from: string; to: string; reason: string; at: string }>;
    scanCount: number;
    clockSkewFlagged?: boolean;
  };
}> = {
  // AUTHENTICATED -- full record with media
  'RXAVZQGSA7P': {
    stickerState: 'assigned',
    record: {
      id: 'rec-001',
      state: 'sealed',
      itemName: 'Wilson Official NBA Basketball',
      signerName: 'Marcus Ellery',
      eventName: 'Chicago Sports Collectors Convention',
      inscription: 'To Renata, keep shooting',
      sealedAt: '2026-07-13T14:22:00Z',
      mediaAllStored: true,
      media: [
        { kind: 'photo', url: 'https://placehold.co/800x500/1a1a2e/ffffff?text=Signing+Photo', capturedAt: '2026-07-13T14:21:00Z' },
      ],
      amendments: [
        { field: 'item_name', from: 'Wilson Ball', to: 'Wilson Official NBA Basketball', reason: 'typo', at: '2026-07-14T09:10:00Z' },
      ],
      scanCount: 47,
    },
  },

  // MEDIA_PENDING -- sealed but media still uploading
  'BKQM7NW3G4D': {
    stickerState: 'assigned',
    record: {
      id: 'rec-002',
      state: 'sealed',
      itemName: 'Rawlings Official MLB Baseball',
      signerName: 'Jordan Hayes',
      eventName: 'National Sports Card Convention',
      inscription: null,
      sealedAt: '2026-07-15T10:45:00Z',
      mediaAllStored: false,
      media: [],
      amendments: [],
      scanCount: 3,
    },
  },

  // UNUSED -- genuine sticker, no record yet
  'FHPJ2RT8Y6N': {
    stickerState: 'manufactured',
  },

  // UNDER_REVIEW -- disputed record
  'WMCX9KE5V3H': {
    stickerState: 'assigned',
    record: {
      id: 'rec-003',
      state: 'disputed',
      itemName: 'Spalding Legacy Basketball',
      signerName: 'Chris Donovan',
      eventName: 'Midwest Memorabilia Expo',
      inscription: null,
      sealedAt: '2026-07-10T16:30:00Z',
      mediaAllStored: true,
      media: [
        { kind: 'video', url: 'https://placehold.co/800x450/1a1a2e/ffffff?text=Signing+Video', capturedAt: '2026-07-10T16:29:00Z' },
      ],
      amendments: [],
      scanCount: 12,
    },
  },

  // VOIDED -- record voided with reason
  'TDNP6ZA8Q2K': {
    stickerState: 'voided',
    record: {
      id: 'rec-004',
      state: 'voided',
      itemName: 'Nike Air Max 1 Sneaker',
      signerName: 'Alex Rivera',
      eventName: null,
      inscription: 'Stay fast',
      sealedAt: '2026-07-08T11:00:00Z',
      mediaAllStored: true,
      voidReason: 'signer_disputes',
      voidNote: 'The signer confirmed they did not sign this item at the event.',
      media: [
        { kind: 'photo', url: 'https://placehold.co/800x500/1a1a2e/ffffff?text=Voided+Item', capturedAt: '2026-07-08T10:59:00Z' },
      ],
      amendments: [],
      scanCount: 8,
    },
  },

  // WITHDRAWN -- crypto-shredded
  'GHSY4MV7C9R': {
    stickerState: 'assigned',
    record: {
      id: 'rec-005',
      state: 'withdrawn',
      itemName: '[Details withdrawn]',
      signerName: null,
      eventName: null,
      inscription: null,
      sealedAt: '2026-06-20T09:15:00Z',
      mediaAllStored: true,
      media: [],
      amendments: [],
      scanCount: 2,
    },
  },
};

export const DEMO_RECORDS = Object.entries(DEMO_CODES)
  .filter(([, v]) => v.record)
  .map(([code, v]) => ({
    id: v.record!.id,
    stickerCode: code,
    itemName: v.record!.itemName,
    signerName: v.record!.signerName,
    sealedAt: v.record!.sealedAt,
    state: v.record!.state,
    mediaCount: v.record!.media.length,
  }));
