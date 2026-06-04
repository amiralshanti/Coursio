'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import CourseCard from '@/components/courses/CourseCard';
import { Layers, ArrowRight, BookOpen, Users } from 'lucide-react';

const ACCENTS = [
  'from-[#1E73FF] to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
  'from-violet-500 to-purple-600',
  'from-cyan-500 to-sky-600',
];

export default function LearningPathsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/courses', { params: { limit: 100 } })
      .then(r => setCourses(r.data.data || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  // Group real courses by their real category
  const groups: Record<string, { name: string; id: string; courses: any[] }> = {};
  for (const c of courses) {
    const cat = typeof c.category === 'object' ? c.category : null;
    const key = cat?._id || (typeof c.category === 'string' ? c.category : 'other');
    const name = cat?.name || 'Other';
    if (!groups[key]) groups[key] = { name, id: cat?._id || '', courses: [] };
    groups[key].courses.push(c);
  }
  const paths = Object.values(groups).sort((a, b) => b.courses.length - a.courses.length);
  const totalStudents = (id: string) =>
    groups[id]?.courses.reduce((s, c) => s + (c.totalStudents || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Hero */}
      <div className="bg-[#0F172A] text-white pt-24 pb-12 relative overflow-hidden">
        <div className="absolute -top-24 right-0 w-96 h-96 rounded-full bg-[#1E73FF]/15 blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E73FF] bg-[#1E73FF]/10 px-3 py-1 rounded-full mb-4">
            <Layers className="w-3.5 h-3.5" /> Learning Paths
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Browse courses by topic</h1>
          <p className="text-gray-300 mt-3 max-w-xl">Explore curated groups of courses by subject and build skills step by step.</p>
          {!loading && paths.length > 0 && (
            <p className="text-sm text-gray-400 mt-5">
              {paths.length} topic{paths.length !== 1 ? 's' : ''} · {courses.length} course{courses.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Quick-nav topic pills */}
      {!loading && paths.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-2">
            {paths.map(p => (
              <a
                key={p.name}
                href={`#topic-${p.id || p.name}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-[#1E73FF]/10 hover:text-[#1E73FF] px-3 py-1.5 rounded-full transition-colors"
              >
                {p.name}
                <span className="text-xs text-gray-400">{p.courses.length}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-10 space-y-12">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />)}
          </div>
        ) : paths.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No learning paths yet</h3>
            <p className="text-gray-500">Paths appear here as courses are published.</p>
          </div>
        ) : (
          paths.map((path, i) => {
            const students = totalStudents(path.id);
            return (
              <section key={path.name} id={`topic-${path.id || path.name}`} className="scroll-mt-24">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-11 h-11 rounded-xl bg-linear-to-br ${ACCENTS[i % ACCENTS.length]} flex items-center justify-center shrink-0`}>
                      <Layers className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-xl font-bold text-gray-900 truncate">{path.name}</h2>
                      <p className="text-xs text-gray-500 flex items-center gap-3">
                        <span>{path.courses.length} course{path.courses.length !== 1 ? 's' : ''}</span>
                        {students > 0 && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{students.toLocaleString()} learners</span>}
                      </p>
                    </div>
                  </div>
                  {path.id && (
                    <Link href={`/courses?category=${path.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E73FF] hover:text-[#1A65E0] shrink-0">
                      View all <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {path.courses.slice(0, 3).map((c: any) => <CourseCard key={c._id} course={c} />)}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
