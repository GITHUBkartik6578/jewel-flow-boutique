import React, { useState } from 'react';
import { Star, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useReviews } from '@/contexts/ReviewContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ReviewSectionProps { productId: string; }

const StarRating: React.FC<{ value: number; onChange?: (v: number) => void; readOnly?: boolean; size?: string }> = ({ value, onChange, readOnly, size = 'w-5 h-5' }) => {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(star => (
        <button key={star} type="button" disabled={readOnly}
          className={`transition-transform ${!readOnly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}>
          <Star className={`${size} transition-colors ${star <= (hovered || value) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
        </button>
      ))}
    </div>
  );
};

const ReviewSection: React.FC<ReviewSectionProps> = ({ productId }) => {
  const { getReviews, addReview, hasReviewed, getAverageRating } = useReviews();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const reviews = getReviews(productId);
  const avg = getAverageRating(productId);
  const alreadyReviewed = user ? hasReviewed(productId, user.id) : false;

  const dist = [5,4,3,2,1].map(star => ({ star, count: reviews.filter(r => r.rating === star).length }));

  const handleSubmit = async () => {
    if (!user) { toast.error('Please login to leave a review'); return; }
    if (rating === 0) { toast.error('Please select a rating'); return; }
    if (comment.trim().length < 10) { toast.error('Review must be at least 10 characters'); return; }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 600)); // Simulate async
    const name = user.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    addReview(productId, user.id, name, rating, comment.trim());
    toast.success('Review submitted!');
    setRating(0); setComment(''); setShowForm(false);
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-serif font-bold text-foreground">Customer Reviews</h2>

      {/* Summary */}
      <div className="bg-card border border-border rounded-xl p-6 flex flex-col sm:flex-row gap-6">
        <div className="text-center sm:border-r sm:border-border sm:pr-6">
          <p className="text-5xl font-bold text-foreground">{avg || '—'}</p>
          <StarRating value={Math.round(avg)} readOnly size="w-4 h-4" />
          <p className="text-muted-foreground text-sm mt-1">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex-1 space-y-2">
          {dist.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground w-4">{star}</span>
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />
              <div className="flex-1 bg-muted rounded-full h-2">
                <div className="bg-yellow-400 h-2 rounded-full transition-all" style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }} />
              </div>
              <span className="text-muted-foreground w-4">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Write Review */}
      {user && !alreadyReviewed && (
        <div className="bg-card border border-border rounded-xl p-5">
          {!showForm ? (
            <Button variant="outline" onClick={() => setShowForm(true)} className="w-full">
              Write a Review
            </Button>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Your Review</h3>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Rating</p>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Comment</p>
                <Textarea placeholder="Share your experience with this product..." value={comment} onChange={e => setComment(e.target.value)} className="bg-background border-border resize-none" rows={3} />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
                <Button onClick={handleSubmit} disabled={submitting} className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-background">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {alreadyReviewed && (
        <div className="flex items-center gap-2 text-green-400 text-sm bg-green-500/10 border border-green-500/20 rounded-xl p-4">
          <CheckCircle className="w-4 h-4" />
          You have already reviewed this product.
        </div>
      )}

      {!user && (
        <p className="text-muted-foreground text-sm bg-card border border-border rounded-xl p-4 text-center">
          <a href="/login" className="text-cyan-400 hover:underline">Login</a> to write a review.
        </p>
      )}

      {/* Review List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first!</p>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="bg-card border border-border rounded-xl p-5 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground text-sm">{review.userName}</span>
                    {review.verified && (
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <StarRating value={review.rating} readOnly size="w-3.5 h-3.5" />
                </div>
                <span className="text-muted-foreground text-xs">{new Date(review.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">{review.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewSection;
