import { NextResponse } from 'next/server';
import { DEMO_RECORDS } from '@/lib/demo-data';

export async function GET() {
  return NextResponse.json({ records: DEMO_RECORDS });
}
