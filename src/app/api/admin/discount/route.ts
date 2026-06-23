import { NextResponse } from 'next/server';

// In-memory discount state (replace with Supabase in production)
let globalDiscount = 0;
let coupons: { code: string; percentage: number; active: boolean }[] = [];

// GET — fetch current discount config
export async function GET() {
  return NextResponse.json({ globalDiscount, coupons });
}

// POST — update discount config
export async function POST(request: Request) {
  const body = await request.json();
  const { action } = body;

  if (action === 'set_global') {
    globalDiscount = Math.min(100, Math.max(0, Number(body.percentage) || 0));
    return NextResponse.json({ ok: true, globalDiscount });
  }

  if (action === 'add_coupon') {
    const { code, percentage } = body;
    if (!code || !percentage) return NextResponse.json({ error: 'Code and percentage required' }, { status: 400 });
    // Remove existing with same code
    coupons = coupons.filter((c) => c.code.toUpperCase() !== code.toUpperCase());
    coupons.push({ code: code.toUpperCase(), percentage: Math.min(100, Math.max(0, Number(percentage))), active: true });
    return NextResponse.json({ ok: true, coupons });
  }

  if (action === 'remove_coupon') {
    coupons = coupons.filter((c) => c.code.toUpperCase() !== body.code.toUpperCase());
    return NextResponse.json({ ok: true, coupons });
  }

  if (action === 'validate_coupon') {
    const coupon = coupons.find((c) => c.code.toUpperCase() === body.code.toUpperCase() && c.active);
    if (!coupon) return NextResponse.json({ valid: false });
    return NextResponse.json({ valid: true, coupon });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
