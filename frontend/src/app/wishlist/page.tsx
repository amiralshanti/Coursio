'use client';
import React, { useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/hooks/useWishlist';
import CourseCard from '@/components/courses/CourseCard';
import { Heart, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { items, loading, remove, refresh } = useWishlist();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  const handleWishlistToggle = useCallback(async (courseId: string, newState: boolean) => {
    if (!newState) {
      await remove(courseId);
    }
  }, [remove]);

  return (
    <div className="min-h-screen">
      <div className="bg-[#1E73FF]/5 border-b border-[#1E73FF]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {items.length} course{items.length !== 1 ? 's' : ''} saved
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading || authLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-white rounded-3xl overflow-hidden animate-pulse">
                <div className="aspect-video bg-linear-to-br from-[#1E73FF]/10 to-[#1656BF]/10" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 bg-[#1E73FF]/10 rounded-full w-16" />
                  <div className="h-4 bg-[#1E73FF]/10 rounded-full w-3/4" />
                  <div className="h-3 bg-[#1E73FF]/10 rounded-full w-1/2" />
                  <div className="h-5 bg-[#1E73FF]/10 rounded-full w-1/3 mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map(item => (
              <CourseCard
                key={item._id}
                course={item.course}
                wishlisted={true}
                onWishlistToggle={handleWishlistToggle}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Browse our courses and tap the heart icon to save courses you&apos;re interested in
            </p>
            <Link href="/courses">
              <button className="inline-flex items-center gap-2 bg-[#1E73FF] text-white px-6 py-2.5 rounded-xl font-medium hover:bg-[#1A65E0] transition-colors">
                <BookOpen className="w-4 h-4" /> Browse Courses
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
