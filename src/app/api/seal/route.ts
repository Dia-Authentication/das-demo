import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json({
    status: 'created',
    recordId: crypto.randomUUID(),
    sealedAt: new Date().toISOString(),
    uploads: [],
  }, { status: 201 });
}
