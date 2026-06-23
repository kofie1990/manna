'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ShoppingBag, Menu, X, User, LogOut } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuth } from '@/hooks/useAuth';
import CartDrawer from './CartDrawer';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/experiences', label: 'Experiences' },
  { href: '/resort', label: 'The Resort' },
];

export default function Navigation() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartItems = useCartStore((s) => s.items);
  const cartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);
  const { user, loading: authLoading, signOut } = useAuth();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (latest > prev && latest > 120 && !mobileOpen) setHidden(true);
    else setHidden(false);
    setScrolled(latest > 40);
  });

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      {/* ── Main Header ── */}
      <motion.header
        variants={{ visible: { y: 0 }, hidden: { y: '-100%' } }}
        animate={hidden ? 'hidden' : 'visible'}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'py-2' : 'py-3 md:py-5'}`}
      >
        <div className={`absolute inset-0 -z-10 transition-all duration-500 ${scrolled ? 'glass' : ''}`} />

        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="relative flex-shrink-0" onClick={() => setMobileOpen(false)}>
            <Image
              src="/Beach-logo-2-black.png"
              alt="Manna Beach Resort"
              width={120}
              height={40}
              style={{ height: 'auto' }}
              className="w-[120px] object-contain dark:invert"
              priority
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm uppercase tracking-widest font-medium">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:opacity-60 transition-opacity"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Account — desktop only */}
            {!authLoading && (
              <Link
                href={user ? '/account' : '/auth'}
                className="hidden md:flex tap-target items-center gap-2 hover:opacity-70 transition-opacity"
              >
                <User size={20} strokeWidth={1.5} />
                <span className="text-sm">{user ? 'Account' : 'Sign In'}</span>
              </Link>
            )}

            {/* Cart */}
            <button
              aria-label={`Cart — ${cartCount} items`}
              onClick={() => setIsCartOpen(true)}
              className="tap-target relative hover:opacity-70 transition-opacity"
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1.5 bg-[var(--foreground)] text-[var(--background)] text-[10px] min-w-[18px] h-[18px] rounded-full flex items-center justify-center font-bold px-1"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Hamburger — mobile only */}
            <button
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden tap-target hover:opacity-70 transition-opacity"
            >
              {mobileOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
            />

            {/* Panel */}
            <motion.nav
              key="mobile-nav"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.38 }}
              className="fixed top-0 right-0 z-40 h-full w-72 md:hidden flex flex-col"
              style={{ background: 'var(--background)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--foreground)]/10">
                <Image
                  src="/Beach-logo-2-black.png"
                  alt="Manna Beach Resort"
                  width={100}
                  height={34}
                  style={{ height: 'auto' }}
                  className="w-[100px] object-contain dark:invert"
                />
                <button
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="tap-target hover:opacity-70 transition-opacity"
                >
                  <X size={22} strokeWidth={1.5} />
                </button>
              </div>

              {/* Links */}
              <div className="flex-1 overflow-y-auto px-6 py-8 space-y-2">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.25 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-4 text-2xl font-serif border-b border-[var(--foreground)]/10 hover:opacity-60 transition-opacity"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Auth + CTA at bottom */}
              <div className="px-6 py-8 space-y-3">
                {!authLoading && (
                  user ? (
                    <>
                      <Link
                        href="/account"
                        onClick={() => setMobileOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-full border border-[var(--foreground)]/15 text-sm uppercase tracking-widest font-medium hover:opacity-70 transition-opacity"
                      >
                        <User size={16} /> My Account
                      </Link>
                      <button
                        onClick={() => { signOut(); setMobileOpen(false); }}
                        className="w-full flex items-center justify-center gap-2 py-3 text-sm opacity-40 hover:opacity-100 transition-opacity"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/auth"
                      onClick={() => setMobileOpen(false)}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-full border border-[var(--foreground)]/15 text-sm uppercase tracking-widest font-medium hover:opacity-70 transition-opacity"
                    >
                      <User size={16} /> Sign In
                    </Link>
                  )
                )}
                <Link
                  href="/menu"
                  onClick={() => setMobileOpen(false)}
                  className="w-full flex items-center justify-center py-4 rounded-full bg-[var(--foreground)] text-[var(--background)] text-sm uppercase tracking-widest font-medium hover:opacity-90 transition-opacity"
                >
                  Order Now
                </Link>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
