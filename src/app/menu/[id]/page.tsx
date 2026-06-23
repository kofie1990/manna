'use client';

import { useState, useMemo, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import NavBar from '@/components/Navigation';
import LikeButton from '@/components/LikeButton';
import ReviewSection from '@/components/ReviewSection';
import { useCartStore } from '@/store/cartStore';
import { MENU_DATA } from '@/lib/menuData';
import { getSuggestions } from '@/lib/suggestions';

// ── Suggestion Card (compact) ─────────────────────────────────────────────────
function SuggestionCard({ item }: { item: (typeof MENU_DATA)[number] }) {
  const addItem = useCartStore((s) => s.addItem);
  const inCart = useCartStore((s) => s.items.some((i) => i.id === item.id));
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
    <Link href={`/menu/${item.id}`} className="block group">
      <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--foreground)]/5">
          <Image src={item.image} alt={item.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 640px) 50vw, 25vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <span className="absolute bottom-2 right-2 bg-[var(--background)]/90 backdrop-blur-sm rounded-full px-2.5 py-0.5 text-xs font-semibold">
            GHc&nbsp;{item.price.toFixed(2)}
          </span>
        </div>
        <div className="p-3 flex flex-col gap-2 flex-1">
          <h4 className="font-serif text-sm leading-snug line-clamp-2">{item.name}</h4>
          <button
            onClick={(e) => { e.preventDefault(); handleAdd(); }}
            className={`tap-target mt-auto w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-300
              ${flash || inCart ? 'bg-emerald-500 text-white' : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20'}`}
          >
            {flash || inCart ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add</>}
          </button>
        </div>
      </div>
    </Link>
  );
}

// ── Detail Page ───────────────────────────────────────────────────────────────
export default function MealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const item = MENU_DATA.find((m) => m.id === id);
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);
  const cartQty = cartItems.find((i) => i.id === id)?.quantity ?? 0;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // Build suggestions from this item's subcategory
  const suggestions = useMemo(
    () => item ? getSuggestions([{ id: item.id, subcategory: item.subcategory, category: item.category }], 4) : [],
    [item]
  );

  if (!item) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-5 gap-6">
        <NavBar />
        <p className="font-serif text-2xl opacity-60">Item not found</p>
        <Link href="/menu" className="inline-flex items-center gap-2 text-sm underline underline-offset-4">
          <ArrowLeft size={16} /> Back to Menu
        </Link>
      </main>
    );
  }

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addItem({
        id: item.id, name: item.name, description: item.description,
        price: item.price, currency: item.currency, category: item.category,
        image: item.image,
      });
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <main className="min-h-screen">
      <NavBar />

      <div className="container mx-auto px-5 md:px-8 pt-24 pb-20">
        <Link href="/menu"
          className="inline-flex items-center gap-2 text-sm opacity-50 hover:opacity-100 transition-opacity mb-8 mt-4"
        >
          <ArrowLeft size={15} /> Back to Menu
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 items-start">
          {/* ── Image ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative aspect-[4/3] md:aspect-square rounded-3xl overflow-hidden bg-[var(--foreground)]/5 md:sticky md:top-24"
          >
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
            <div className="absolute top-4 left-4 bg-[var(--background)]/80 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider">
              {item.subcategory ?? item.category}
            </div>
          </motion.div>

          {/* ── Details ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-6"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.2em] opacity-40 mb-2">{item.category}</p>
              <h1 className="text-3xl md:text-4xl font-serif leading-tight mb-3">{item.name}</h1>
              <div className="flex items-center gap-4">
                <p className="text-2xl font-serif">{item.currency}&nbsp;{item.price.toFixed(2)}</p>
                <LikeButton itemId={item.id} size={22} showCount={true} />
              </div>
            </div>

            <p className="text-base opacity-60 leading-relaxed">{item.description}</p>

            {/* Quantity + Add */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-4 border border-[var(--foreground)]/15 rounded-full px-5 py-2.5">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="opacity-50 hover:opacity-100 transition-opacity">
                  <Minus size={16} />
                </button>
                <span className="font-medium w-6 text-center">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="opacity-50 hover:opacity-100 transition-opacity">
                  <Plus size={16} />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAdd}
                className={`flex-1 tap-target flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-medium tracking-wide uppercase transition-all duration-300
                  ${added
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[var(--foreground)] text-[var(--background)] hover:opacity-90'
                  }`}
              >
                {added
                  ? <><Check size={16} /> Added to Order</>
                  : <><ShoppingBag size={16} /> Add {qty > 1 ? `${qty} ` : ''}to Order — {item.currency}&nbsp;{(item.price * qty).toFixed(2)}</>
                }
              </motion.button>
            </div>

            {cartQty > 0 && (
              <p className="text-xs opacity-50">
                You already have {cartQty} in your cart.
              </p>
            )}

            {/* ── Suggestions ── */}
            {suggestions.length > 0 && (
              <div className="mt-8 pt-8 border-t border-[var(--foreground)]/10">
                <h3 className="font-serif text-xl mb-2">Pair It Perfectly</h3>
                <p className="text-xs opacity-50 mb-5">These go great with {item.name}</p>
                <div className="grid grid-cols-2 gap-3">
                  {suggestions.map((s) => (
                    <SuggestionCard key={s.id} item={s} />
                  ))}
                </div>
              </div>
            )}

            {/* ── Reviews ── */}
            <ReviewSection itemId={item.id} />
          </motion.div>
        </div>
      </div>
    </main>
  );
}
