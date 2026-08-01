import { NextRequest, NextResponse } from 'next/server';

/** Crockford Base32 alphabet (no I, L, O, U to avoid confusion). */
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** Generate an 11-character Crockford Base32 code. */
function generateCode(): string {
  const bytes = new Uint8Array(11);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => CROCKFORD[b % 32]).join('');
}

/** Format a raw code as DAS-XXXX-XXXX-XXX. */
function formatSerial(code: string): string {
  return `DAS-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, quantity } = body;

  if (!name || !quantity) {
    return NextResponse.json({ error: 'INVALID' }, { status: 400 });
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10_000) {
    return NextResponse.json({ error: 'BAD_QUANTITY' }, { status: 400 });
  }

  const batchId = crypto.randomUUID();
  const verifyBase = 'https://das-demo-olive.vercel.app/v';

  // Generate all codes
  const codes: { seq: number; code: string; serial: string; verifyUrl: string }[] = [];
  for (let i = 0; i < quantity; i++) {
    const code = generateCode();
    codes.push({
      seq: i + 1,
      code,
      serial: formatSerial(code),
      verifyUrl: `${verifyBase}/${code}`,
    });
  }

  // Compute integrity hash from all codes concatenated
  const allCodes = codes.map(c => c.code).join('');
  const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(allCodes));
  const codesHash = Array.from(new Uint8Array(hashBuffer), b => b.toString(16).padStart(2, '0')).join('');

  // Build CSV print file
  let csv = `# DAS Batch: ${name}\n`;
  csv += `# Quantity: ${quantity}\n`;
  csv += `# Batch ID: ${batchId}\n`;
  csv += `# SHA-256: ${codesHash}\n`;
  csv += `# CONTAINS NO KEYS\n`;
  csv += `#\n`;
  csv += `sequence,serial,code,verify_url\n`;

  for (const c of codes) {
    csv += `${c.seq},${c.serial},${c.code},${c.verifyUrl}\n`;
  }

  return NextResponse.json({
    status: 'created',
    batchId,
    quantity,
    codesHash,
    codes,
    printFile: csv,
  }, { status: 201 });
}
