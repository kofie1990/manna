'use client';

import { useEffect } from 'react';
import { useDiscountStore } from '@/store/discountStore';

/**
 * Drop this in layout.tsx to auto-fetch the global discount on mount.
 */
export default function DiscountLoader() {
  const setGlobalDiscount = useDiscountStore((s) => s.setGlobalDiscount);

  useEffect(() => {
    fetch('/api/admin/discount')
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.globalDiscount === 'number') {
          setGlobalDiscount(data.globalDiscount);
        }
      })
      .catch(() => {});
  }, [setGlobalDiscount]);

  return null;
}
