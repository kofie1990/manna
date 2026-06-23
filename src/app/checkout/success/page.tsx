'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Loader2, ShoppingBag, ArrowRight, Home } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import NavBar from '@/components/Navigation';

function SuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMsg, setErrorMsg] = useState('');
  const clearCart = useCartStore((s) => s.clearCart);
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (!reference || verifiedRef.current) return;
    verifiedRef.current = true;

    fetch('/api/paystack/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          setStatus('success');
          clearCart();
        } else {
          throw new Error(data.error || 'Verification failed');
        }
      })
      .catch((err) => {
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
      });
  }, [reference, clearCart]);

  return (
    <div className="container mx-auto px-5 md:px-8 pt-24 pb-20 flex flex-col items-center justify-center min-h-[80vh]">
      {status === 'verifying' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Loader2 size={48} className="animate-spin mx-auto mb-6 opacity-40" />
          <h1 className="text-2xl font-serif mb-2">Confirming your payment…</h1>
          <p className="text-sm opacity-50">Please wait while we verify with Paystack.</p>
        </motion.div>
      )}

      {status === 'success' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 size={40} className="text-emerald-500" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif mb-3">Order Confirmed!</h1>
          <p className="text-sm opacity-60 leading-relaxed mb-8">
            Thank you for your order. Our kitchen has been notified and will start preparing your meal shortly.
            You&apos;ll receive updates on your order status.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/menu"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium tracking-wide hover:opacity-90 transition-opacity"
            >
              <ShoppingBag size={16} /> Order More
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-[var(--foreground)]/15 text-sm font-medium hover:bg-[var(--foreground)]/5 transition-colors"
            >
              <Home size={16} /> Back to Resort
            </Link>
          </div>

          <p className="text-xs opacity-30 mt-8">
            Reference: {reference}
          </p>
        </motion.div>
      )}

      {status === 'error' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
            <XCircle size={40} className="text-red-500" />
          </div>
          <h1 className="text-3xl font-serif mb-3">Payment Issue</h1>
          <p className="text-sm opacity-60 mb-2">{errorMsg}</p>
          <p className="text-xs opacity-40 mb-8">
            If you were charged, please contact our front desk. Reference: {reference}
          </p>
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium"
          >
            <ArrowRight size={16} /> Try Again
          </Link>
        </motion.div>
      )}
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <main className="min-h-screen">
      <NavBar />
      <Suspense
        fallback={
          <div className="container mx-auto px-5 pt-24 pb-20 flex flex-col items-center justify-center min-h-[80vh]">
            <Loader2 size={48} className="animate-spin opacity-40" />
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </main>
  );
}
