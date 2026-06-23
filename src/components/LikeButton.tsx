'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

type LikeButtonProps = {
  itemId: string;
  size?: number;
  showCount?: boolean;
  className?: string;
};

export default function LikeButton({ itemId, size = 18, showCount = true, className = '' }: LikeButtonProps) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [animating, setAnimating] = useState(false);

  // Fetch like count + user like status
  useEffect(() => {
    // Get total count
    supabase
      .from('likes')
      .select('id', { count: 'exact', head: true })
      .eq('item_id', itemId)
      .then(({ count: c }) => {
        if (typeof c === 'number') setCount(c);
      });

    // Check if current user liked
    if (user) {
      supabase
        .from('likes')
        .select('id')
        .eq('item_id', itemId)
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          setLiked(!!data);
        });
    }
  }, [itemId, user]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      // Redirect to auth if not logged in
      window.location.href = '/auth';
      return;
    }

    setAnimating(true);
    setTimeout(() => setAnimating(false), 400);

    if (liked) {
      setLiked(false);
      setCount((c) => Math.max(0, c - 1));
      await supabase.from('likes').delete().eq('user_id', user.id).eq('item_id', itemId);
    } else {
      setLiked(true);
      setCount((c) => c + 1);
      await supabase.from('likes').insert({ user_id: user.id, item_id: itemId });
    }
  };

  return (
    <button
      onClick={handleToggle}
      aria-label={liked ? 'Unlike' : 'Like'}
      className={`tap-target flex items-center gap-1.5 transition-all ${className}`}
    >
      <Heart
        size={size}
        fill={liked ? 'currentColor' : 'none'}
        className={`transition-all duration-300 ${liked ? 'text-red-500' : 'opacity-50 hover:opacity-100'}
          ${animating ? 'scale-125' : 'scale-100'}`}
      />
      {showCount && count > 0 && (
        <span className={`text-xs font-medium ${liked ? 'text-red-500' : 'opacity-40'}`}>
          {count}
        </span>
      )}
    </button>
  );
}
