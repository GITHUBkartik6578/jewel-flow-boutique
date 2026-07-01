import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from './CartContext';

interface RecentlyViewedContextType {
  recentItems: Product[];
  addToRecent: (product: Product) => void;
  clearRecent: () => void;
}

const RecentlyViewedContext = createContext<RecentlyViewedContextType | undefined>(undefined);

export const RecentlyViewedProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [recentItems, setRecentItems] = useState<Product[]>(() => {
    try { const s = localStorage.getItem('artlery_recent'); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  useEffect(() => { localStorage.setItem('artlery_recent', JSON.stringify(recentItems)); }, [recentItems]);

  const addToRecent = (product: Product) => {
    setRecentItems(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      return [product, ...filtered].slice(0, 8);
    });
  };

  const clearRecent = () => setRecentItems([]);

  return <RecentlyViewedContext.Provider value={{ recentItems, addToRecent, clearRecent }}>{children}</RecentlyViewedContext.Provider>;
};

export const useRecentlyViewed = () => {
  const ctx = useContext(RecentlyViewedContext);
  if (!ctx) throw new Error('useRecentlyViewed must be used within RecentlyViewedProvider');
  return ctx;
};
