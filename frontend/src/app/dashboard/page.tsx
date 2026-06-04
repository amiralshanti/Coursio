'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Enrollment, Certificate } from '@/types';
import { BookOpen, Award, Clock, TrendingUp, ArrowRight, Play } from 'lucide-react';
import { formatDuration } from '@/lib/utils';
import Card from '@/components/ui/Card';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user?.role === 'instructor') { router.push('/instructor'); return; }
    if (!authLoading && user?.role === 'admin') { router.push('/admin'); return; }
    if (!user) return;

    Promise.all([
      api.get('/enrollments/my'),
      api.get('/certificates/my'),
    ]).then(([enrollRes, certRes]) => {
      setEnrollments(enrollRes.data.data);
      setCertificates(certRes.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  const inProgress = enrollments.filter(e => !e.isCompleted);
  const completed = enrollments.filter(e => e.isCompleted);
  const avgProgress = enrollments.length ? Math.round(enrollments.reduce((s, e) => s + e.progress.percentage, 0) / enrollments.length) : 0;

  const stats = [
    { label: 'Enrolled Courses', value: enrollments.length, icon: BookOpen, color: 'bg-[#1E73FF]/5 text-[#1E73FF]' },
    { label: 'Completed', value: completed.length, icon: TrendingUp, color: 'bg-green-50 text-green-600' },
    { label: 'Avg Progress', value: `${avgProgress}%`, icon: Clock, color: 'bg-orange-50 text-orange-600' },
    { label: 'Certificates', value: certificates.length, icon: Award, color: 'bg-[#1E73FF]/5 text-[#1E73FF]' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 mt-1">Track your learning progress</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <Card key={label} padding>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{value}</div>
                  <div className="text-xs text-gray-500">{label}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* In Progress */}
        {inProgress.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Continue Learning</h2>
              <Link href="/dashboard/courses" className="text-sm text-[#1E73FF] hover:text-[#1A65E0] flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inProgress.slice(0, 3).map(enrollment => {
                const course = enrollment.course;
                return (
                  <Card key={enrollment._id} hover padding={false}>
                    <div className="flex gap-3 p-4">
                      <img
                        src={course.thumbnail || 'https://placehold.co/80x60/3B82F6/FFFFFF?text=Course'}
                        alt={course.title}
                        className="w-20 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">{course.title}</h3>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mb-1">
                          <div className="bg-[#1E73FF] h-1.5 rounded-full" style={{ width: `${enrollment.progress.percentage}%` }} />
                        </div>
                        <p className="text-xs text-gray-500">{enrollment.progress.percentage}% complete</p>
                      </div>
                    </div>
                    <div className="px-4 pb-4">
                      <Link href={`/learn/${course.slug}`}>
                        <button className="w-full flex items-center justify-center gap-1 text-sm font-medium text-[#1E73FF] hover:text-[#1A65E0] py-2 border border-[#1E73FF]/20 rounded-lg hover:bg-[#1E73FF]/5 transition-colors">
                          <Play className="w-4 h-4" /> Continue
                        </button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Certificates */}
        {certificates.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">My Certificates</h2>
              <Link href="/dashboard/certificates" className="text-sm text-[#1E73FF] hover:text-[#1A65E0] flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {certificates.slice(0, 3).map(cert => (
                <Card key={cert._id} padding>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">{cert.courseTitle}</h3>
                      <p className="text-xs text-gray-500">ID: {cert.certificateId}</p>
                    </div>
                  </div>
                  {cert.pdfUrl && (
                    <a href={cert.pdfUrl} target="_blank" rel="noopener noreferrer"
                      className="mt-3 block text-center text-xs text-[#1E73FF] hover:text-[#1A65E0] font-medium py-1 border border-[#1E73FF]/20 rounded-lg hover:bg-[#1E73FF]/5">
                      Download PDF
                    </a>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {enrollments.length === 0 && (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-500 mb-6">Start your learning journey today</p>
            <Link href="/courses">
              <button className="bg-[#1E73FF] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#1A65E0] transition-colors">
                Browse Courses
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
