import { NextRequest, NextResponse } from 'next/server';

export function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code') ?? '';
  const clean = code.toUpperCase().replace(/^DAS[-\s]?/, '').replace(/[-\s_./]/g, '');
  return NextResponse.redirect(new URL(`/v/${clean || 'INVALID'}`, req.url));
}
