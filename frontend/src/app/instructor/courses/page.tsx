'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

interface Course {
  _id: string;
  title: string;
  thumbnail?: string;
  isPublished: boolean;
  reviewStatus?: string;
  totalStudents: number;
  totalLessons: number;
  price: number;
  isFree: boolean;
  averageRating: number;
  createdAt: string;
}

export default function InstructorCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user?.role !== 'instructor' && user?.role !== 'admin') { router.push('/'); return; }
    if (!user) return;
    api.get('/instructor/courses')
      .then(r => setCourses(r.data.data))
      .catch(() => toast.error('Failed to load courses'))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/instructor/courses/${id}`);
      setCourses(prev => prev.filter(c => c._id !== id));
      toast.success('Course deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E73FF]" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <div className="max-w-5xl mx-auto px-4 py-8 text-black">
        <div className="flex items-center justify-between mb-6 text-black">
          <div>
            <Link href="/instructor" className="text-sm text-[#1E73FF] hover:underline mb-1 block">&larr; Dashboard</Link>
            <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          </div>
          <Link href="/instructor/courses/new">
            <Button>+ New Course</Button>
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <p className="text-4xl mb-3">📚</p>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">No courses yet</h2>
            <p className="text-gray-500 text-sm mb-4">Create your first course and start teaching</p>
            <Link href="/instructor/courses/new"><Button>Create Course</Button></Link>
          </div>
        ) : (
          <div className="space-y-3 text-black">
            {courses.map(course => (
              <div key={course._id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-20 h-14 object-cover rounded-lg shrink-0" />
                ) : (
                  <div className="w-20 h-14 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center text-gray-300 text-xs">No img</div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-semibold text-gray-900 truncate">{course.title}</h3>
                    <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                      course.isPublished ? 'bg-green-100 text-green-700'
                      : course.reviewStatus === 'pending' ? 'bg-amber-100 text-amber-700'
                      : course.reviewStatus === 'rejected' ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700'
                    }`}>
                      {course.isPublished ? 'Published'
                        : course.reviewStatus === 'pending' ? 'Pending review'
                        : course.reviewStatus === 'rejected' ? 'Rejected'
                        : 'Draft'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{course.totalLessons} lessons</span>
                    <span>•</span>
                    <span>{course.totalStudents} students</span>
                    <span>•</span>
                    <span>{course.isFree ? 'Free' : `$${course.price}`}</span>
                    {course.averageRating > 0 && (
                      <>
                        <span>•</span>
                        <span>⭐ {course.averageRating.toFixed(1)}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/instructor/courses/${course._id}/edit`}>
                    <Button variant="outline" size="sm">Edit</Button>
                  </Link>
                  <button onClick={() => handleDelete(course._id, course.title)}
                    className="px-3 py-1.5 text-xs text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-lg transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
