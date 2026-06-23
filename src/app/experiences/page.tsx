'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Waves, Sun, Music, Sparkles, Compass, Palette } from 'lucide-react';
import NavBar from '@/components/Navigation';

const EXPERIENCES = [
  {
    title: 'Sunset Cruise',
    description: 'Sail along the golden coastline as the sun dips below the horizon. Includes champagne, canapés, and live acoustic music.',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=1200',
    icon: <Waves size={20} />,
    tag: 'Signature',
  },
  {
    title: 'Beach Bonfire Night',
    description: 'Gather under the stars with a curated bonfire dinner, storytelling, and a live band playing island rhythms.',
    image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&q=80&w=1200',
    icon: <Sun size={20} />,
    tag: 'Evening',
  },
  {
    title: 'Live Music Saturdays',
    description: 'Every Saturday, enjoy world-class musicians performing jazz, afrobeats, and highlife by the poolside lounge.',
    image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=1200',
    icon: <Music size={20} />,
    tag: 'Weekly',
  },
  {
    title: 'Spa & Wellness Retreat',
    description: 'A full day of rejuvenation — hot stone massage, aromatherapy, facial treatments, and herbal steam baths.',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=1200',
    icon: <Sparkles size={20} />,
    tag: 'Wellness',
  },
  {
    title: 'Guided Nature Walk',
    description: 'Explore the resort\'s lush tropical gardens and mangrove trails with our resident naturalist.',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=1200',
    icon: <Compass size={20} />,
    tag: 'Adventure',
  },
  {
    title: 'Art & Craft Workshop',
    description: 'Learn batik dyeing, pottery, and local craft-making in our open-air studio overlooking the ocean.',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=1200',
    icon: <Palette size={20} />,
    tag: 'Creative',
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' as const },
  transition: { duration: 0.6, ease: [0.25, 0.4, 0, 1] as const },
};

export default function ExperiencesPage() {
  return (
    <main className="min-h-screen">
      <NavBar />

      {/* Hero */}
      <section className="relative h-[60vh] md:h-[70vh] flex items-end overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2070"
          alt="Beach experiences"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative z-10 container mx-auto px-5 md:px-8 pb-12 md:pb-16">
          <motion.div {...fadeUp}>
            <p className="text-white/60 text-xs uppercase tracking-[0.3em] mb-3">Curated For You</p>
            <h1 className="text-4xl md:text-6xl font-serif text-white leading-tight">
              Resort <em className="not-italic italic font-light">Experiences</em>
            </h1>
            <p className="text-white/70 text-base md:text-lg mt-4 max-w-lg leading-relaxed">
              Immerse yourself in moments crafted to inspire, relax, and delight. Every experience is designed with your comfort in mind.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Experience Grid */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {EXPERIENCES.map((exp, i) => (
              <motion.article
                key={exp.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group glass-card rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={exp.image}
                    alt={exp.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-[rgb(21,61,75)] rounded-full px-3 py-1 text-[10px] uppercase tracking-widest font-bold">
                    {exp.tag}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1 gap-3">
                  <div className="flex items-center gap-2.5 opacity-60">
                    {exp.icon}
                    <h3 className="font-serif text-xl">{exp.title}</h3>
                  </div>
                  <p className="text-sm opacity-55 leading-relaxed flex-1">{exp.description}</p>
                  <button className="mt-2 w-full tap-target flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-[var(--foreground)]/15 text-xs font-medium uppercase tracking-widest hover:bg-[var(--foreground)]/5 transition-colors">
                    Enquire <ArrowRight size={14} />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-5 md:px-8">
        <div className="container mx-auto">
          <motion.div
            {...fadeUp}
            className="relative rounded-3xl overflow-hidden"
          >
            <Image
              src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=2070"
              alt="Pool"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[rgb(21,61,75)]/70 backdrop-blur-sm" />
            <div className="relative z-10 text-center py-16 md:py-24 px-8">
              <h2 className="text-3xl md:text-5xl font-serif text-white mb-4">
                Want a <em className="not-italic italic font-light">Private</em> Experience?
              </h2>
              <p className="text-white/70 text-sm md:text-base max-w-md mx-auto mb-8">
                We curate bespoke experiences for private groups, celebrations, and corporate retreats. Speak with our concierge.
              </p>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-[rgb(21,61,75)] text-sm font-medium tracking-widest uppercase hover:bg-white/90 transition-colors"
              >
                Contact Concierge <ArrowRight size={15} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
