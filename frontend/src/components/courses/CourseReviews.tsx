'use client';
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import StarRating from '@/components/ui/StarRating';
import { getInitials, formatDate } from '@/lib/utils';
import { Star, MessageSquare, Trash2 } from 'lucide-react';

interface Props { courseId: string; enrolled: boolean; }

export default function CourseReviews({ courseId, enrolled }: Props) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api.get(`/reviews/course/${courseId}`)
      .then(r => setReviews(r.data.data || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };
  useEffect(() => { if (courseId) load(); }, [courseId]);

  const myReview = user ? reviews.find(r => (r.student?._id || r.student) === user._id) : null;
  const canWrite = !!user && enrolled && !myReview;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const submit = async () => {
    if (!rating) { toast.error('Please pick a star rating'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/reviews/course/${courseId}`, { rating, comment: comment.trim() });
      setReviews(prev => [data.data, ...prev]);
      setRating(0); setComment('');
      toast.success('Review posted — thank you!');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to post review');
    } finally { setSubmitting(false); }
  };

  const removeMine = async () => {
    if (!myReview) return;
    try {
      await api.delete(`/reviews/${myReview._id}`);
      setReviews(prev => prev.filter(r => r._id !== myReview._id));
      toast.success('Review removed');
    } catch (e: any) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  return (
    <section className="mt-10">
      <div className="flex items-center gap-3 mb-5">
        <h2 className="text-xl font-bold text-gray-900">Student reviews</h2>
        {reviews.length > 0 && (
          <span className="flex items-center gap-1.5 text-sm text-gray-600">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-semibold text-gray-900">{avg.toFixed(1)}</span>
            · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Write a review (enrolled, not yet reviewed) */}
      {canWrite && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
          <p className="text-sm font-medium text-gray-900 mb-2">Share your experience</p>
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button" onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => setRating(n)}>
                <Star className={`w-6 h-6 ${(hover || rating) >= n ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="What did you think of this course? (optional)"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF] resize-none"
          />
          <div className="flex justify-end mt-3">
            <button onClick={submit} disabled={submitting}
              className="px-5 py-2 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50">
              {submitting ? 'Posting…' : 'Post review'}
            </button>
          </div>
        </div>
      )}

      {!user && (
        <p className="text-sm text-gray-500 mb-6">Sign in and enroll to leave a review.</p>
      )}
      {user && !enrolled && !myReview && (
        <p className="text-sm text-gray-500 mb-6">Enroll in this course to leave a review.</p>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[1, 2].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl">
          <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">No reviews yet</h3>
          <p className="text-sm text-gray-500">Be the first to review this course.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(r => {
            const isMine = user && (r.student?._id || r.student) === user._id;
            return (
              <div key={r._id} className="bg-white border border-gray-100 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  {r.student?.avatar ? (
                    <img src={r.student.avatar} alt={r.student.name} className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                      {getInitials(r.student?.name || 'User')}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900 truncate">{r.student?.name || 'Student'}</p>
                      <span className="text-xs text-gray-400 shrink-0">{formatDate(r.createdAt)}</span>
                    </div>
                    <div className="mt-0.5"><StarRating rating={r.rating} size="sm" /></div>
                    {r.comment && <p className="text-sm text-gray-600 mt-2">{r.comment}</p>}
                    {isMine && (
                      <button onClick={removeMine} className="mt-2 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-red-500">
                        <Trash2 className="w-3.5 h-3.5" /> Delete my review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
