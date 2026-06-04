import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  count?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export default function StarRating({
  rating, maxRating = 5, size = 'sm', showValue, count, interactive, onChange
}: StarRatingProps) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-6 h-6' };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxRating }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizes[size],
            i < Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200',
            interactive && 'cursor-pointer hover:fill-yellow-300 hover:text-yellow-300'
          )}
          onClick={() => interactive && onChange?.(i + 1)}
        />
      ))}
      {showValue && <span className="text-sm font-medium text-gray-700 ml-1">{rating.toFixed(1)}</span>}
      {count !== undefined && <span className="text-sm text-gray-500 ml-0.5">({count.toLocaleString()})</span>}
    </div>
  );
}
