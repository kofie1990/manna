'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingBag, Check, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { MENU_DATA, MenuItem } from '@/lib/menuData';
import LikeButton from './LikeButton';

// Hand-picked hero items — one from each major category
const FEATURED_IDS = ['bg1', 'pa3', 'sf3', 'pz3', 'gr1', 'pl2', 'sl2', 'ds3'];

function FeaturedCard({ item }: { item: MenuItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const inCart = useCartStore((s) => s.items.some((i) => i.id === item.id));
  const [flash, setFlash] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();           // don't navigate when clicking cart icon
    e.stopPropagation();
    addItem({
      id: item.id, name: item.name, description: item.description,
      price: item.price, currency: item.currency, category: item.category,
      image: item.image,
    });
    setFlash(true);
    setTimeout(() => setFlash(false), 1200);
  };

  return (
    <Link href={`/menu/${item.id}`} className="block group">
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5, ease: [0.25, 0.4, 0, 1] }}
        className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer"
      >
        {/* Full image */}
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Like button — top left */}
        <div className="absolute top-3 left-3 z-20">
          <div className="bg-black/40 backdrop-blur-md rounded-full p-1.5">
            <LikeButton itemId={item.id} size={16} showCount={true} className="text-white" />
          </div>
        </div>

        {/* Cart icon — appears on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleAdd}
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-md transition-colors duration-300
              ${flash || inCart
                ? 'bg-emerald-500 text-white'
                : 'bg-white/90 text-[rgb(21,61,75)] hover:bg-white'
              }`}
          >
            {flash || inCart ? <Check size={22} /> : <ShoppingBag size={20} strokeWidth={1.5} />}
          </motion.button>
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-0 inset-x-0 p-4 z-10">
          <p className="text-white/60 text-[10px] uppercase tracking-[0.2em] mb-1">{item.subcategory ?? item.category}</p>
          <h3 className="text-white font-serif text-lg leading-snug line-clamp-2">{item.name}</h3>
          <p className="text-white/90 text-sm font-semibold mt-1">{item.currency}&nbsp;{item.price.toFixed(2)}</p>
        </div>
      </motion.article>
    </Link>
  );
}

export default function FeaturedMenu() {
  const featured = useMemo(
    () => FEATURED_IDS.map((id) => MENU_DATA.find((m) => m.id === id)!).filter(Boolean),
    []
  );

  return (
    <section className="py-20 md:py-32 px-5 md:px-8">
      <div className="container mx-auto">
        {/* Section header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] opacity-40 mb-3">From Our Kitchen</p>
            <h2 className="text-3xl md:text-5xl font-serif leading-tight">
              Guest <em className="not-italic italic font-light">Favourites</em>
            </h2>
          </div>
          <Link
            href="/menu"
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium uppercase tracking-widest opacity-60 hover:opacity-100 transition-opacity"
          >
            Full Menu <ArrowRight size={15} />
          </Link>
        </div>

        {/* Grid — 2 cols mobile, 4 cols desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {featured.map((item) => (
            <FeaturedCard key={item.id} item={item} />
          ))}
        </div>

        {/* Mobile CTA */}
        <div className="mt-8 sm:hidden">
          <Link
            href="/menu"
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium tracking-widest uppercase"
          >
            View Full Menu <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
