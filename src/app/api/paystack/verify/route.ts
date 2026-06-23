import { NextResponse } from 'next/server';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const { createClient } = require('@supabase/supabase-js');
  return createClient(url, key);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { reference } = body;

    const paystackKey = process.env.PAYSTACK_SECRET_KEY;
    if (!paystackKey) {
      return NextResponse.json({ error: 'Paystack not configured' }, { status: 503 });
    }

    // Verify payment with Paystack
    const res = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${paystackKey}` },
    });
    const { data } = await res.json();

    if (data.status !== 'success') {
      return NextResponse.json({ error: 'Payment not successful' }, { status: 400 });
    }

    const meta = data.metadata ?? {};
    const supabase = getSupabase();

    if (supabase) {
      const { error } = await supabase.from('orders').insert({
        customer_name:      meta.name || 'Guest',
        customer_email:     data.customer.email,
        location:           meta.location || '',
        gps:                meta.gps ?? null,
        notes:              meta.notes ?? '',
        items:              meta.items ?? [],
        total:              data.amount / 100,
        status:             'confirmed',
        paystack_reference: reference,
        user_id:            meta.user_id || null,
      });
      if (error) throw new Error(error.message);
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
