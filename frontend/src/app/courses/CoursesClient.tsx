'use client';
import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCourses } from '@/hooks/useCourses';
import CourseCard from '@/components/courses/CourseCard';
import Button from '@/components/ui/Button';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '@/lib/api';
import { Category } from '@/types';
import { useAuth } from '@/context/AuthContext';

const LEVELS = ['all', 'beginner', 'intermediate', 'advanced'];
const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest' },
  { value: 'popular',   label: 'Most Popular' },
  { value: 'rating',    label: 'Top Rated' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high',label: 'Price: High to Low' },
];

function CoursesContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    level:    '',
    sort:     'newest',
    page:     1,
    limit:    12,
    q:        searchParams.get('q') || '',
  });

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
  }, []);

  // Logged-in students: know which courses they're enrolled in (to hide price)
  useEffect(() => {
    if (!user) { setEnrolledIds(new Set()); return; }
    api.get('/enrollments/my')
      .then(({ data }) => {
        const ids = (data.data || []).map((e: any) => (typeof e.course === 'object' ? e.course?._id : e.course)).filter(Boolean);
        setEnrolledIds(new Set(ids));
      })
      .catch(() => {});
  }, [user]);

  const { courses, loading, error, pagination } = useCourses(filters);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, q: search, page: 1 }));
  };

  const updateFilter = (key: string, value: string | number) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setSearch('');
    setFilters({ category: '', level: '', sort: 'newest', page: 1, limit: 12, q: '' });
  };

  const hasActiveFilters = filters.category || filters.level || filters.q;

  return (
    <div className="min-h-screen">
      {/* ── Page header with gradient bg ── */}
      <div className="section-primary border-b border-[#1E73FF]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-5">
            {filters.q ? `Results for "${filters.q}"` : 'All Courses'}
          </h1>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="w-full pl-9 pr-4 py-3 border border-[#1E73FF]/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/30 text-sm bg-white/80 backdrop-blur-sm"
              />
            </div>
            <Button type="submit" size="md" className="rounded-2xl bg-[#1E73FF] hover:bg-[#1A65E0]">
              Search
            </Button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-[#1E73FF]/20 rounded-2xl text-sm text-[#1E73FF] hover:bg-[#1E73FF]/5 bg-white/70 backdrop-blur-sm transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActiveFilters && <span className="w-2 h-2 bg-[#1E73FF] rounded-full" />}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">

          {/* ── Sidebar Filters ── */}
          {showFilters && (
            <aside className="w-64 shrink-0">
              <div className="card-white rounded-2xl p-5 sticky top-24 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Filters</h3>
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="text-xs text-[#1E73FF] hover:text-[#1A65E0] flex items-center gap-1">
                      <X className="w-3 h-3" /> Clear all
                    </button>
                  )}
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Category</h4>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="category" value="" checked={!filters.category} onChange={() => updateFilter('category', '')} className="text-[#1E73FF]" />
                      <span className="text-sm text-gray-600">All Categories</span>
                    </label>
                    {categories.map(cat => (
                      <label key={cat._id} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="category" value={cat._id} checked={filters.category === cat._id} onChange={() => updateFilter('category', cat._id)} className="text-[#1E73FF]" />
                        <span className="text-sm text-gray-600">{cat.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Level</h4>
                  <div className="space-y-1.5">
                    {LEVELS.map(lvl => (
                      <label key={lvl} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="level" value={lvl} checked={filters.level === (lvl === 'all' ? '' : lvl)} onChange={() => updateFilter('level', lvl === 'all' ? '' : lvl)} className="text-[#1E73FF]" />
                        <span className="text-sm text-gray-600 capitalize">{lvl}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* ── Main Content ── */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-500">
                {loading ? 'Loading…' : `${pagination.total.toLocaleString()} courses`}
              </p>
              <select
                value={filters.sort}
                onChange={e => updateFilter('sort', e.target.value)}
                className="text-sm border border-[#1E73FF]/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/30 bg-white/80"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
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
            ) : courses.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map(course => <CourseCard key={course._id} course={course} enrolled={enrolledIds.has(course._id)} />)}
                </div>

                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2 mt-10">
                    <Button variant="outline" size="sm" disabled={filters.page <= 1}
                      onClick={() => updateFilter('page', filters.page - 1)}>
                      Previous
                    </Button>
                    <span className="flex items-center text-sm text-gray-600 px-4">
                      Page {filters.page} of {pagination.pages}
                    </span>
                    <Button variant="outline" size="sm" disabled={filters.page >= pagination.pages}
                      onClick={() => updateFilter('page', filters.page + 1)}>
                      Next
                    </Button>
                  </div>
                )}
              </>
            ) : error ? (
              <div className="card-white rounded-3xl text-center py-16 px-8">
                <div className="text-4xl mb-4">⚠️</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">We couldn&apos;t load courses</h3>
                <p className="text-gray-500 text-sm mb-4">Please check your connection and try again in a moment.</p>
                <Button variant="outline" onClick={() => setFilters(f => ({ ...f }))}>Try again</Button>
              </div>
            ) : (
              <div className="card-white rounded-3xl text-center py-16 px-8">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
                <Button variant="outline" onClick={clearFilters}>Clear filters</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-[#1E73FF]/20 border-t-[#1E73FF] animate-spin" />
      </div>
    }>
      <CoursesContent />
    </Suspense>
  );
}
