import React, { createContext, useContext, useState, ReactNode } from 'react';
import { toast } from 'sonner';

export interface Coupon {
  code: string;
  discount: number; // percentage
  minOrder: number;
  description: string;
}

const VALID_COUPONS: Coupon[] = [
  { code: 'ARTLERY10', discount: 10, minOrder: 1000, description: '10% off on orders above ₹1,000' },
  { code: 'NEWUSER20', discount: 20, minOrder: 2000, description: '20% off for new users on orders above ₹2,000' },
  { code: 'JEWEL15', discount: 15, minOrder: 1500, description: '15% off on orders above ₹1,500' },
  { code: 'FESTIVE25', discount: 25, minOrder: 5000, description: '25% off on orders above ₹5,000' },
  { code: 'SAVE5', discount: 5, minOrder: 500, description: '5% off on orders above ₹500' },
];

interface CouponContextType {
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string, orderTotal: number) => boolean;
  removeCoupon: () => void;
  getDiscount: (total: number) => number;
  validCoupons: Coupon[];
}

const CouponContext = createContext<CouponContextType | undefined>(undefined);

export const CouponProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const applyCoupon = (code: string, orderTotal: number): boolean => {
    const coupon = VALID_COUPONS.find(c => c.code === code.toUpperCase().trim());
    if (!coupon) { toast.error('Invalid coupon code'); return false; }
    if (orderTotal < coupon.minOrder) {
      toast.error(`Minimum order ₹${coupon.minOrder.toLocaleString('en-IN')} required for this coupon`);
      return false;
    }
    setAppliedCoupon(coupon);
    toast.success(`Coupon applied! ${coupon.discount}% discount`);
    return true;
  };

  const removeCoupon = () => { setAppliedCoupon(null); toast.info('Coupon removed'); };

  const getDiscount = (total: number) => appliedCoupon ? Math.round((total * appliedCoupon.discount) / 100) : 0;

  return (
    <CouponContext.Provider value={{ appliedCoupon, applyCoupon, removeCoupon, getDiscount, validCoupons: VALID_COUPONS }}>
      {children}
    </CouponContext.Provider>
  );
};

export const useCoupon = () => {
  const ctx = useContext(CouponContext);
  if (!ctx) throw new Error('useCoupon must be used within CouponProvider');
  return ctx;
};
