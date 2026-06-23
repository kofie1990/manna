'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check } from 'lucide-react';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { MENU_DATA, CATEGORIES, MenuItem } from '@/lib/menuData';
import PriceTag from './PriceTag';
import LikeButton from './LikeButton';

// ── Add Button ────────────────────────────────────────────────────────────────
function AddButton({ item }: { item: MenuItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const qty = useCartStore((s) => s.items.find((i) => i.id === item.id)?.quantity ?? 0);
  const [flash, setFlash] = useState(false);

  const handleAdd = () => {
    addItem({
      id: item.id, name: item.name, description: item.description,
      price: item.price, currency: item.currency, category: item.category,
      image: item.image,
    });
    setFlash(true);
    setTimeout(() => setFlash(false), 900);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={handleAdd}
      aria-label={`Add ${item.name} to order`}
      className={`tap-target w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-medium tracking-wide transition-all duration-300
        ${flash
          ? 'bg-emerald-500 text-white'
          : qty > 0
          ? 'bg-[var(--foreground)] text-[var(--background)]'
          : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20 active:bg-[var(--foreground)]/30'
        }`}
    >
      {flash ? <><Check size={15} strokeWidth={2.5} /> Added</> :
       qty > 0 ? <><Plus size={15} /> Add Another <span className="opacity-60">({qty})</span></> :
       <><Plus size={15} /> Add to Order</>}
    </motion.button>
  );
}

// ── Menu Card — luxury atelier layout ────────────────────────────────────────
function MenuCard({ item }: { item: MenuItem }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.4, 0, 1] }}
      className="group flex flex-col overflow-hidden rounded-2xl glass-card"
    >
      {/* Image — tall portrait crop for atelier feel */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[var(--foreground)]/5">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Price badge */}
        <div className="absolute top-3 right-3 bg-[var(--background)]/90 backdrop-blur-md rounded-full px-3 py-1 shadow-sm">
          <PriceTag price={item.price} currency={item.currency} size="sm" />
        </div>
        {/* Like button */}
        <div className="absolute top-3 left-3">
          <div className="bg-[var(--background)]/90 backdrop-blur-md rounded-full p-1.5 shadow-sm">
            <LikeButton itemId={item.id} size={16} showCount={true} />
          </div>
        </div>
        {/* Subtle gradient at bottom for text legibility */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div>
          <h3 className="font-serif text-base leading-snug">{item.name}</h3>
          <p className="text-sm opacity-55 leading-relaxed mt-1.5 line-clamp-2">
            {item.description}
          </p>
        </div>
        <div className="mt-auto pt-1">
          <AddButton item={item} />
        </div>
      </div>
    </motion.article>
  );
}

// ── Main MenuGrid ─────────────────────────────────────────────────────────────
export default function MenuGrid() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(
    () => activeCategory === 'All' ? MENU_DATA : MENU_DATA.filter((i) => i.category === activeCategory),
    [activeCategory]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filtered) {
      const key = item.subcategory ?? item.category;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return map;
  }, [filtered]);

  return (
    <div className="w-full">
      {/* Sticky category tabs */}
      <div className="sticky top-[64px] z-30 -mx-5 md:-mx-8 px-5 md:px-8 py-3 mb-8"
        style={{ background: 'var(--background)' }}
      >
        <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`tap-target flex-shrink-0 px-5 py-2 rounded-full text-xs tracking-widest uppercase font-medium transition-all duration-200
                ${activeCategory === cat
                  ? 'bg-[var(--foreground)] text-[var(--background)] shadow-md scale-105'
                  : 'bg-[var(--foreground)]/10 hover:bg-[var(--foreground)]/20'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped sections */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-12"
        >
          {Array.from(grouped.entries()).map(([subcategory, items]) => (
            <section key={subcategory}>
              <div className="flex items-baseline gap-3 mb-5 pb-3 border-b border-[var(--foreground)]/10">
                <h2 className="text-xl font-serif">{subcategory}</h2>
                <span className="text-xs opacity-40 uppercase tracking-widest">{items.length} items</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
