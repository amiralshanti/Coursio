'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Enrollment } from '@/types';
import { Play, CheckCircle, Award, BookOpen } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

export default function MyCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'in-progress' | 'completed'>('all');

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!user) return;
    api.get('/enrollments/my').then(r => { setEnrollments(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, [user, authLoading]);

  const filtered = enrollments.filter(e => {
    if (tab === 'in-progress') return !e.isCompleted;
    if (tab === 'completed') return e.isCompleted;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Learning</h1>

        <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
          {(['all', 'in-progress', 'completed'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(enrollment => {
              const course = enrollment.course;
              return (
                <Card key={enrollment._id} padding={false} hover>
                  <div className="flex gap-4 p-4">
                    <img
                      src={course.thumbnail || 'https://placehold.co/100x70/3B82F6/FFFFFF?text=Course'}
                      alt={course.title}
                      className="w-28 h-20 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{course.title}</h3>
                        {enrollment.isCompleted ? (
                          <Badge variant="success" size="sm">Done</Badge>
                        ) : (
                          <Badge variant="info" size="sm">{enrollment.progress.percentage}%</Badge>
                        )}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3">
                        <div className={`h-1.5 rounded-full ${enrollment.isCompleted ? 'bg-green-500' : 'bg-[#1E73FF]'}`}
                          style={{ width: `${enrollment.progress.percentage}%` }} />
                      </div>
                      <div className="flex gap-2">
                        {!enrollment.isCompleted && (
                          <Link href={`/learn/${course.slug}`}>
                            <button className="flex items-center gap-1 text-xs font-medium text-[#1E73FF] hover:text-[#1A65E0] bg-[#1E73FF]/5 hover:bg-[#1E73FF]/10 px-3 py-1.5 rounded-lg transition-colors">
                              <Play className="w-3 h-3" /> Continue
                            </button>
                          </Link>
                        )}
                        {enrollment.isCompleted && (
                          <Link href={`/learn/${course.slug}`}>
                            <button className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                              <CheckCircle className="w-3 h-3" /> Review
                            </button>
                          </Link>
                        )}
                        {enrollment.certificateIssued && (
                          <button className="flex items-center gap-1 text-xs font-medium text-yellow-600 bg-yellow-50 px-3 py-1.5 rounded-lg">
                            <Award className="w-3 h-3" /> Certificate
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses here</h3>
            <p className="text-gray-500 mb-6">Start learning something new today</p>
            <Link href="/courses">
              <button className="bg-[#1E73FF] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#1A65E0]">Browse Courses</button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
