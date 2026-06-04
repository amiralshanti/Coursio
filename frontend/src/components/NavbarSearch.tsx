'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import api from '@/lib/api';
import { Course, User } from '@/types';

interface SearchResult extends Course {
  instructor: User | string;
}

export default function NavbarSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/courses/search', { params: { q, limit: 5 } });
      setResults(data.data || []);
      setOpen(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setOpen(false);
      router.push(`/courses?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleResultClick = (slug: string) => {
    setOpen(false);
    setQuery('');
    router.push(`/courses/${slug}`);
  };

  const clear = () => {
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getInstructorName = (instructor: User | string) =>
    typeof instructor === 'object' ? instructor.name : '';

  const formatPrice = (course: SearchResult) => {
    if (course.isFree) return 'Free';
    const price = course.discountPrice || course.price;
    return `$${price.toFixed(2)}`;
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => { if (results.length > 0) setOpen(true); }}
          placeholder="Search courses..."
          className="w-full pl-9 pr-8 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] transition-all placeholder:text-gray-400"
        />
        {query && (
          <button type="button" onClick={clear} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </form>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
          {loading ? (
            <div className="px-4 py-6 text-center text-sm text-gray-400">Searching...</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-gray-400">No courses found</div>
          ) : (
            <>
              {results.map((course) => (
                <button
                  key={course._id}
                  onClick={() => handleResultClick(course.slug)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
                >
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt=""
                      className="w-12 h-8 rounded object-cover flex-shrink-0 bg-gray-200"
                    />
                  ) : (
                    <div className="w-12 h-8 rounded bg-linear-to-br from-[#1E73FF] to-[#1656BF] flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{course.title}</p>
                    <p className="text-xs text-gray-500 truncate">{getInstructorName(course.instructor)}</p>
                  </div>
                  <span className="text-xs font-semibold text-gray-700 flex-shrink-0">{formatPrice(course)}</span>
                </button>
              ))}
              <button
                onClick={() => {
                  setOpen(false);
                  router.push(`/courses?q=${encodeURIComponent(query.trim())}`);
                }}
                className="w-full px-4 py-3 text-sm font-medium text-[#1E73FF] hover:bg-[#1E73FF]/5 transition-colors border-t border-gray-100 text-center"
              >
                See all results for &ldquo;{query}&rdquo;
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
