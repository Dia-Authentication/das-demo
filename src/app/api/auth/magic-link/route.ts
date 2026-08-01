import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.email?.includes('@')) {
    return NextResponse.json({ error: 'INVALID_EMAIL' }, { status: 400 });
  }
  return NextResponse.json({ status: 'sent', sessionDays: 90 });
}
