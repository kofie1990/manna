'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, ShoppingBag, Heart, Star, Clock, MapPin,
  ChevronRight, LogOut, ArrowLeft, RefreshCw, Loader2, Plus
} from 'lucide-react';
import NavBar from '@/components/Navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCartStore } from '@/store/cartStore';
import { supabase } from '@/lib/supabase';
import { MENU_DATA } from '@/lib/menuData';

// ── Types ─────────────────────────────────────────────────────────────────────
type OrderRow = {
  id: string;
  created_at: string;
  status: string;
  total: number;
  items: { id: string; name: string; qty: number; price: number }[];
  location: string;
  notes: string;
};

type LikeRow = { item_id: string };
type FavRow = { order_id: string };

type Tab = 'orders' | 'favourites' | 'likes';

// ── Status colors ─────────────────────────────────────────────────────────────
const statusColors: Record<string, string> = {
  pending:   'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  preparing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  ready:     'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

// ── Order Card ────────────────────────────────────────────────────────────────
function OrderCard({
  order, isFavourite, onToggleFav, onReorder
}: {
  order: OrderRow;
  isFavourite: boolean;
  onToggleFav: (orderId: string) => void;
  onReorder: (items: OrderRow['items']) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const timeAgo = (d: string) => {
    const diff = (Date.now() - new Date(d).getTime()) / 1000;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="flex items-start justify-between p-4 gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${statusColors[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
              {order.status}
            </span>
            <span className="text-xs opacity-40 flex items-center gap-1">
              <Clock size={11} /> {timeAgo(order.created_at)}
            </span>
          </div>
          <p className="text-sm opacity-60 mt-1">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xl font-serif">GHc&nbsp;{order.total.toFixed(2)}</p>
        </div>
      </div>

      {/* Expandable items */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2.5 border-t border-[var(--foreground)]/8 text-xs opacity-50 hover:opacity-80 transition-opacity"
      >
        {expanded ? 'Hide items' : 'View items'}
        <ChevronRight size={14} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 space-y-1.5">
              {order.items.map((item, i) => {
                const menuItem = MENU_DATA.find((m) => m.id === item.id);
                return (
                  <div key={i} className="flex items-center gap-2.5 text-sm">
                    {menuItem?.image && (
                      <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
                        <Image src={menuItem.image} alt={item.name} fill className="object-cover" sizes="32px" />
                      </div>
                    )}
                    <span className="flex-1 opacity-70">{item.name} <span className="opacity-40">× {item.qty}</span></span>
                    <span className="opacity-70">GHc&nbsp;{(item.price * item.qty).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="flex gap-2 px-4 pb-4 pt-1">
        <button
          onClick={() => onReorder(order.items)}
          className="flex-1 tap-target flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--foreground)] text-[var(--background)] text-xs font-medium tracking-wide uppercase hover:opacity-90 transition-opacity"
        >
          <RefreshCw size={13} /> Order Again
        </button>
        <button
          onClick={() => onToggleFav(order.id)}
          className={`tap-target px-4 py-2.5 rounded-xl text-xs font-medium transition-all
            ${isFavourite
              ? 'bg-red-500/10 text-red-500'
              : 'bg-[var(--foreground)]/8 hover:bg-[var(--foreground)]/15'
            }`}
        >
          <Heart size={14} fill={isFavourite ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>
  );
}

// ── Liked Item Card ───────────────────────────────────────────────────────────
function LikedItemCard({ itemId, onUnlike }: { itemId: string; onUnlike: (id: string) => void }) {
  const item = MENU_DATA.find((m) => m.id === itemId);
  const addItem = useCartStore((s) => s.addItem);
  if (!item) return null;

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
      <Link href={`/menu/${item.id}`} className="relative aspect-[4/3] overflow-hidden bg-[var(--foreground)]/5">
        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="(max-width: 640px) 50vw, 33vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <span className="absolute bottom-2 right-2 bg-[var(--background)]/90 backdrop-blur-sm rounded-full px-2.5 py-0.5 text-xs font-semibold">
          GHc&nbsp;{item.price.toFixed(2)}
        </span>
      </Link>
      <div className="p-3 flex flex-col gap-2 flex-1">
        <Link href={`/menu/${item.id}`} className="font-serif text-sm leading-snug line-clamp-2 hover:underline">{item.name}</Link>
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => addItem({ id: item.id, name: item.name, description: item.description, price: item.price, currency: item.currency, category: item.category, image: item.image })}
            className="flex-1 tap-target flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20 text-xs font-medium transition-colors"
          >
            <Plus size={13} /> Add to Order
          </button>
          <button
            onClick={() => onUnlike(itemId)}
            className="tap-target px-3 py-2.5 rounded-xl bg-red-500/10 text-red-500 text-xs"
          >
            <Heart size={13} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Account Page ──────────────────────────────────────────────────────────────
export default function AccountPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [tab, setTab]             = useState<Tab>('orders');
  const [orders, setOrders]       = useState<OrderRow[]>([]);
  const [likes, setLikes]         = useState<string[]>([]);
  const [favIds, setFavIds]       = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
  }, [authLoading, user, router]);

  // Fetch user data
  useEffect(() => {
    if (!user) return;
    setLoadingData(true);

    Promise.all([
      supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('likes').select('item_id').eq('user_id', user.id),
      supabase.from('favourite_orders').select('order_id').eq('user_id', user.id),
    ]).then(([ordersRes, likesRes, favsRes]) => {
      setOrders((ordersRes.data as OrderRow[]) ?? []);
      setLikes((likesRes.data as LikeRow[])?.map((l) => l.item_id) ?? []);
      setFavIds((favsRes.data as FavRow[])?.map((f) => f.order_id) ?? []);
      setLoadingData(false);
    }).catch(() => setLoadingData(false));
  }, [user]);

  // Toggle favourite order
  const toggleFav = async (orderId: string) => {
    if (!user) return;
    if (favIds.includes(orderId)) {
      await supabase.from('favourite_orders').delete().eq('user_id', user.id).eq('order_id', orderId);
      setFavIds((prev) => prev.filter((id) => id !== orderId));
    } else {
      await supabase.from('favourite_orders').insert({ user_id: user.id, order_id: orderId });
      setFavIds((prev) => [...prev, orderId]);
    }
  };

  // Unlike item
  const unlikeItem = async (itemId: string) => {
    if (!user) return;
    await supabase.from('likes').delete().eq('user_id', user.id).eq('item_id', itemId);
    setLikes((prev) => prev.filter((id) => id !== itemId));
  };

  // Reorder — add all items from a past order to the cart
  const handleReorder = (items: OrderRow['items']) => {
    items.forEach((item) => {
      const menuItem = MENU_DATA.find((m) => m.id === item.id);
      if (menuItem) {
        for (let i = 0; i < item.qty; i++) {
          addItem({
            id: menuItem.id, name: menuItem.name, description: menuItem.description,
            price: menuItem.price, currency: menuItem.currency, category: menuItem.category,
            image: menuItem.image,
          });
        }
      }
    });
    router.push('/checkout');
  };

  const favouriteOrders = useMemo(() => orders.filter((o) => favIds.includes(o.id)), [orders, favIds]);

  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <NavBar />
        <Loader2 size={28} className="animate-spin opacity-40" />
      </main>
    );
  }

  if (!user) return null;

  const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Guest';

  const TABS: { value: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { value: 'orders',     label: 'Orders',     icon: <ShoppingBag size={15} />, count: orders.length },
    { value: 'favourites', label: 'Favourites',  icon: <Star size={15} />,        count: favouriteOrders.length },
    { value: 'likes',      label: 'Liked Items', icon: <Heart size={15} />,       count: likes.length },
  ];

  return (
    <main className="min-h-screen">
      <NavBar />

      <div className="container mx-auto px-5 md:px-8 pt-24 pb-20">
        <Link href="/"
          className="inline-flex items-center gap-2 text-sm opacity-50 hover:opacity-100 transition-opacity mb-8 mt-4"
        >
          <ArrowLeft size={15} /> Home
        </Link>

        {/* Profile header */}
        <div className="flex items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--foreground)]/10 flex items-center justify-center">
              <User size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-serif">{userName}</h1>
              <p className="text-sm opacity-50">{user.email}</p>
            </div>
          </div>
          <button
            onClick={() => { signOut(); router.push('/'); }}
            className="flex items-center gap-2 text-sm opacity-40 hover:opacity-100 hover:text-red-500 transition-all"
          >
            <LogOut size={15} /> <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 pb-1">
          {TABS.map(({ value, label, icon, count }) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-xs tracking-widest uppercase font-medium transition-all
                ${tab === value
                  ? 'bg-[var(--foreground)] text-[var(--background)]'
                  : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20'
                }`}
            >
              {icon} {label}
              {typeof count === 'number' && (
                <span className={`ml-1 text-[10px] ${tab === value ? 'opacity-70' : 'opacity-40'}`}>({count})</span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {loadingData ? (
          <div className="flex items-center justify-center py-24 gap-3 opacity-50">
            <Loader2 size={24} className="animate-spin" />
            <p>Loading your data…</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ── Orders ── */}
            {tab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {orders.length === 0 ? (
                  <div className="text-center py-24 opacity-40">
                    <ShoppingBag size={48} strokeWidth={1} className="mx-auto mb-4" />
                    <p className="font-serif text-xl">No orders yet</p>
                    <p className="text-sm mt-2 mb-6">Your order history will appear here.</p>
                    <Link href="/menu" className="inline-flex items-center gap-2 text-sm underline underline-offset-4">
                      Browse the menu
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {orders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        isFavourite={favIds.includes(order.id)}
                        onToggleFav={toggleFav}
                        onReorder={handleReorder}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Favourite Orders ── */}
            {tab === 'favourites' && (
              <motion.div key="favourites" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {favouriteOrders.length === 0 ? (
                  <div className="text-center py-24 opacity-40">
                    <Star size={48} strokeWidth={1} className="mx-auto mb-4" />
                    <p className="font-serif text-xl">No favourites yet</p>
                    <p className="text-sm mt-2">Heart an order to save it for easy reordering.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {favouriteOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        isFavourite
                        onToggleFav={toggleFav}
                        onReorder={handleReorder}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Liked Items ── */}
            {tab === 'likes' && (
              <motion.div key="likes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {likes.length === 0 ? (
                  <div className="text-center py-24 opacity-40">
                    <Heart size={48} strokeWidth={1} className="mx-auto mb-4" />
                    <p className="font-serif text-xl">No liked items yet</p>
                    <p className="text-sm mt-2">Heart a menu item to save it here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {likes.map((itemId) => (
                      <LikedItemCard key={itemId} itemId={itemId} onUnlike={unlikeItem} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </main>
  );
}
