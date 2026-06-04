'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, BookOpen, Award, Clock, Sparkles } from 'lucide-react';
import { formatDuration } from '@/lib/utils';
import Button from '@/components/ui/Button';

export default function MyCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!user) return;
    api.get('/enrollments/my')
      .then(r => setEnrollments(r.data.data || []))
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (loading || authLoading) {
    return (
      <div className="min-h-screen py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="h-8 bg-[#1E73FF]/10 rounded-full w-48 mb-8 animate-pulse" />
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="card-white rounded-2xl h-28 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-[#1E73FF]/5 border-b border-[#1E73FF]/10 py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[#1E73FF]" />
            <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider">Learning Hub</p>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-500 mt-1">
            {enrollments.length} course{enrollments.length !== 1 ? 's' : ''} in your library
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {enrollments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-white rounded-3xl text-center py-20 px-8"
          >
            <div className="w-20 h-20 rounded-3xl bg-linear-to-br from-[#1E73FF]/10 to-[#1656BF]/10 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-[#1E73FF]/40" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No courses yet</h2>
            <p className="text-gray-500 mb-8 max-w-xs mx-auto">Browse our catalog and start your learning journey today</p>
            <Link href="/courses">
              <Button className="bg-[#1E73FF] hover:bg-[#1A65E0] px-8 rounded-2xl">
                Browse Courses
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {enrollments.map((enrollment: any, i: number) => {
              const course = enrollment.course;
              if (!course) return null;
              const progress    = enrollment.progress?.percentage || 0;
              const isCompleted = enrollment.isCompleted;

              return (
                <motion.div
                  key={enrollment._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="card-white rounded-2xl overflow-hidden glow-card transition-all"
                >
                  <div className="flex items-center gap-4 p-5">
                    {/* Thumbnail */}
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-24 h-16 object-cover rounded-xl shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-16 bg-linear-to-br from-[#1E73FF]/10 to-[#1656BF]/10 rounded-xl shrink-0 flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-[#1E73FF]/40" />
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{course.title}</h3>
                      <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span>{course.instructor?.name || 'Instructor'}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300" />
                        <span>{course.totalLessons || 0} lessons</span>
                        {course.totalDuration > 0 && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDuration(course.totalDuration)}
                            </span>
                          </>
                        )}
                      </p>
                      {/* Progress bar */}
                      <div className="flex items-center gap-2 mt-2.5">
                        <div className="flex-1 bg-gray-100 rounded-full h-2 max-w-[220px]">
                          <motion.div
                            className="h-2 rounded-full bg-linear-to-r from-[#1E73FF] to-[#1656BF]"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.8, delay: i * 0.06 + 0.2, ease: 'easeOut' }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 shrink-0 font-medium">{progress}%</span>
                        {isCompleted && (
                          <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                            <Award className="w-3 h-3" /> Completed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="shrink-0 ml-2">
                      <Link href={`/learn/${course.slug}`}>
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.97 }}
                          className="flex items-center gap-1.5 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm shadow-md shadow-[#1E73FF]/10"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          {progress > 0 ? 'Continue' : 'Start'}
                        </motion.button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
