import { NextRequest, NextResponse } from 'next/server';
import { DEMO_CODES } from '@/lib/demo-data';

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;

  const entry = Object.entries(DEMO_CODES).find(([, v]) => v.record?.id === id);
  if (!entry || !entry[1].record) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const [code, data] = entry;
  const rec = data.record!;

  return NextResponse.json({
    record: {
      id: rec.id,
      stickerCode: code,
      itemName: rec.itemName,
      signerName: rec.signerName,
      eventName: rec.eventName,
      inscription: rec.inscription,
      sealedAt: rec.sealedAt,
      state: rec.state,
      clockSkewFlagged: rec.clockSkewFlagged ?? false,
      media: rec.media.map(m => ({ kind: m.kind, state: 'stored', url: m.url })),
      amendments: rec.amendments,
    },
  });
}
