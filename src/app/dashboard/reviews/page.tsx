'use client';

import { useEffect, useState } from 'react';
import { Star, Check, Trash2, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAdminReviews, approveReview, deleteReview, toggleReviewHomepage } from '@/lib/api';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  async function load() {
    setLoading(true);
    try {
      const data = await getAdminReviews();
      setReviews(data);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = reviews.filter((r) => {
    if (filter === 'pending') return !r.isApproved;
    if (filter === 'approved') return r.isApproved;
    return true;
  });

  async function handleApprove(id: string) {
    try {
      await approveReview(id);
      toast.success('Review approved');
      setReviews((prev) => prev.map((r) => r._id === id ? { ...r, isApproved: true } : r));
    } catch {
      toast.error('Failed to approve');
    }
  }

  async function handleToggleHomepage(id: string, current: boolean) {
    try {
      await toggleReviewHomepage(id, !current);
      setReviews((prev) => prev.map((r) => r._id === id ? { ...r, isHomepageFeatured: !current } : r));
    } catch {
      toast.error('Failed to update');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this review?')) return;
    try {
      await deleteReview(id);
      toast.success('Review deleted');
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <div className="flex gap-2">
          {(['all', 'pending', 'approved'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="card p-10 text-center text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center text-gray-400">No reviews found</div>
        ) : (
          filtered.map((review) => (
            <div key={review._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-gray-900">{review.customerName}</span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                      ))}
                    </div>
                    {!review.isApproved && (
                      <span className="bg-amber-100 text-amber-700 text-xs font-medium px-2 py-0.5 rounded-full">Pending</span>
                    )}
                    {review.isHomepageFeatured && (
                      <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">Homepage</span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm mb-2">{review.comment}</p>
                  <p className="text-xs text-gray-400">
                    Product: {review.product?.name || 'Unknown'} &middot; {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!review.isApproved && (
                    <button
                      onClick={() => handleApprove(review._id)}
                      title="Approve"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {review.isApproved && (
                    <button
                      onClick={() => handleToggleHomepage(review._id, review.isHomepageFeatured)}
                      title={review.isHomepageFeatured ? 'Remove from homepage' : 'Feature on homepage'}
                      className={`p-1.5 rounded-lg transition-colors ${review.isHomepageFeatured ? 'text-blue-600 bg-blue-50' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}
                    >
                      <Home className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(review._id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
