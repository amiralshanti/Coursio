'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Users, BookOpen, DollarSign, TrendingUp, ArrowRight, Plus, Mail, GraduationCap, Wallet, PiggyBank, BadgeCheck, Check, Clock, Eye, X, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatPrice, formatDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const REVENUE_DATA = [
  { month: 'Nov', revenue: 4200 },
  { month: 'Dec', revenue: 6800 },
  { month: 'Jan', revenue: 5400 },
  { month: 'Feb', revenue: 8900 },
  { month: 'Mar', revenue: 7200 },
  { month: 'Apr', revenue: 11400 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  }),
};

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [earnings, setEarnings] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [range, setRange] = useState(0); // 0 = all time, otherwise N days
  const [loading, setLoading] = useState(true);

  // Initial load: earnings + instructor directory + pending instructor applications
  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (!user) return;
    Promise.all([
      api.get('/admin/instructor-earnings'),
      api.get('/users/instructors'),
      api.get('/admin/instructor-applications'),
    ])
      .then(([earnRes, insRes, appRes]) => {
        setEarnings(earnRes.data.data || []);
        setInstructors(insRes.data.data || []);
        setApplications(appRes.data.data || []);
      })
      .catch(() => {});
  }, [user, authLoading]);

  // Stats reload whenever the date range changes
  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    api.get('/admin/stats', { params: range ? { days: range } : {} })
      .then(r => { setData(r.data.data); setPending(r.data.data.pendingCourses || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user, range]);

  const approveCourse = async (id: string) => {
    try {
      await api.put(`/admin/courses/${id}/approve`);
      setPending(prev => prev.filter(c => c._id !== id));
      toast.success('Course approved & published');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to approve');
    }
  };

  const rejectCourse = async (id: string) => {
    try {
      await api.put(`/admin/courses/${id}/reject`, { reason: 'Needs revisions' });
      setPending(prev => prev.filter(c => c._id !== id));
      toast.success('Course rejected');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to reject');
    }
  };

  const reviewApplication = async (userId: string, action: 'approve' | 'reject') => {
    try {
      await api.put(`/admin/instructor-applications/${userId}`, { action });
      setApplications(prev => prev.filter(a => a._id !== userId));
      toast.success(action === 'approve' ? 'Instructor approved' : 'Application rejected');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed');
    }
  };

  const toggleVerify = async (id: string, next: boolean) => {
    try {
      await api.put(`/admin/users/${id}`, { isVerified: next });
      setInstructors(prev => prev.map(i => i._id === id ? { ...i, isVerified: next } : i));
      toast.success(next ? 'Instructor verified' : 'Verification removed');
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to update');
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
          <div className="h-72 bg-gray-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const { stats, recentUsers, recentPayments, monthlyRevenue } = data;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = (monthlyRevenue?.length
    ? monthlyRevenue.map((m: any) => ({ month: MONTHS[(m._id.month ?? 1) - 1], revenue: m.revenue }))
    : REVENUE_DATA);

  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      iconBg: 'bg-[#1E73FF]/5',
      iconColor: 'text-[#1E73FF]',
      link: '/admin/users',
    },
    {
      label: 'Instructors',
      value: (stats.totalInstructors ?? 0).toLocaleString(),
      icon: GraduationCap,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      link: '/admin/users',
    },
    {
      label: 'Total Courses',
      value: stats.totalCourses.toLocaleString(),
      icon: BookOpen,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      link: '/admin/courses',
    },
    {
      label: 'Enrollments',
      value: stats.totalEnrollments.toLocaleString(),
      icon: TrendingUp,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-600',
      link: '/admin/courses',
    },
  ];

  const feePct = stats.totalRevenue > 0
    ? Math.round((stats.platformProfit / stats.totalRevenue) * 100)
    : 3;

  // Revenue split: gross, Coursio's profit (the 3% cut), instructor payouts (the rest)
  const splitCards = [
    {
      label: 'Gross Revenue',
      sub: 'All completed sales',
      value: formatPrice(stats.totalRevenue),
      icon: DollarSign,
      accent: 'from-slate-700 to-slate-900',
    },
    {
      label: `Coursio Profit (${feePct}%)`,
      sub: 'Platform commission',
      value: formatPrice(stats.platformProfit ?? 0),
      icon: PiggyBank,
      accent: 'from-[#1E73FF] to-[#1656BF]',
    },
    {
      label: 'Instructor Payouts',
      sub: 'Owed to instructors',
      value: formatPrice(stats.instructorPayouts ?? 0),
      icon: Wallet,
      accent: 'from-emerald-500 to-emerald-700',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">Welcome back, {user?.name?.split(' ')[0]}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/payouts"
              className="flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              <Wallet className="w-4 h-4" />
              Payouts
            </Link>
            <Link
              href="/admin/notifications"
              className="flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              <Mail className="w-4 h-4" />
              Notifications
            </Link>
            <Link
              href="/admin/courses"
              className="flex items-center gap-1.5 bg-[#1E73FF] hover:bg-[#1A65E0] text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Course
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map(({ label, value, icon: Icon, iconBg, iconColor, link }, i) => (
            <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible">
              <Link href={link}>
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${iconBg}`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 group-hover:text-[#1E73FF] transition-colors">{value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Revenue range filter */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Revenue {range ? `· last ${range} days` : '· all time'}</h2>
          <div className="inline-flex bg-white border border-gray-200 rounded-lg p-0.5">
            {[{ l: '7d', v: 7 }, { l: '30d', v: 30 }, { l: '1y', v: 365 }, { l: 'All', v: 0 }].map(({ l, v }) => (
              <button
                key={l}
                onClick={() => setRange(v)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${range === v ? 'bg-[#1E73FF] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Revenue Split — gross vs Coursio profit vs instructor payouts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {splitCards.map(({ label, sub, value, icon: Icon, accent }, i) => (
            <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible">
              <div className={`relative overflow-hidden rounded-2xl p-5 text-white bg-linear-to-br ${accent} shadow-sm`}>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm font-medium text-white/80">{label}</span>
                  <Icon className="w-5 h-5 text-white/70" />
                </div>
                <div className="text-3xl font-bold tracking-tight">{value}</div>
                <div className="text-xs text-white/70 mt-1">{sub}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Revenue Chart */}
        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-gray-900">Revenue Trend</h2>
              <p className="text-xs text-gray-500 mt-0.5">Last 6 months</p>
            </div>
            <Link href="/admin/payments" className="text-xs text-[#1E73FF] flex items-center gap-1 hover:underline">
              Full report <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E73FF" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#1E73FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, fontSize: 13 }}
                formatter={(v) => [formatPrice(Number(v)), 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#1E73FF" strokeWidth={2.5} fill="url(#revenueGrad)" dot={false} activeDot={{ r: 5, fill: '#1E73FF' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Instructor earnings breakdown */}
        <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <h2 className="font-semibold text-gray-900">Instructor Earnings</h2>
              <p className="text-xs text-gray-500 mt-0.5">After Coursio's {feePct}% commission</p>
            </div>
            <Link href="/admin/payments" className="text-xs text-[#1E73FF] flex items-center gap-1 hover:underline">
              All payments <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {earnings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-500 border-b border-gray-100">
                    <th className="px-5 py-3">Instructor</th>
                    <th className="px-5 py-3 text-right">Sales</th>
                    <th className="px-5 py-3 text-right">Gross</th>
                    <th className="px-5 py-3 text-right">Coursio ({feePct}%)</th>
                    <th className="px-5 py-3 text-right">Earnings</th>
                    <th className="px-5 py-3 text-right">Pending</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {earnings.map((e: any) => (
                    <tr
                      key={e._id}
                      onClick={() => router.push(`/instructors/${e._id}`)}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {e.name?.[0]?.toUpperCase() ?? '?'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">{e.name}</p>
                            <p className="text-xs text-gray-400 truncate">{e.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right text-gray-600">{e.sales}</td>
                      <td className="px-5 py-3 text-right text-gray-600">{formatPrice(e.gross)}</td>
                      <td className="px-5 py-3 text-right font-medium text-[#1E73FF]">{formatPrice(e.platformFee)}</td>
                      <td className="px-5 py-3 text-right font-semibold text-emerald-600">{formatPrice(e.earnings)}</td>
                      <td className="px-5 py-3 text-right text-gray-500">{formatPrice(e.pendingPayout)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-gray-400">
              No sales yet — instructor earnings will appear here once courses are purchased.
            </div>
          )}
        </motion.div>

        {/* Pending course approvals — inline approve */}
        {pending.length > 0 && (
          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <h2 className="font-semibold text-gray-900">Pending Approval</h2>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">{pending.length}</span>
              </div>
            </div>
            <div className="divide-y divide-gray-50">
              {pending.map((c: any) => (
                <div key={c._id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                    {c.thumbnail && <img src={c.thumbnail} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{c.title}</p>
                    <p className="text-xs text-gray-400 truncate">by {c.instructor?.name ?? 'Unknown'} · {formatPrice(c.price)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/courses/${c._id}/review`}
                      className="flex items-center gap-1 text-xs font-semibold text-[#1E73FF] bg-[#1E73FF]/5 hover:bg-[#1E73FF]/10 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Review
                    </Link>
                    <button
                      onClick={() => approveCourse(c._id)}
                      className="flex items-center gap-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => rejectCourse(c._id)}
                      className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Instructor applications — approve to grant instructor role */}
        {applications.length > 0 && (
          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-500" />
                <h2 className="font-semibold text-gray-900">Instructor Applications</h2>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">{applications.length}</span>
              </div>
            </div>
            <div className="divide-y divide-gray-50">
              {applications.map((a: any) => (
                <div key={a._id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                  {a.avatar ? (
                    <img src={a.avatar} alt={a.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {a.name?.[0]?.toUpperCase() ?? '?'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{a.name}</p>
                    <p className="text-xs text-gray-400 truncate">{a.email}</p>
                    {a.instructorApplication?.message && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{a.instructorApplication.message}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {a.instructorApplication?.proofUrl && (
                      <a
                        href={a.instructorApplication.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" /> Proof
                      </a>
                    )}
                    <button
                      onClick={() => reviewApplication(a._id, 'approve')}
                      className="flex items-center gap-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => reviewApplication(a._id, 'reject')}
                      className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Instructor management — verify + open profile */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <h2 className="font-semibold text-gray-900">Instructors</h2>
              <p className="text-xs text-gray-500 mt-0.5">Verify instructors and view their public profiles</p>
            </div>
            <Link href="/instructors" className="text-xs text-[#1E73FF] flex items-center gap-1 hover:underline">
              Directory <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {instructors.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {instructors.map((ins: any) => (
                <div key={ins._id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                  <Link href={`/instructors/${ins._id}`} className="flex items-center gap-3 flex-1 min-w-0">
                    {ins.avatar ? (
                      <img src={ins.avatar} alt={ins.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {ins.name?.[0]?.toUpperCase() ?? '?'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate flex items-center gap-1">
                        {ins.name}
                        {ins.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-[#1E73FF]" />}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{ins.totalCourses} courses · {ins.totalStudents.toLocaleString()} students</p>
                    </div>
                  </Link>
                  <button
                    onClick={() => toggleVerify(ins._id, !ins.isVerified)}
                    className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0 ${
                      ins.isVerified
                        ? 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                        : 'text-white bg-[#1E73FF] hover:bg-[#1A65E0]'
                    }`}
                  >
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {ins.isVerified ? 'Verified' : 'Verify'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-gray-400">No instructors yet.</div>
          )}
        </motion.div>

        {/* Tables */}
        <div className="grid lg:grid-cols-2 gap-6">

          {/* Recent Users */}
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Recent Users</h2>
              <Link href="/admin/users" className="text-xs text-[#1E73FF] flex items-center gap-1 hover:underline">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {recentUsers?.map((u: any) => (
                <Link
                  key={u._id}
                  href={u.role === 'instructor' ? `/instructors/${u._id}` : '/admin/users'}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {u.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                    <p className="text-xs text-gray-400 truncate">{u.email}</p>
                  </div>
                  <Badge variant={u.role === 'admin' ? 'danger' : u.role === 'instructor' ? 'info' : 'default'} size="sm" className="capitalize shrink-0">
                    {u.role}
                  </Badge>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Payments */}
          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Recent Payments</h2>
              <Link href="/admin/payments" className="text-xs text-[#1E73FF] flex items-center gap-1 hover:underline">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {recentPayments?.map((p: any) => (
                <Link
                  key={p._id}
                  href="/admin/payments"
                  className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {p.user?.name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.user?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{p.course?.title || 'Subscription'} · {formatDate(p.createdAt)}</p>
                  </div>
                  <div className="text-sm font-semibold text-emerald-600 shrink-0">{formatPrice(p.amount)}</div>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
