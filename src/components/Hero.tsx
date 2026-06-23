'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative w-full min-h-screen flex items-end md:items-center overflow-hidden pb-12 md:pb-0">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&q=80&w=2070"
          alt="Manna Beach Resort"
          fill
          className="object-cover object-center"
          priority
        />
        {/* Gradient — stronger at bottom on mobile, right side on desktop */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10 md:bg-gradient-to-r md:from-black/60 md:via-black/20 md:to-transparent" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-5 md:px-8 relative z-10 pt-28 md:pt-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-16 w-full">

        {/* Left: Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.25, 0.4, 0, 1] }}
          className="w-full md:max-w-lg"
        >
          <p className="text-white/70 text-xs uppercase tracking-[0.3em] mb-4">
            Saltwater Lifestyle
          </p>
          <h1 className="text-5xl sm:text-6xl md:text-7xl text-white font-serif leading-[0.93] mb-6">
            A New<br />
            Standard of<br />
            <em className="not-italic font-light italic">Leisure.</em>
          </h1>
          <p className="text-white/75 text-base md:text-lg font-light leading-relaxed mb-8 max-w-sm">
            Order food and drinks directly to your cabana, suite, or beach chair — without leaving your spot.
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href="/menu"
              className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-white text-[rgb(21,61,75)] text-sm font-medium uppercase tracking-widest hover:bg-white/90 transition-colors"
            >
              Order Now
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/resort"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/40 text-white text-sm font-medium uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Explore
            </Link>
          </div>
        </motion.div>

        {/* Right: Liquid Glass Panel — hidden on small mobile, shown md+ */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.25, 0.4, 0, 1] }}
          className="hidden md:flex w-full max-w-sm xl:max-w-md h-auto liquid-glass rounded-[32px] p-8 flex-col justify-between gap-8"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-white text-2xl font-serif">Quick Order</h2>
            <span className="bg-white/20 border border-white/20 text-white text-[10px] uppercase tracking-widest px-3 py-1 rounded-full">
              Live Menu
            </span>
          </div>

          <p className="text-white/80 font-light text-base leading-relaxed">
            Skip the walk. Browse our full restaurant and bar menus and have your order delivered directly to you — poolside, beach, or in your room.
          </p>

          <Link
            href="/menu"
            className="inline-flex items-center justify-between gap-4 bg-white text-[rgb(21,61,75)] px-6 py-3.5 rounded-full text-sm font-medium uppercase tracking-widest hover:bg-white/90 transition-colors"
          >
            Browse Menu
            <span className="w-7 h-7 rounded-full bg-[rgb(21,61,75)]/10 flex items-center justify-center">
              <ArrowRight size={14} />
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
