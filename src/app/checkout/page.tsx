'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, MapPin, Mail, Loader2, Navigation as NavIcon, Check, Plus, Minus, X, Tag, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cartStore';
import { useDiscountStore } from '@/store/discountStore';
import { getSuggestions } from '@/lib/suggestions';
import { MENU_DATA } from '@/lib/menuData';
import NavBar from '@/components/Navigation';
import { useAuth } from '@/hooks/useAuth';

// ── GPS Hook ──────────────────────────────────────────────────────────────────
type GpsState = 'idle' | 'loading' | 'done' | 'error';

function useGpsLocation() {
  const [gpsState, setGpsState] = useState<GpsState>('idle');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState('');

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      setGpsState('error');
      return;
    }
    setGpsState('loading');
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsState('done');
      },
      (err) => {
        setGpsError(
          err.code === 1
            ? 'Location permission denied. Please type your location below.'
            : 'Unable to retrieve location. Please type it below.'
        );
        setGpsState('error');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, []);

  return { gpsState, coords, gpsError, getLocation };
}

// ── Suggestion Card ───────────────────────────────────────────────────────────
function SuggestionCard({ item }: { item: ReturnType<typeof getSuggestions>[number] }) {
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);
  const inCart = cartItems.some((i) => i.id === item.id);
  const [flash, setFlash] = useState(false);

  const handleAdd = () => {
    addItem({
      id: item.id, name: item.name, description: item.description,
      price: item.price, currency: item.currency, category: item.category,
      image: item.image,
    });
    setFlash(true);
    setTimeout(() => setFlash(false), 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col"
    >
      <div className="relative h-32 sm:h-40 overflow-hidden bg-[var(--foreground)]/5">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 50vw, 25vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <span className="absolute bottom-2 right-2 bg-[var(--background)]/90 backdrop-blur-sm rounded-full px-2.5 py-0.5 text-xs font-semibold">
          GHc&nbsp;{item.price.toFixed(2)}
        </span>
      </div>
      <div className="p-3 flex flex-col gap-2 flex-1">
        <h4 className="font-serif text-sm leading-snug line-clamp-2">{item.name}</h4>
        <button
          onClick={handleAdd}
          className={`tap-target mt-auto w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-300
            ${flash || inCart
              ? 'bg-emerald-500 text-white'
              : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20'
            }`}
        >
          {flash || inCart ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add</>}
        </button>
      </div>
    </motion.div>
  );
}

// ── Checkout Page ─────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const { items, total, removeItem, updateQuantity } = useCartStore();
  const { getDiscountedPrice, getEffectiveDiscount, setCoupon, appliedCoupon } = useDiscountStore();
  const discount = getEffectiveDiscount();
  const [email, setEmail]               = useState('');
  const [locationText, setLocationText] = useState('');
  const [name, setName]                 = useState('');
  const [notes, setNotes]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [couponCode, setCouponCode]     = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError]   = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const discountedTotal = items.reduce(
    (acc, item) => acc + getDiscountedPrice(item.price) * item.quantity,
    0
  );

  const { gpsState, coords, gpsError, getLocation } = useGpsLocation();
  const { user } = useAuth();

  // Pre-fill name/email from auth session
  useEffect(() => {
    if (user) {
      if (!name) setName(user.user_metadata?.full_name || '');
      if (!email) setEmail(user.email || '');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    setCouponSuccess('');
    try {
      const res = await fetch('/api/admin/discount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'validate_coupon', code: couponCode }),
      });
      const data = await res.json();
      if (data.valid) {
        setCoupon(data.coupon);
        setCouponSuccess(`Coupon applied! ${data.coupon.percentage}% off`);
      } else {
        setCouponError('Invalid or expired coupon code');
      }
    } catch {
      setCouponError('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  useEffect(() => {
    if (gpsState === 'done' && coords) {
      setLocationText(`GPS: ${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`);
    }
  }, [gpsState, coords]);

  // Enrich cart items with subcategory for better suggestions
  const enrichedItems = useMemo(() =>
    items.map((cartItem) => {
      const menuItem = MENU_DATA.find((m) => m.id === cartItem.id);
      return { ...cartItem, subcategory: menuItem?.subcategory };
    }),
    [items]
  );

  const suggestions = useMemo(() => getSuggestions(enrichedItems, 4), [enrichedItems]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: discountedTotal,
          email,
          metadata: {
            name, location: locationText, gps: coords ?? null, notes,
            user_id: user?.id ?? null,
            discount: discount > 0 ? discount : undefined,
            coupon: appliedCoupon?.code ?? undefined,
            items: items.map((i) => ({ id: i.id, name: i.name, qty: i.quantity, price: getDiscountedPrice(i.price) })),
          },
        }),
      });
      const data = await res.json();
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        throw new Error(data.error || 'Payment initialization failed');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-5 gap-6">
        <NavBar />
        <p className="font-serif text-2xl opacity-60">Your cart is empty</p>
        <Link href="/menu" className="inline-flex items-center gap-2 text-sm underline underline-offset-4">
          <ArrowLeft size={16} /> Back to Menu
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <NavBar />

      <div className="container mx-auto px-5 md:px-8 pt-24 pb-20">
        <Link href="/menu"
          className="inline-flex items-center gap-2 text-sm opacity-50 hover:opacity-100 transition-opacity mb-8 mt-4"
        >
          <ArrowLeft size={15} /> Back to Menu
        </Link>

        <h1 className="text-3xl md:text-5xl font-serif mb-10">
          Complete Your <em className="not-italic italic font-light">Order</em>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-start">

          {/* ── Order Summary — right on desktop ── */}
          <div className="md:col-span-2 md:order-2 space-y-5">
            <div className="glass-card rounded-2xl overflow-hidden md:sticky md:top-24">
              <div className="px-5 pt-5 pb-2">
                <h2 className="text-xs uppercase tracking-widest opacity-50 mb-4">Your Order</h2>
              </div>

              {/* Item list with images + controls */}
              <div className="divide-y divide-[var(--foreground)]/8">
                {items.map((item) => (
                  <div key={item.id} className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {/* Thumbnail */}
                      {item.image && (
                        <Link href={`/menu/${item.id}`} className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-[var(--foreground)]/5">
                          <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                        </Link>
                      )}
                      <div className="flex-1 min-w-0">
                        <Link href={`/menu/${item.id}`} className="font-medium text-sm leading-snug line-clamp-1 hover:underline">{item.name}</Link>
                        <p className="text-sm font-semibold mt-0.5">GHc&nbsp;{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      {/* Remove button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="tap-target flex-shrink-0 opacity-30 hover:opacity-100 hover:text-red-500 transition-all"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 mt-2 ml-[68px]">
                      <div className="flex items-center gap-3 border border-[var(--foreground)]/15 rounded-full px-3 py-1">
                        <button
                          onClick={() => {
                            if (item.quantity > 1) updateQuantity(item.id, item.quantity - 1);
                            else removeItem(item.id);
                          }}
                          className="opacity-50 hover:opacity-100 transition-opacity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-medium w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="opacity-50 hover:opacity-100 transition-opacity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="px-5 py-4 border-t border-[var(--foreground)]/10">
                {discount > 0 && (
                  <div className="flex justify-between items-center mb-2 text-sm">
                    <span className="opacity-40">Subtotal</span>
                    <span className="line-through opacity-40">GHc&nbsp;{total().toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xs uppercase tracking-widest opacity-50 flex items-center gap-2">
                    Total
                    {discount > 0 && (
                      <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">-{discount}%</span>
                    )}
                  </span>
                  <span className="text-2xl font-serif">GHc&nbsp;{discountedTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Coupon Code */}
              <div className="px-5 py-4 border-t border-[var(--foreground)]/10">
                <label className="block text-xs uppercase tracking-widest opacity-50 mb-2 flex items-center gap-1.5">
                  <Tag size={12} /> Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="MANNA20"
                    disabled={!!appliedCoupon}
                    className="flex-1 glass-card rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30 uppercase tracking-wider"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={() => { setCoupon(null); setCouponCode(''); setCouponSuccess(''); }}
                      className="px-4 py-2.5 rounded-xl bg-red-500/10 text-red-600 text-xs font-medium hover:bg-red-500/20 transition-colors"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="px-4 py-2.5 rounded-xl bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20 text-xs font-medium transition-colors disabled:opacity-40"
                    >
                      {couponLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                    </button>
                  )}
                </div>
                {couponError && <p className="text-xs text-red-500 mt-1.5">{couponError}</p>}
                {couponSuccess && <p className="text-xs text-emerald-600 mt-1.5">{couponSuccess}</p>}
              </div>
            </div>

            {/* ── Smart Suggestions ── */}
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card rounded-2xl p-5"
                >
                  <div className="mb-4">
                    <h3 className="font-serif text-base">Pair It Perfectly</h3>
                    <p className="text-xs opacity-50 mt-0.5">
                      Guests who ordered similar meals also loved…
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {suggestions.map((s) => (
                      <SuggestionCard key={s.id} item={s} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Checkout Form — left on desktop ── */}
          <div className="md:col-span-3 md:order-1">
            <form onSubmit={handleCheckout} className="space-y-5">

              {/* Name & Email — hidden for signed-in users */}
              {!user ? (
                <>
                  <div>
                    <label className="block text-sm mb-1.5 opacity-60">Full Name</label>
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1.5 opacity-60">Email Address</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30"
                    />
                  </div>
                </>
              ) : (
                <div className="glass-card rounded-xl px-4 py-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--foreground)]/10 flex items-center justify-center flex-shrink-0">
                    <User size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{name || 'Guest'}</p>
                    <p className="text-xs opacity-50 truncate">{email}</p>
                  </div>
                </div>
              )}

              {/* Location with GPS */}
              <div>
                <label className="block text-sm mb-1.5 opacity-60 flex items-center gap-1.5">
                  <MapPin size={13} /> Delivery Location
                </label>

                <button
                  type="button"
                  onClick={getLocation}
                  disabled={gpsState === 'loading' || gpsState === 'done'}
                  className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-sm font-medium border transition-all duration-300 mb-3
                    ${gpsState === 'done'
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300'
                      : gpsState === 'error'
                      ? 'border-red-300 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300'
                      : 'border-[var(--foreground)]/20 bg-[var(--foreground)]/5 hover:bg-[var(--foreground)]/10'
                    }`}
                >
                  {gpsState === 'loading' && <Loader2 size={16} className="animate-spin" />}
                  {gpsState === 'done'    && <Check size={16} />}
                  {gpsState === 'idle'    && <NavIcon size={16} />}
                  {gpsState === 'error'   && <MapPin size={16} />}
                  <span>
                    {gpsState === 'idle'    && 'Use My Current Location'}
                    {gpsState === 'loading' && 'Getting your location…'}
                    {gpsState === 'done'    && 'Location captured'}
                    {gpsState === 'error'   && 'Try again'}
                  </span>
                </button>

                {gpsError && <p className="text-xs text-red-500 mb-2 px-1">{gpsError}</p>}

                <input
                  type="text"
                  required
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder="e.g. Cabana 4, Room 210, Poolside bar"
                  className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30"
                />
                <p className="text-xs opacity-40 mt-1.5 px-1">
                  Use the button to share your GPS pin, or describe where you are.
                </p>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm mb-1.5 opacity-60">Special Instructions (optional)</label>
                <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies, preferences, extra sauces…"
                  className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30 resize-none"
                />
              </div>

              {error && (
                <p className="text-red-500 text-sm bg-red-500/10 rounded-xl px-4 py-3">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full tap-target flex items-center justify-center gap-3 py-4 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium tracking-wide uppercase hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
              >
                {loading
                  ? <><Loader2 size={16} className="animate-spin" /> Processing…</>
                  : <>Pay with Paystack — GHc&nbsp;{discountedTotal.toFixed(2)}</>}
              </button>

              <p className="text-xs text-center opacity-40">
                Secured by Paystack. Your payment details are never stored on our servers.
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
