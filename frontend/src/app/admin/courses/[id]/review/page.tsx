'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import { formatPrice, formatDuration } from '@/lib/utils';
import toast from 'react-hot-toast';
import { ArrowLeft, Check, X, PlayCircle, FileText, Video, BookOpen, Clock } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  draft: 'text-gray-600 bg-gray-100',
  pending: 'text-amber-700 bg-amber-50',
  approved: 'text-emerald-700 bg-emerald-50',
  rejected: 'text-red-600 bg-red-50',
};

export default function AdminCourseReviewPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (!user) return;
    api.get(`/admin/courses/${id}/review`)
      .then(r => { setCourse(r.data.data.course); setLessons(r.data.data.lessons || []); })
      .catch(() => toast.error('Could not load course'))
      .finally(() => setLoading(false));
  }, [user, authLoading, id]);

  const approve = async () => {
    setBusy(true);
    try {
      await api.put(`/admin/courses/${id}/approve`);
      toast.success('Course approved & published');
      router.push('/admin');
    } catch (e: any) { toast.error(e.response?.data?.error || 'Failed'); setBusy(false); }
  };

  const reject = async () => {
    const reason = window.prompt('Reason for rejection (optional):') ?? '';
    setBusy(true);
    try {
      await api.put(`/admin/courses/${id}/reject`, { reason });
      toast.success('Course rejected');
      router.push('/admin');
    } catch (e: any) { toast.error(e.response?.data?.error || 'Failed'); setBusy(false); }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E73FF]" /></div>;
  }
  if (!course) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Course not found.</div>;
  }

  const sections = [...new Set(lessons.map(l => l.section || 'Lessons'))];

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-5">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>

        {/* Course header */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          {course.thumbnail && <img src={course.thumbnail} alt={course.title} className="w-full h-48 object-cover" />}
          <div className="p-6">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize shrink-0 ${STATUS_STYLES[course.reviewStatus] || ''}`}>
                {course.reviewStatus}
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-3">{course.shortDescription}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-gray-500">
              <span>By <span className="font-medium text-gray-700">{course.instructor?.name}</span></span>
              {course.category?.name && <span className="capitalize">{course.category.name}</span>}
              <span className="capitalize">{course.level}</span>
              <span className="font-semibold text-[#1E73FF]">{course.isFree ? 'Free' : formatPrice(course.discountPrice || course.price)}</span>
              <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{lessons.length} lessons</span>
            </div>
          </div>
        </div>

        {/* Description */}
        {course.description && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
            <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{course.description}</p>
          </div>
        )}

        {/* Lessons — admin can inspect each */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Curriculum ({lessons.length} lessons)</h2>
          </div>
          {lessons.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-gray-400">No lessons added.</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {sections.map(section => (
                <div key={section}>
                  <div className="px-5 py-2.5 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wide">{section}</div>
                  {lessons.filter(l => (l.section || 'Lessons') === section).map(l => (
                    <div key={l._id} className="flex items-center gap-3 px-5 py-3">
                      {l.type === 'video' ? <Video className="w-4 h-4 text-gray-400 shrink-0" /> : <FileText className="w-4 h-4 text-gray-400 shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 truncate">{l.title}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-2">
                          <span className="capitalize">{l.type}</span>
                          {l.videoDuration > 0 && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDuration(l.videoDuration)}</span>}
                          {l.isFreePreview && <span className="text-emerald-600">Free preview</span>}
                        </p>
                      </div>
                      {l.videoUrl && (
                        <a href={l.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-[#1E73FF] hover:underline shrink-0">
                          <PlayCircle className="w-4 h-4" /> Watch
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Decision bar */}
        <div className="sticky bottom-4 bg-white rounded-2xl border border-gray-100 shadow-lg p-4 flex items-center justify-between gap-3">
          <p className="text-sm text-gray-500">Approve to publish this course, or reject to send it back to the instructor.</p>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" onClick={reject} loading={busy} className="!text-red-600 !border-red-200 hover:!bg-red-50">
              <X className="w-4 h-4 mr-1" /> Reject
            </Button>
            <Button onClick={approve} loading={busy} className="bg-emerald-600 hover:bg-emerald-700">
              <Check className="w-4 h-4 mr-1" /> Approve & Publish
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
