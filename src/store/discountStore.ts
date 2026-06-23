import { create } from 'zustand';

export type Discount = {
  id: string;
  type: 'global' | 'coupon';
  percentage: number;
  code?: string;
  active: boolean;
};

type DiscountState = {
  globalDiscount: number;         // 0–100
  appliedCoupon: Discount | null;
  setCoupon: (coupon: Discount | null) => void;
  setGlobalDiscount: (pct: number) => void;
  getEffectiveDiscount: () => number;
  getDiscountedPrice: (price: number) => number;
};

export const useDiscountStore = create<DiscountState>((set, get) => ({
  globalDiscount: 0,
  appliedCoupon: null,

  setGlobalDiscount: (pct) => set({ globalDiscount: pct }),
  setCoupon: (coupon) => set({ appliedCoupon: coupon }),

  getEffectiveDiscount: () => {
    const { globalDiscount, appliedCoupon } = get();
    // Use the higher of global or coupon discount
    return Math.max(globalDiscount, appliedCoupon?.percentage ?? 0);
  },

  getDiscountedPrice: (price: number) => {
    const discount = get().getEffectiveDiscount();
    if (discount <= 0) return price;
    return Math.round(price * (1 - discount / 100) * 100) / 100;
  },
}));
