'use client';

import { useDiscountStore } from '@/store/discountStore';

type PriceTagProps = {
  price: number;
  currency?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
};

export default function PriceTag({ price, currency = 'GHc', className = '', size = 'md' }: PriceTagProps) {
  const discount = useDiscountStore((s) => s.getEffectiveDiscount());
  const discountedPrice = useDiscountStore((s) => s.getDiscountedPrice(price));
  const hasDiscount = discount > 0;

  const sizes = {
    sm: { original: 'text-xs', new: 'text-sm', badge: 'text-[9px] px-1.5 py-0.5' },
    md: { original: 'text-sm', new: 'text-lg', badge: 'text-[10px] px-2 py-0.5' },
    lg: { original: 'text-base', new: 'text-2xl', badge: 'text-xs px-2 py-1' },
  };

  const s = sizes[size];

  if (!hasDiscount) {
    return (
      <span className={`font-semibold ${s.new} ${className}`}>
        {currency}&nbsp;{price.toFixed(2)}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 flex-wrap ${className}`}>
      <span className={`line-through opacity-40 ${s.original}`}>
        {currency}&nbsp;{price.toFixed(2)}
      </span>
      <span className={`font-semibold ${s.new}`}>
        {currency}&nbsp;{discountedPrice.toFixed(2)}
      </span>
      <span className={`${s.badge} bg-red-500 text-white rounded-full font-bold`}>
        -{discount}%
      </span>
    </span>
  );
}
