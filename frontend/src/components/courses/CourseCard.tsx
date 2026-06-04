'use client';
import { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Course } from '@/types';
import { formatPrice, formatDuration } from '@/lib/utils';
import StarRating from '@/components/ui/StarRating';
import { Users, Clock, BookOpen, PlayCircle, Heart, BadgeCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useEnrolledCourseIds } from '@/hooks/useEnrolledCourseIds';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface CourseCardProps {
  course: Course;
  enrolled?: boolean;
  wishlisted?: boolean;
  onWishlistToggle?: (courseId: string, newState: boolean) => void;
}

export default function CourseCard({ course, enrolled = false, wishlisted: initialWishlisted = false, onWishlistToggle }: CourseCardProps) {
  const { user } = useAuth();
  const enrolledIds = useEnrolledCourseIds();
  const isEnrolled = enrolled || enrolledIds.has(course._id); // hide price for courses the student owns
  const [imgError, setImgError] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const handleWishlistClick = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please log in to save courses'); return; }
    if (wishlistLoading) return;
    setWishlistLoading(true);
    try {
      const { data } = await api.post(`/wishlist/${course._id}`);
      setIsWishlisted(data.data.wishlisted);
      onWishlistToggle?.(course._id, data.data.wishlisted);
      toast.success(data.data.wishlisted ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Failed to update wishlist');
    } finally {
      setWishlistLoading(false);
    }
  }, [user, course._id, wishlistLoading, onWishlistToggle]);

  const instructor = typeof course.instructor === 'object' ? course.instructor : null;
  const categoryLabel = typeof course.category === 'string' ? course.category : course.category?.name;
  const displayPrice = course.discountPrice && course.discountPrice < course.price ? course.discountPrice : course.price;
  const hasDiscount  = !!(course.discountPrice && course.discountPrice < course.price);
  const showImage = !imgError && !!course.thumbnail;

  return (
    <Link href={`/courses/${course.slug}`} className="group block h-full">
      <article className="glow-card h-full flex flex-col overflow-hidden rounded-2xl">
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden shrink-0 bg-[#0F172A]">
          {showImage ? (
            <Image
              src={course.thumbnail!}
              alt={course.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-end p-4 bg-[#0F172A]">
              <p className="text-white/90 font-semibold text-sm line-clamp-2">{course.title}</p>
            </div>
          )}

          {/* hover play affordance */}
          <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 shadow">
              <PlayCircle className="h-6 w-6 text-[#1E73FF]" />
            </span>
          </div>

          {/* wishlist */}
          <button
            onClick={handleWishlistClick}
            className={`absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full transition-all ${
              isWishlisted
                ? 'bg-white text-[#1E73FF] shadow'
                : 'bg-[#0F172A]/40 text-white opacity-0 group-hover:opacity-100 hover:bg-white hover:text-[#1E73FF]'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#1E73FF]' : ''}`} />
          </button>

          {/* badges */}
          {course.isFree && (
            <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A] shadow-sm">Free</span>
          )}
          {!course.isFree && hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-[#1E73FF] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">Sale</span>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-2.5 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
            {categoryLabel && <span className="text-[#1E73FF]">{categoryLabel}</span>}
            {categoryLabel && course.level && <span className="text-[#CBD5E1]">·</span>}
            {course.level && <span className="capitalize">{course.level}</span>}
          </div>

          <h3 className="text-base font-bold leading-snug text-[#0F172A] line-clamp-2 transition-colors group-hover:text-[#1E73FF]">
            {course.title}
          </h3>

          {instructor && <p className="text-sm text-[#64748B] truncate">{instructor.name}</p>}

          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-[#0F172A]">{(course.averageRating ?? 0).toFixed(1)}</span>
            <StarRating rating={course.averageRating ?? 0} />
            <span className="text-xs text-[#94A3B8]">({(course.totalReviews ?? 0).toLocaleString()})</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#94A3B8]">
            <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{course.totalLessons ?? 0} lessons</span>
            {(course.totalDuration ?? 0) > 0 && (
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatDuration(course.totalDuration)}</span>
            )}
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{(course.totalStudents ?? 0).toLocaleString()}</span>
          </div>

          {/* Price + CTA — enrolled students see no price, just their access */}
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4">
            {isEnrolled ? (
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600">
                <BadgeCheck className="w-4 h-4" /> Enrolled
              </span>
            ) : course.isFree ? (
              <span className="text-lg font-bold text-[#0F172A]">Free</span>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#0F172A]">{formatPrice(displayPrice)}</span>
                {hasDiscount && <span className="text-xs text-[#94A3B8] line-through">{formatPrice(course.price)}</span>}
              </div>
            )}
            <span className="text-sm font-semibold text-[#1E73FF] group-hover:translate-x-0.5 transition-transform">
              {isEnrolled ? 'Continue →' : 'View course →'}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
