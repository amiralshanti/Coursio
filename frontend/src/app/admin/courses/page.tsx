'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Badge from '@/components/ui/Badge';
import { formatPrice, formatDate } from '@/lib/utils';
import { Search, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AdminCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (!user) return;
    fetchCourses();
  }, [user, authLoading, page, search]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses', { params: { page, limit: 20, q: search || undefined } });
      setCourses(res.data.data);
      setTotal(res.data.total || 0);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (courseId: string, isPublished: boolean) => {
    try {
      await api.put(`/courses/${courseId}`, { isPublished: !isPublished });
      setCourses(prev => prev.map(c => c._id === courseId ? { ...c, isPublished: !isPublished } : c));
      toast.success(isPublished ? 'Course unpublished' : 'Course published');
    } catch {
      toast.error('Failed to update course');
    }
  };

  const handleDelete = async (courseId: string) => {
    if (!confirm('Delete this course? This cannot be undone.')) return;
    try {
      await api.delete(`/courses/${courseId}`);
      setCourses(prev => prev.filter(c => c._id !== courseId));
      toast.success('Course deleted');
    } catch {
      toast.error('Failed to delete course');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <span className="text-sm text-gray-500">{total} total</span>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Course</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Instructor</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Price</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Students</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Created</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {courses.map((c: any) => (
                    <tr key={c._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 max-w-xs">
                        <p className="font-medium text-gray-900 truncate">{c.title}</p>
                        <p className="text-gray-500 text-xs capitalize">{c.level}</p>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{c.instructor?.name || 'Unknown'}</td>
                      <td className="px-5 py-3 font-medium text-gray-900">{formatPrice(c.price)}</td>
                      <td className="px-5 py-3 text-gray-600">{c.studentsCount || 0}</td>
                      <td className="px-5 py-3">
                        <Badge variant={c.isPublished ? 'success' : 'warning'} size="sm">
                          {c.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{formatDate(c.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/courses/${c.slug}`} className="text-[#1E73FF] hover:text-[#d44348] p-1">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleTogglePublish(c._id, c.isPublished)}
                            className={`text-xs px-2 py-1 rounded border ${c.isPublished ? 'border-yellow-300 text-yellow-600 hover:bg-yellow-50' : 'border-green-300 text-green-600 hover:bg-green-50'}`}
                          >
                            {c.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            onClick={() => handleDelete(c._id)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {total > 20 && (
          <div className="flex justify-center gap-2 mt-6">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1 text-sm border rounded disabled:opacity-40">Previous</button>
            <span className="px-3 py-1 text-sm text-gray-600">Page {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={page * 20 >= total}
              className="px-3 py-1 text-sm border rounded disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
