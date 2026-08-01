/**
 * DAS Demo -- offline queue (simplified for demo).
 *
 * In the real app this uses IndexedDB and syncs to /api/seal.
 * For the demo, we use an in-memory store so the seal flow works
 * without a backend.
 */

export interface QueuedMedia {
  kind: 'photo' | 'video';
  sha256: string;
  capturedAt: string;
  bytes: number;
  file: File;
}

export interface QueuedRecord {
  clientUuid: string;
  stickerCode: string;
  itemName: string;
  signerName?: string;
  eventName?: string;
  inscription?: string;
  clientSealedAt: string;
  media: QueuedMedia[];
  state: 'pending' | 'inflight' | 'synced' | 'conflict' | 'failed';
  attempts: number;
  nextAttemptAt: number;
  lastError?: string;
  recordId?: string;
}

const store: QueuedRecord[] = [];

export async function enqueue(
  rec: Omit<QueuedRecord, 'state' | 'attempts' | 'nextAttemptAt'>,
): Promise<void> {
  store.push({ ...rec, state: 'synced', attempts: 0, nextAttemptAt: 0 });
}

export async function all(): Promise<QueuedRecord[]> {
  return [...store];
}

export async function pendingCount(): Promise<number> {
  return store.filter(i => i.state !== 'synced').length;
}

export async function drain(): Promise<{ synced: number; failed: number }> {
  return { synced: 0, failed: 0 };
}

export function pendingWarning(n: number) {
  if (n >= 50) return {
    level: 'urgent' as const,
    message: `${n} records haven't synced. They exist only on this phone. Find signal now.`,
  };
  if (n >= 25) return {
    level: 'warn' as const,
    message: `${n} records haven't synced. Find signal when you can.`,
  };
  if (n >= 10) return {
    level: 'info' as const,
    message: `${n} records pending sync.`,
  };
  return null;
}

export function startSyncLoop() {
  // No-op in demo
}
