'use client';

import { useState, useEffect } from 'react';
import { Star, Send, User, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

type Review = {
  id: string;
  created_at: string;
  user_id: string;
  rating: number;
  comment: string;
  profiles?: {
    full_name: string;
    avatar_url: string;
  };
};

export default function ReviewSection({ itemId }: { itemId: string }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  const fetchReviews = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select('*, profiles(full_name, avatar_url)')
      .eq('item_id', itemId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setReviews(data as any);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, [itemId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      window.location.href = '/auth';
      return;
    }
    if (!comment.trim()) return;

    setSubmitting(true);
    const { error } = await supabase.from('reviews').upsert({
      user_id: user.id,
      item_id: itemId,
      rating,
      comment: comment.trim(),
    });

    if (!error) {
      setComment('');
      setRating(5);
      fetchReviews();
    }
    setSubmitting(true);
    // Refresh reviews
    await fetchReviews();
    setSubmitting(false);
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete your review?')) return;
    const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
    if (!error) {
      fetchReviews();
    }
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="mt-12 pt-12 border-t border-[var(--foreground)]/10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h3 className="font-serif text-2xl mb-1">Guest Reviews</h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-amber-500">
              <Star size={16} fill="currentColor" />
              <span className="font-bold">{averageRating}</span>
            </div>
            <span className="text-sm opacity-40">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Review Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 mb-10">
          <p className="text-sm font-medium mb-4">Share your experience</p>
          <div className="flex items-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onMouseEnter={() => setHoverRating(s)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(s)}
                className="transition-transform active:scale-90"
              >
                <Star
                  size={24}
                  className={s <= (hoverRating || rating) ? 'text-amber-500' : 'text-gray-300 dark:text-gray-700'}
                  fill={s <= (hoverRating || rating) ? 'currentColor' : 'none'}
                />
              </button>
            ))}
          </div>
          <div className="relative">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you think of this meal?"
              className="w-full glass-card rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--foreground)]/30 bg-transparent placeholder:opacity-30 resize-none min-h-[100px]"
              required
            />
            <button
              type="submit"
              disabled={submitting || !comment.trim()}
              className="absolute bottom-3 right-3 tap-target flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--foreground)] text-[var(--background)] text-xs font-medium tracking-wide uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Post
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-card rounded-2xl p-6 mb-10 text-center">
          <p className="text-sm opacity-60 mb-4">Please sign in to leave a review</p>
          <Link href="/auth" className="inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4">
            Sign In <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-10 opacity-40">
            <Loader2 size={24} className="animate-spin" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-center py-10 opacity-30 text-sm italic">No reviews yet. Be the first to share your thoughts!</p>
        ) : (
          reviews.map((rev) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--foreground)]/10 flex items-center justify-center overflow-hidden">
                    {rev.profiles?.avatar_url ? (
                      <img src={rev.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <User size={18} className="opacity-40" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{rev.profiles?.full_name || 'Guest User'}</p>
                    <div className="flex items-center gap-1 text-amber-500 mt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={12} fill={i < rev.rating ? 'currentColor' : 'none'} className={i < rev.rating ? 'text-amber-500' : 'text-gray-300 dark:text-gray-700'} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] opacity-30 uppercase tracking-widest">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </span>
                  {user?.id === rev.user_id && (
                    <button
                      onClick={() => handleDelete(rev.id)}
                      className="text-red-500/40 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-4 text-sm opacity-70 leading-relaxed italic">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

// Sub-components used above but missing imports
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
