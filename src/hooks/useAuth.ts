'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

// ── Singleton auth state ─────────────────────────────────────────────────────
// Only ONE listener across the entire app — prevents lock contention.

let currentUser: User | null = null;
let isLoading = true;
let listeners = new Set<() => void>();
let initialized = false;

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function notify() {
  listeners.forEach((cb) => cb());
}

function initAuth() {
  if (initialized) return;
  initialized = true;

  // Single getUser call
  supabase.auth.getUser().then(({ data }) => {
    currentUser = data.user;
    isLoading = false;
    notify();
  });

  // Single onAuthStateChange listener
  supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user ?? null;
    isLoading = false;
    notify();
  });
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useAuth() {
  // Initialize on first use (client-side only)
  const [didInit, setDidInit] = useState(false);

  useEffect(() => {
    if (!didInit) {
      initAuth();
      setDidInit(true);
    }
  }, [didInit]);

  const user = useSyncExternalStore(
    subscribe,
    () => currentUser,
    () => null // server snapshot
  );

  const loading = useSyncExternalStore(
    subscribe,
    () => isLoading,
    () => true // server snapshot
  );

  const signOut = async () => {
    await supabase.auth.signOut();
    currentUser = null;
    notify();
  };

  return { user, loading, signOut };
}
