import { NextResponse } from 'next/server';
import { Order, OrderStatus } from '@/lib/orderTypes';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  // Dynamic import to avoid crashing when env vars are missing
  const { createClient } = require('@supabase/supabase-js');
  return createClient(url, key);
}

// GET /api/admin/orders — fetch all orders (newest first)
export async function GET() {
  const supabase = getSupabase();
  if (!supabase) {
    // Return empty array when Supabase isn't configured yet
    return NextResponse.json([]);
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data as Order[]);
}

// PATCH /api/admin/orders — update order status
export async function PATCH(request: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
  }

  const { id, status } = (await request.json()) as { id: string; status: OrderStatus };

  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
