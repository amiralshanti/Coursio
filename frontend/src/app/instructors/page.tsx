'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Search, BadgeCheck, Users, BookOpen, Star } from 'lucide-react';
import { getInitials } from '@/lib/utils';

interface InstructorRow {
  _id: string;
  name: string;
  avatar?: string;
  headline?: string;
  bio?: string;
  expertise?: string[];
  isVerified?: boolean;
  totalCourses: number;
  totalStudents: number;
  averageRating: number;
}

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<InstructorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/users/instructors', { params: query ? { search: query } : {} })
      .then(r => { setInstructors(r.data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">Our Instructors</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Learn from industry experts</h1>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Browse the professionals teaching on Coursio and find the right mentor for your goals.
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }}
          className="max-w-md mx-auto mb-10"
        >
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or skill..."
              className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/30 focus:border-[#1E73FF]"
            />
          </div>
        </form>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-56 bg-gray-200 rounded-2xl animate-pulse" />)}
          </div>
        ) : instructors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {instructors.map((ins) => (
              <Link
                key={ins._id}
                href={`/instructors/${ins._id}`}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-6"
              >
                <div className="flex items-center gap-4 mb-4">
                  {ins.avatar ? (
                    <img src={ins.avatar} alt={ins.name} className="w-16 h-16 rounded-full object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 flex items-center justify-center text-white text-xl font-bold">
                      {getInitials(ins.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-semibold text-gray-900 truncate group-hover:text-[#1E73FF] transition-colors">{ins.name}</h3>
                      {ins.isVerified && <BadgeCheck className="w-4 h-4 text-[#1E73FF] shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{ins.headline || 'Instructor'}</p>
                  </div>
                </div>

                {ins.expertise && ins.expertise.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {ins.expertise.slice(0, 3).map((t) => (
                      <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-gray-500 border-t border-gray-50 pt-4">
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{ins.totalCourses} courses</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{ins.totalStudents.toLocaleString()}</span>
                  {ins.averageRating > 0 && (
                    <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />{ins.averageRating.toFixed(1)}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No instructors found</h3>
            <p className="text-gray-500">{query ? 'Try a different search.' : 'Check back soon.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
