'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Users } from 'lucide-react';

export default function InstructorStudentsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!authLoading && user?.role !== 'instructor' && user?.role !== 'admin') { router.push('/'); return; }
    if (!user) return;
    api.get('/instructor/students')
      .then(r => setEnrollments(r.data.data || []))
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  const filtered = enrollments.filter(e =>
    !search || e.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.student?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <span className="text-sm text-gray-500">{enrollments.length} total</span>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full max-w-md border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No students yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Student</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Course</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Progress</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Enrolled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((e: any) => (
                    <tr key={e._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#1E73FF] flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {e.student?.name?.[0] || '?'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{e.student?.name || 'Unknown'}</p>
                            <p className="text-xs text-gray-500">{e.student?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600 max-w-[200px] truncate">{e.course?.title || 'Unknown'}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-1.5">
                            <div className="bg-[#1E73FF] h-1.5 rounded-full" style={{ width: `${e.progress?.percentage || 0}%` }} />
                          </div>
                          <span className="text-xs text-gray-500">{e.progress?.percentage || 0}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{formatDate(e.enrolledAt || e.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
