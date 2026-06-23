'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { useDiscountStore } from '@/store/discountStore';

type CartDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, total } = useCartStore();
  const getDiscountedPrice = useDiscountStore((s) => s.getDiscountedPrice);
  const discount = useDiscountStore((s) => s.getEffectiveDiscount());

  const discountedTotal = items.reduce(
    (acc, item) => acc + getDiscountedPrice(item.price) * item.quantity,
    0
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.38 }}
            className="fixed top-0 right-0 z-[70] h-full w-full md:max-w-md flex flex-col"
            style={{ background: 'var(--background)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-5 border-b border-[var(--foreground)]/10">
              <h2 className="text-xl font-serif flex items-center gap-2">
                <ShoppingBag size={20} strokeWidth={1.5} />
                Your Order
              </h2>
              <button onClick={onClose} aria-label="Close cart"
                className="tap-target hover:opacity-60 transition-opacity">
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>

            {/* Item list */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-4 opacity-50">
                  <ShoppingBag size={52} strokeWidth={1} />
                  <p className="font-serif text-lg">Your cart is empty</p>
                  <button onClick={onClose} className="text-sm underline underline-offset-4">
                    Browse the menu
                  </button>
                </div>
              ) : (
                items.map((item) => {
                  const unitPrice = getDiscountedPrice(item.price);
                  const hasItemDiscount = discount > 0;

                  return (
                    <div key={item.id} className="glass-card rounded-2xl p-4 flex gap-3">
                      {/* Image thumbnail */}
                      {item.image ? (
                        <Link href={`/menu/${item.id}`} onClick={onClose}
                          className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-[var(--foreground)]/5">
                          <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                        </Link>
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-[var(--foreground)]/8 flex items-center justify-center flex-shrink-0">
                          <ShoppingBag size={18} className="opacity-40" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <Link href={`/menu/${item.id}`} onClick={onClose}
                          className="font-medium text-sm leading-snug line-clamp-1 hover:underline block">
                          {item.name}
                        </Link>
                        <div className="mt-0.5">
                          {hasItemDiscount ? (
                            <span className="text-sm">
                              <span className="line-through opacity-40 mr-1.5">GHc&nbsp;{item.price.toFixed(2)}</span>
                              <span className="font-semibold">GHc&nbsp;{unitPrice.toFixed(2)}</span>
                            </span>
                          ) : (
                            <span className="text-sm opacity-50">GHc&nbsp;{item.price.toFixed(2)}</span>
                          )}
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-3 border border-[var(--foreground)]/20 rounded-full px-3 py-1.5">
                            <button
                              aria-label="Decrease quantity"
                              onClick={() => {
                                if (item.quantity > 1) updateQuantity(item.id, item.quantity - 1);
                                else removeItem(item.id);
                              }}
                              className="opacity-60 hover:opacity-100 transition-opacity"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="text-sm font-medium w-5 text-center">{item.quantity}</span>
                            <button
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="opacity-60 hover:opacity-100 transition-opacity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="font-semibold text-sm">
                            GHc&nbsp;{(unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div
                className="px-5 py-6 border-t border-[var(--foreground)]/10"
                style={{ background: 'var(--background)' }}
              >
                {discount > 0 && (
                  <div className="flex items-center justify-between mb-2 text-sm">
                    <span className="opacity-50">Subtotal</span>
                    <span className="line-through opacity-40">GHc&nbsp;{total().toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between mb-5">
                  <span className="text-sm opacity-60 uppercase tracking-wider flex items-center gap-2">
                    Total
                    {discount > 0 && (
                      <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                        -{discount}%
                      </span>
                    )}
                  </span>
                  <span className="text-2xl font-serif">GHc&nbsp;{discountedTotal.toFixed(2)}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium tracking-wide uppercase hover:opacity-90 transition-opacity"
                >
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
