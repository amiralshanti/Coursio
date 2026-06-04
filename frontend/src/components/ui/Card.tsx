import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: boolean;
}

export default function Card({ children, className, hover, padding = true }: CardProps) {
  return (
    <div className={cn(
      'bg-white rounded-2xl shadow-sm border border-gray-100',
      hover && 'hover:shadow-md transition-shadow cursor-pointer',
      padding && 'p-6',
      className
    )}>
      {children}
    </div>
  );
}
