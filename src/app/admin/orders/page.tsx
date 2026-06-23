'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { RefreshCw, MapPin, Clock, User, ChevronRight, ExternalLink, Loader2, Percent, Tag, Plus, Trash2, Map, X } from 'lucide-react';
import { Order, OrderStatus, STATUS_CONFIG } from '@/lib/orderTypes';

// ── Map Modal ─────────────────────────────────────────────────────────────────
function MapModal({ gps, name, location, onClose }: {
  gps: { lat: number; lng: number };
  name: string;
  location: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-2xl glass-card rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--foreground)]/10">
          <div className="min-w-0">
            <h3 className="font-serif text-base flex items-center gap-2">
              <MapPin size={15} /> {name}&apos;s Location
            </h3>
            <p className="text-xs opacity-50 mt-0.5 truncate">{location}</p>
            <p className="text-[10px] font-mono opacity-30 mt-0.5">
              {Number(gps.lat).toFixed(6)}, {Number(gps.lng).toFixed(6)}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${gps.lat},${gps.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 text-blue-600 text-xs font-medium hover:bg-blue-500/20 transition-colors"
            >
              <ExternalLink size={12} /> Google Maps
            </a>
            <button onClick={onClose} className="tap-target opacity-50 hover:opacity-100 transition-opacity">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Map */}
        <div className="relative w-full" style={{ height: '400px' }}>
          <iframe
            title="Customer Location"
            src={`https://maps.google.com/maps?q=${gps.lat},${gps.lng}&z=17&output=embed`}
            className="w-full h-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}

// ── Status Badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status];
  const colors: Record<string, string> = {
    amber:   'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    blue:    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    purple:  'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    teal:    'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
    emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    red:     'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[cfg.color]}`}>
      {cfg.label}
    </span>
  );
}

// ── Order Card ────────────────────────────────────────────────────────────────
function OrderCard({ order, onStatusChange, onShowMap }: {
  order: Order;
  onStatusChange: (id: string, status: OrderStatus) => Promise<void>;
  onShowMap: (order: Order) => void;
}) {
  const [updating, setUpdating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[order.status];

  const handleAdvance = async () => {
    if (!cfg.next) return;
    setUpdating(true);
    await onStatusChange(order.id, cfg.next);
    setUpdating(false);
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this order?')) return;
    setUpdating(true);
    await onStatusChange(order.id, 'cancelled');
    setUpdating(false);
  };

  const timeAgo = (dateStr: string) => {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  return (
    <article className="glass-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <StatusBadge status={order.status} />
              <span className="text-xs opacity-40 flex items-center gap-1">
                <Clock size={11} /> {timeAgo(order.created_at)}
              </span>
            </div>
            <h3 className="font-serif text-base mt-1 flex items-center gap-1.5">
              <User size={14} className="opacity-40" />
              {order.customer_name}
            </h3>
            <p className="text-xs opacity-50 mt-0.5 truncate">{order.customer_email}</p>
            <p className="text-sm mt-1.5 flex items-center gap-1 font-medium">
              <MapPin size={13} className="opacity-50 flex-shrink-0" />
              <span className="truncate">{order.location}</span>
              {order.gps && (
                <a
                  href={`https://www.google.com/maps?q=${order.gps.lat},${order.gps.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 text-blue-500 hover:text-blue-600 flex-shrink-0"
                  aria-label="Open in Google Maps"
                >
                  <ExternalLink size={12} />
                </a>
              )}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-serif">GHc&nbsp;{order.total.toFixed(2)}</p>
            <p className="text-xs opacity-40 mt-0.5">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* View on Map button */}
        {order.gps && (
          <button
            onClick={() => onShowMap(order)}
            className="mt-4 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-medium hover:bg-blue-500/20 transition-colors"
          >
            <Map size={13} /> View on Map
          </button>
        )}
      </div>

      {/* Expandable items */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2.5 border-t border-[var(--foreground)]/8 text-xs opacity-50 hover:opacity-80 transition-opacity"
      >
        {expanded ? 'Hide items' : 'View items'}
        <ChevronRight size={14} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-1.5">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="opacity-70">{item.name} <span className="opacity-40">× {item.qty}</span></span>
              <span className="opacity-70">GHc&nbsp;{(item.price * item.qty).toFixed(2)}</span>
            </div>
          ))}
          {order.notes && (
            <p className="text-xs opacity-50 mt-2 pt-2 border-t border-[var(--foreground)]/10 italic">
              Note: {order.notes}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      {order.status !== 'delivered' && order.status !== 'cancelled' && (
        <div className="flex gap-2 px-4 pb-4">
          {cfg.next && (
            <button
              onClick={handleAdvance}
              disabled={updating}
              className="flex-1 tap-target flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--foreground)] text-[var(--background)] text-xs font-medium tracking-wide uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {updating ? <Loader2 size={14} className="animate-spin" /> : null}
              Mark as {STATUS_CONFIG[cfg.next].label}
            </button>
          )}
          <button
            onClick={handleCancel}
            disabled={updating}
            className="tap-target px-4 py-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
const STATUS_FILTERS: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all',       label: 'All' },
  { value: 'pending',   label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready',     label: 'Ready' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders]           = useState<Order[]>([]);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [filter, setFilter]           = useState<OrderStatus | 'all'>('all');
  const [error, setError]             = useState('');
  const [mapOrder, setMapOrder]       = useState<Order | null>(null);

  // Discount state
  const [globalPct, setGlobalPct]     = useState(0);
  const [newPct, setNewPct]           = useState('');
  const [coupons, setCoupons]         = useState<{code: string; percentage: number; active: boolean}[]>([]);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPct, setNewCouponPct]   = useState('');
  const [discountOpen, setDiscountOpen]   = useState(false);

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/orders');
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data: Order[] = await res.json();
      setOrders(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error loading orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => fetchOrders(true), 30_000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // Fetch discounts
  useEffect(() => {
    fetch('/api/admin/discount').then(r => r.json()).then(data => {
      setGlobalPct(data.globalDiscount ?? 0);
      setCoupons(data.coupons ?? []);
    }).catch(() => {});
  }, []);

  const handleSetGlobal = async () => {
    const pct = Number(newPct);
    if (isNaN(pct)) return;
    await fetch('/api/admin/discount', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'set_global', percentage: pct }),
    });
    setGlobalPct(pct);
    setNewPct('');
  };

  const handleAddCoupon = async () => {
    if (!newCouponCode || !newCouponPct) return;
    const res = await fetch('/api/admin/discount', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_coupon', code: newCouponCode, percentage: Number(newCouponPct) }),
    });
    const data = await res.json();
    if (data.coupons) setCoupons(data.coupons);
    setNewCouponCode('');
    setNewCouponPct('');
  };

  const handleRemoveCoupon = async (code: string) => {
    const res = await fetch('/api/admin/discount', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove_coupon', code }),
    });
    const data = await res.json();
    if (data.coupons) setCoupons(data.coupons);
  };

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const countByStatus = (s: OrderStatus | 'all') =>
    s === 'all' ? orders.length : orders.filter((o) => o.status === s).length;

  return (
    <main className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass border-b border-[var(--foreground)]/10">
        <div className="container mx-auto px-5 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image src="/Beach-logo-2-black.png" alt="Manna" width={80} height={28}
              className="h-8 w-auto dark:invert" />
            <span className="text-xs opacity-30">/</span>
            <span className="text-sm font-medium">Orders</span>
          </div>
          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="tap-target flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--foreground)]/8 hover:bg-[var(--foreground)]/15 transition-colors text-sm"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-5 md:px-8 py-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
          {(['pending','confirmed','preparing','ready','delivered','cancelled'] as OrderStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`glass-card rounded-xl p-3 text-center transition-all ${filter === s ? 'ring-2 ring-[var(--foreground)]/40' : ''}`}
            >
              <p className="text-2xl font-serif">{countByStatus(s)}</p>
              <p className="text-[10px] uppercase tracking-wider opacity-50 mt-0.5 capitalize">{s}</p>
            </button>
          ))}
        </div>

        {/* ── Discount Management Panel ── */}
        <div className="mb-6">
          <button
            onClick={() => setDiscountOpen(v => !v)}
            className="flex items-center gap-2 text-sm font-medium opacity-60 hover:opacity-100 transition-opacity mb-3"
          >
            <Percent size={15} />
            Manage Discounts & Coupons
            <ChevronRight size={14} className={`transition-transform ${discountOpen ? 'rotate-90' : ''}`} />
          </button>

          {discountOpen && (
            <div className="glass-card rounded-2xl p-5 space-y-5">
              {/* Global discount */}
              <div>
                <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Percent size={14} /> Global Discount
                  {globalPct > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">Active: {globalPct}%</span>
                  )}
                </h3>
                <p className="text-xs opacity-50 mb-3">This applies to all menu items for all customers.</p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0" max="100"
                    value={newPct}
                    onChange={(e) => setNewPct(e.target.value)}
                    placeholder={`Currently ${globalPct}%`}
                    className="flex-1 glass-card rounded-xl px-3 py-2.5 text-sm bg-transparent placeholder:opacity-30"
                  />
                  <button
                    onClick={handleSetGlobal}
                    className="px-4 py-2.5 rounded-xl bg-[var(--foreground)] text-[var(--background)] text-xs font-medium"
                  >
                    Set
                  </button>
                  {globalPct > 0 && (
                    <button
                      onClick={() => { setNewPct('0'); handleSetGlobal(); setGlobalPct(0); }}
                      className="px-4 py-2.5 rounded-xl bg-red-500/10 text-red-600 text-xs font-medium"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Coupon codes */}
              <div className="border-t border-[var(--foreground)]/10 pt-5">
                <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Tag size={14} /> Coupon Codes
                </h3>
                <p className="text-xs opacity-50 mb-3">Guests can enter these at checkout for a discount.</p>

                {/* Existing coupons */}
                {coupons.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {coupons.map((c) => (
                      <div key={c.code} className="flex items-center justify-between bg-[var(--foreground)]/5 rounded-xl px-3 py-2.5">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-bold tracking-wider">{c.code}</span>
                          <span className="bg-emerald-500/10 text-emerald-600 text-[10px] px-2 py-0.5 rounded-full font-bold">{c.percentage}% off</span>
                        </div>
                        <button
                          onClick={() => handleRemoveCoupon(c.code)}
                          className="opacity-40 hover:opacity-100 hover:text-red-500 transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new coupon */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                    placeholder="Code e.g. MANNA20"
                    className="flex-1 glass-card rounded-xl px-3 py-2.5 text-sm bg-transparent placeholder:opacity-30 uppercase tracking-wider"
                  />
                  <input
                    type="number"
                    min="1" max="100"
                    value={newCouponPct}
                    onChange={(e) => setNewCouponPct(e.target.value)}
                    placeholder="%"
                    className="w-20 glass-card rounded-xl px-3 py-2.5 text-sm bg-transparent placeholder:opacity-30"
                  />
                  <button
                    onClick={handleAddCoupon}
                    disabled={!newCouponCode || !newCouponPct}
                    className="px-4 py-2.5 rounded-xl bg-[var(--foreground)] text-[var(--background)] text-xs font-medium disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-6 pb-1">
          {STATUS_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs tracking-widest uppercase font-medium transition-all
                ${filter === value
                  ? 'bg-[var(--foreground)] text-[var(--background)]'
                  : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20'}`}
            >
              {label} ({countByStatus(value)})
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-24 gap-3 opacity-50">
            <Loader2 size={24} className="animate-spin" />
            <p>Loading orders…</p>
          </div>
        ) : error ? (
          <p className="text-red-500 text-sm bg-red-500/10 rounded-xl px-4 py-3">{error}</p>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-24 opacity-40">
            <p className="font-serif text-2xl">No orders yet</p>
            <p className="text-sm mt-2">Orders will appear here once guests start ordering.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} onShowMap={setMapOrder} />
            ))}
          </div>
        )}
      </div>

      {/* Map Modal */}
      {mapOrder?.gps && (
        <MapModal
          gps={mapOrder.gps}
          name={mapOrder.customer_name}
          location={mapOrder.location}
          onClose={() => setMapOrder(null)}
        />
      )}
    </main>
  );
}
