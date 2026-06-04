'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { formatPrice, formatDate } from '@/lib/utils';
import { Users, BookOpen, DollarSign, TrendingUp, Star, Plus, Eye, BarChart2, Edit } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  }),
};

export default function InstructorDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user?.role !== 'instructor' && user?.role !== 'admin') { router.push('/'); return; }
    if (!user) return;
    api.get('/instructor/dashboard')
      .then(r => { setData(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user, authLoading]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
          <div className="h-64 bg-gray-200 rounded-xl animate-pulse mb-6" />
        </div>
      </div>
    );
  }

  const { overview, dailyRevenue, courseStats, recentSales } = data;

  const filteredRevenue = dailyRevenue.filter((_: any, i: number) => {
    const date = new Date(dailyRevenue[i]._id);
    const cutoff = new Date(Date.now() - range * 24 * 60 * 60 * 1000);
    return date >= cutoff;
  });

  const statCards = [
    { label: 'Total Earnings', value: formatPrice(overview.totalEarnings), icon: DollarSign, color: 'bg-green-50 text-green-600', sub: `${formatPrice(overview.recentEarnings)} this month` },
    { label: 'Total Students', value: overview.totalStudents.toLocaleString(), icon: Users, color: 'bg-[#1E73FF]/5 text-[#1E73FF]', sub: `${overview.recentSales} new this month` },
    { label: 'Total Courses', value: overview.totalCourses, icon: BookOpen, color: 'bg-[#1E73FF]/5 text-[#1E73FF]', sub: `${overview.publishedCourses} published · ${overview.draftCourses} draft` },
    { label: 'Avg Rating', value: overview.averageRating.toFixed(1), icon: Star, color: 'bg-yellow-50 text-yellow-600', sub: 'Across all courses' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Instructor Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name?.split(' ')[0]}</p>
          </div>
          <Link href="/instructor/courses/new">
            <Button className="flex items-center gap-2"><Plus className="w-4 h-4" /> New Course</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color, sub }, i) => (
            <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible"
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{value}</div>
              </div>
              <div className="text-sm font-medium text-gray-700">{label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Revenue Chart */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible"
          className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Revenue Over Time</h2>
            <div className="flex gap-2">
              {[7, 30, 90].map(d => (
                <button
                  key={d}
                  onClick={() => setRange(d)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${range === d ? 'bg-[#1E73FF] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          {filteredRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={filteredRevenue.map((d: any) => ({ date: d._id.slice(5), revenue: d.revenue, sales: d.sales }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v: any) => [`$${Number(v).toFixed(2)}`, 'Earnings']} />
                <Line type="monotone" dataKey="revenue" stroke="#1E73FF" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No revenue data for this period</div>
          )}
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Top courses bar chart */}
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible"
            className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Course</h2>
            {courseStats.filter((c: any) => c.revenue > 0).length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={courseStats.filter((c: any) => c.revenue > 0).slice(0, 5).map((c: any) => ({
                  name: c.title.length > 20 ? c.title.slice(0, 20) + '…' : c.title,
                  earnings: Math.round(c.revenue)
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: any) => [`$${v}`, 'Earnings']} />
                  <Bar dataKey="earnings" fill="#1E73FF" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No sales yet</div>
            )}
          </motion.div>

          {/* Recent Sales */}
          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible"
            className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Recent Sales</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {recentSales?.length === 0 && (
                <div className="p-6 text-center text-gray-400 text-sm">No sales yet</div>
              )}
              {recentSales?.slice(0, 6).map((sale: any) => (
                <div key={sale._id} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E73FF]/10 flex items-center justify-center text-[#1E73FF] text-xs font-bold shrink-0">
                    {sale.user?.name?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{sale.user?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500 truncate">{sale.course?.title}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-green-600">{formatPrice(sale.instructorShare)}</p>
                    <p className="text-xs text-gray-400">{formatDate(sale.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Course Stats Table */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible"
          className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">My Courses</h2>
            <Link href="/instructor/courses" className="text-sm text-[#1E73FF] hover:text-[#1A65E0]">View all</Link>
          </div>
          {courseStats.length === 0 ? (
            <div className="p-10 text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">You haven&apos;t created any courses yet</p>
              <Link href="/instructor/courses/new"><Button>Create Your First Course</Button></Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Course</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Students</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Earnings</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rating</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {courseStats.map((course: any) => (
                    <tr key={course._id} className="hover:bg-gray-50">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          {course.thumbnail ? (
                            <img src={course.thumbnail} alt="" className="w-12 h-8 object-cover rounded shrink-0" />
                          ) : (
                            <div className="w-12 h-8 bg-[#1E73FF]/10 rounded shrink-0" />
                          )}
                          <span className="font-medium text-gray-900 truncate max-w-[200px]">{course.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{course.isFree ? 'Free' : formatPrice(course.price)}</td>
                      <td className="px-4 py-3 text-gray-700">{course.students}</td>
                      <td className="px-4 py-3 font-medium text-green-600">{formatPrice(course.revenue)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                          <span className="text-gray-700">{course.rating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={course.isPublished ? 'success' : 'warning'} size="sm">
                          {course.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/instructor/courses/${course._id}/edit`} className="text-gray-500 hover:text-[#1E73FF] p-1">
                            <Edit className="w-4 h-4" />
                          </Link>
                          <Link href={`/instructor/courses/${course._id}/lessons`} className="text-gray-500 hover:text-green-600 p-1">
                            <BookOpen className="w-4 h-4" />
                          </Link>
                          <Link href={`/courses/${course.slug}`} className="text-gray-500 hover:text-gray-800 p-1">
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
