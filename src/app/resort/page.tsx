'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Phone, Mail, Wifi, UtensilsCrossed, Waves, Car, Shield, Clock } from 'lucide-react';
import NavBar from '@/components/Navigation';

const AMENITIES = [
  { icon: <Wifi size={22} />, title: 'Free Wi-Fi', desc: 'High-speed internet throughout the resort' },
  { icon: <UtensilsCrossed size={22} />, title: 'Fine Dining', desc: 'Three restaurants and two bars' },
  { icon: <Waves size={22} />, title: 'Private Beach', desc: 'Direct access to pristine golden sands' },
  { icon: <Car size={22} />, title: 'Valet Parking', desc: 'Complimentary secure parking' },
  { icon: <Shield size={22} />, title: '24/7 Security', desc: 'Round-the-clock safety and surveillance' },
  { icon: <Clock size={22} />, title: 'Room Service', desc: 'Order from your room anytime, day or night' },
];

const GALLERY = [
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&q=80&w=800',
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' as const },
  transition: { duration: 0.6, ease: [0.25, 0.4, 0, 1] as const },
};

export default function ResortPage() {
  return (
    <main className="min-h-screen">
      <NavBar />

      {/* Hero */}
      <section className="relative h-[65vh] md:h-[75vh] flex items-end overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&q=80&w=2070"
          alt="Manna Beach Resort aerial view"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative z-10 container mx-auto px-5 md:px-8 pb-12 md:pb-16">
          <motion.div {...fadeUp}>
            <p className="text-white/60 text-xs uppercase tracking-[0.3em] mb-3">Welcome To</p>
            <h1 className="text-4xl md:text-6xl font-serif text-white leading-tight">
              Manna Beach <em className="not-italic italic font-light">Resort</em>
            </h1>
            <p className="text-white/70 text-base md:text-lg mt-4 max-w-lg leading-relaxed">
              Where the ocean meets elegance. A luxury coastal escape designed for those who appreciate the finer things in life.
            </p>
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
          <motion.div {...fadeUp}>
            <p className="text-xs uppercase tracking-[0.3em] opacity-40 mb-3">Our Story</p>
            <h2 className="text-3xl md:text-4xl font-serif leading-tight mb-6">
              A Haven of <em className="not-italic italic font-light">Tranquility</em>
            </h2>
            <div className="space-y-4 text-sm opacity-60 leading-relaxed">
              <p>
                Nestled along Ghana&apos;s most stunning stretch of coastline, Manna Beach Resort offers an unparalleled retreat from the everyday. Our 30-acre property combines contemporary luxury with the warmth and vibrancy of West African hospitality.
              </p>
              <p>
                From our infinity pool overlooking the Atlantic to our farm-to-table restaurant serving the freshest local cuisine, every detail has been curated to create moments of genuine delight.
              </p>
              <p>
                Whether you&apos;re here for a romantic getaway, a family celebration, or a corporate retreat, Manna Beach Resort is your canvas for unforgettable memories.
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative aspect-[4/5] rounded-3xl overflow-hidden"
          >
            <Image
              src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&q=80&w=800"
              alt="Resort interior"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </motion.div>
        </div>
      </section>

      {/* Amenities */}
      <section className="py-20 md:py-28 px-5 md:px-8" style={{ background: 'rgb(21,61,75)' }}>
        <div className="container mx-auto">
          <motion.div {...fadeUp} className="text-center mb-14">
            <p className="text-white/40 text-xs uppercase tracking-[0.3em] mb-3">What We Offer</p>
            <h2 className="text-3xl md:text-5xl font-serif text-white">
              Resort <em className="not-italic italic font-light">Amenities</em>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {AMENITIES.map((a, i) => (
              <motion.div
                key={a.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 md:p-8 text-center"
              >
                <div className="text-white/60 flex justify-center mb-4">{a.icon}</div>
                <h3 className="text-white font-serif text-base mb-1">{a.title}</h3>
                <p className="text-white/40 text-xs leading-relaxed">{a.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="container mx-auto">
          <motion.div {...fadeUp} className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.3em] opacity-40 mb-3">Visual Tour</p>
            <h2 className="text-3xl md:text-5xl font-serif">
              The <em className="not-italic italic font-light">Gallery</em>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {GALLERY.map((src, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className={`relative overflow-hidden rounded-2xl ${i === 0 ? 'md:row-span-2 aspect-[3/4]' : 'aspect-square'}`}
              >
                <Image
                  src={src}
                  alt={`Resort gallery ${i + 1}`}
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / Location */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="container mx-auto">
          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Map */}
              <div className="relative aspect-video md:aspect-auto min-h-[300px]">
                <iframe
                  title="Resort Location"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-0.03,5.55,0.02,5.59&layer=mapnik&marker=5.57,-0.005"
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>

              {/* Info */}
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <p className="text-xs uppercase tracking-[0.3em] opacity-40 mb-3">Visit Us</p>
                <h2 className="text-2xl md:text-3xl font-serif mb-8">
                  Get in <em className="not-italic italic font-light">Touch</em>
                </h2>

                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="opacity-40 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm opacity-50">Beach Road, Tema, Greater Accra, Ghana</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone size={18} className="opacity-40 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm opacity-50">+233 (0) 24 000 0000</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail size={18} className="opacity-40 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm opacity-50">hello@mannabeachresort.com</p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/menu"
                  className="mt-8 inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium tracking-widest uppercase hover:opacity-90 transition-opacity"
                >
                  Order Now <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
