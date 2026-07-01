import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

interface ReviewContextType {
  getReviews: (productId: string) => Review[];
  addReview: (productId: string, userId: string, userName: string, rating: number, comment: string) => void;
  hasReviewed: (productId: string, userId: string) => boolean;
  getAverageRating: (productId: string) => number;
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined);

// Seed some reviews for demo
const SEED_REVIEWS: Review[] = [
  { id: 'r1', productId: '2', userId: 'demo1', userName: 'Priya S.', rating: 5, comment: 'Absolutely stunning piece! The quality is exceptional and it arrived beautifully packaged.', date: '2024-11-20', verified: true },
  { id: 'r2', productId: '2', userId: 'demo2', userName: 'Anita M.', rating: 4, comment: 'Beautiful necklace, exactly as shown in pictures. Delivery was quick too!', date: '2024-11-15', verified: true },
  { id: 'r3', productId: '3', userId: 'demo3', userName: 'Kavya R.', rating: 5, comment: 'Got this as a gift for my mom. She absolutely loves it. Great craftsmanship!', date: '2024-12-01', verified: true },
  { id: 'r4', productId: '4', userId: 'demo4', userName: 'Meera T.', rating: 5, comment: 'The ring is even more beautiful in person. Worth every penny!', date: '2024-11-28', verified: true },
  { id: 'r5', productId: '4', userId: 'demo5', userName: 'Sonal P.', rating: 4, comment: 'Lovely design, my partner was thrilled. Sizing was perfect.', date: '2024-11-10', verified: true },
  { id: 'r6', productId: '5', userId: 'demo6', userName: 'Ritu K.', rating: 5, comment: 'Bold and chic! Makes a great statement piece. Very happy with the purchase.', date: '2024-10-30', verified: true },
  { id: 'r7', productId: '8', userId: 'demo7', userName: 'Nisha V.', rating: 4, comment: 'Classic and elegant. Goes with everything!', date: '2024-12-05', verified: true },
];

export const ReviewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('artlery_reviews');
      return saved ? JSON.parse(saved) : SEED_REVIEWS;
    } catch { return SEED_REVIEWS; }
  });

  useEffect(() => {
    localStorage.setItem('artlery_reviews', JSON.stringify(reviews));
  }, [reviews]);

  const getReviews = (productId: string) => reviews.filter(r => r.productId === productId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const addReview = (productId: string, userId: string, userName: string, rating: number, comment: string) => {
    const newReview: Review = {
      id: `r_${Date.now()}`, productId, userId, userName, rating, comment,
      date: new Date().toISOString().split('T')[0], verified: true
    };
    setReviews(prev => [newReview, ...prev]);
  };

  const hasReviewed = (productId: string, userId: string) => reviews.some(r => r.productId === productId && r.userId === userId);

  const getAverageRating = (productId: string) => {
    const pr = reviews.filter(r => r.productId === productId);
    if (!pr.length) return 0;
    return Math.round((pr.reduce((s, r) => s + r.rating, 0) / pr.length) * 10) / 10;
  };

  return <ReviewContext.Provider value={{ getReviews, addReview, hasReviewed, getAverageRating }}>{children}</ReviewContext.Provider>;
};

export const useReviews = () => {
  const ctx = useContext(ReviewContext);
  if (!ctx) throw new Error('useReviews must be used within ReviewProvider');
  return ctx;
};
