'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, Lock, User, Loader2, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Mode = 'login' | 'signup';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        setSuccess('Check your email to confirm your account, then sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/');
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-5" style={{ background: 'var(--background)' }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/">
            <Image src="/Beach-logo-2-black.png" alt="Manna Beach Resort"
              width={140} height={48} style={{ height: 'auto' }}
              className="w-[140px] object-contain dark:invert" />
          </Link>
        </div>

        <div className="glass-card rounded-3xl p-8">
          {/* Toggle */}
          <div className="flex rounded-xl bg-[var(--foreground)]/8 p-1 mb-6">
            <button
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 rounded-lg text-xs tracking-widest uppercase font-medium transition-all
                ${mode === 'login' ? 'bg-[var(--foreground)] text-[var(--background)] shadow-sm' : 'opacity-50'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 rounded-lg text-xs tracking-widest uppercase font-medium transition-all
                ${mode === 'signup' ? 'bg-[var(--foreground)] text-[var(--background)] shadow-sm' : 'opacity-50'}`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm mb-1.5 opacity-60 flex items-center gap-1.5">
                  <User size={13} /> Full Name
                </label>
                <input
                  type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30"
                />
              </div>
            )}

            <div>
              <label className="block text-sm mb-1.5 opacity-60 flex items-center gap-1.5">
                <Mail size={13} /> Email
              </label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="guest@example.com"
                className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30"
              />
            </div>

            <div>
              <label className="block text-sm mb-1.5 opacity-60 flex items-center gap-1.5">
                <Lock size={13} /> Password
              </label>
              <input
                type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass-card rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30"
              />
            </div>

            {error && <p className="text-red-500 text-sm bg-red-500/10 rounded-xl px-3 py-2">{error}</p>}
            {success && <p className="text-emerald-600 text-sm bg-emerald-500/10 rounded-xl px-3 py-2">{success}</p>}

            <button
              type="submit" disabled={loading}
              className="w-full tap-target flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[var(--foreground)] text-[var(--background)] text-sm font-medium tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm opacity-40 hover:opacity-100 transition-opacity">
            <ArrowLeft size={14} /> Back to resort
          </Link>
        </div>
      </div>
    </main>
  );
}
