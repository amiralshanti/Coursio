'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  Mail, Send, AlertTriangle, Users, CheckCircle, XCircle,
  Clock, ChevronLeft, ChevronRight, Bell,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  }),
};

const TYPE_LABELS: Record<string, string> = {
  enrollment_confirmation: 'Enrollment',
  payment_confirmation: 'Payment',
  new_lesson: 'New Lesson',
  daily_digest: 'Daily Digest',
  instructor_announcement: 'Instructor',
  admin_announcement: 'Announcement',
  welcome: 'Welcome',
  certificate: 'Certificate',
  password_reset: 'Password Reset',
};

const TYPE_COLORS: Record<string, string> = {
  enrollment_confirmation: 'bg-emerald-50 text-emerald-700',
  payment_confirmation: 'bg-violet-50 text-violet-700',
  new_lesson: 'bg-blue-50 text-[#1A65E0]',
  daily_digest: 'bg-orange-50 text-orange-700',
  admin_announcement: 'bg-[#1E73FF]/5 text-[#1E73FF]',
  instructor_announcement: 'bg-indigo-50 text-indigo-700',
  welcome: 'bg-teal-50 text-teal-700',
  certificate: 'bg-amber-50 text-amber-700',
  password_reset: 'bg-gray-100 text-gray-700',
};

export default function AdminNotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);

  // Announcement form
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('all');
  const [sending, setSending] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/notifications/admin/stats');
      setStats(res.data.data);
    } catch {}
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const params: any = { page: historyPage, limit: 15 };
      if (filterType) params.type = filterType;
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/notifications/admin/history', { params });
      setHistory(res.data.data);
      setHistoryTotal(res.data.total);
    } catch {}
  }, [historyPage, filterType, filterStatus]);

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (!user) return;
    Promise.all([fetchStats(), fetchHistory()]).then(() => setLoading(false));
  }, [user, authLoading]);

  useEffect(() => { if (user) fetchHistory(); }, [fetchHistory]);

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error('Subject and message are required');
      return;
    }
    setSending(true);
    try {
      const res = await api.post('/notifications/admin/announce', { subject, message, audience });
      toast.success(res.data.message);
      setSubject('');
      setMessage('');
      setTimeout(() => { fetchStats(); fetchHistory(); }, 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send announcement');
    } finally {
      setSending(false);
    }
  };

  if (loading || !stats) {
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

  const totalPages = Math.ceil(historyTotal / 15);

  const statCards = [
    { label: 'Subscribed Users', value: stats.totalSubscribed, icon: Users, iconBg: 'bg-[#1E73FF]/5', iconColor: 'text-[#1E73FF]' },
    { label: 'Emails Sent', value: stats.totalSent, icon: Send, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
    { label: 'Failed Emails', value: stats.totalFailed, icon: AlertTriangle, iconBg: 'bg-red-50', iconColor: 'text-red-600' },
    { label: 'Digest Subscribers', value: stats.dailyDigestEnabled, icon: Clock, iconBg: 'bg-orange-50', iconColor: 'text-orange-600' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Email Notifications</h1>
          <p className="text-sm text-gray-500 mt-0.5">Monitor and manage platform email notifications</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map(({ label, value, icon: Icon, iconBg, iconColor }, i) => (
            <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible">
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{(value ?? 0).toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* Send Announcement Form */}
          <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-lg bg-[#1E73FF]/5 flex items-center justify-center">
                  <Bell className="w-4 h-4 text-[#1E73FF]" />
                </div>
                <h2 className="font-semibold text-gray-900">Send Announcement</h2>
              </div>

              <form onSubmit={handleSendAnnouncement} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Audience</label>
                  <select
                    value={audience}
                    onChange={e => setAudience(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
                  >
                    <option value="all">All Users</option>
                    <option value="students">Students Only</option>
                    <option value="instructors">Instructors Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="e.g. New Feature: Course Bookmarks"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={5}
                    placeholder="Write your announcement..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full flex items-center justify-center gap-2 bg-[#1E73FF] hover:bg-[#1A65E0] text-white text-sm font-medium py-2.5 rounded-xl transition-colors disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending...' : 'Send Announcement'}
                </button>
              </form>
            </div>
          </motion.div>

          {/* Email History */}
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              {/* Filters */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900 mr-auto">Email History</h2>
                <select
                  value={filterType}
                  onChange={e => { setFilterType(e.target.value); setHistoryPage(1); }}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20"
                >
                  <option value="">All Types</option>
                  {Object.entries(TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={e => { setFilterStatus(e.target.value); setHistoryPage(1); }}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20"
                >
                  <option value="">All Status</option>
                  <option value="sent">Sent</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              {/* Table */}
              <div className="divide-y divide-gray-50">
                {history.length === 0 ? (
                  <div className="px-5 py-12 text-center text-gray-400 text-sm">
                    <Mail className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No emails found
                  </div>
                ) : (
                  history.map((email: any) => (
                    <div key={email._id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex-shrink-0">
                        {email.status === 'sent' ? (
                          <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4.5 h-4.5 text-red-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{email.subject}</p>
                        <p className="text-xs text-gray-400 truncate">
                          {email.recipient?.name || email.recipientEmail} · {formatDate(email.createdAt)}
                        </p>
                      </div>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${TYPE_COLORS[email.type] || 'bg-gray-100 text-gray-600'}`}>
                        {TYPE_LABELS[email.type] || email.type}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    Page {historyPage} of {totalPages} ({historyTotal} total)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                      disabled={historyPage <= 1}
                      className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setHistoryPage(p => Math.min(totalPages, p + 1))}
                      disabled={historyPage >= totalPages}
                      className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-30"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
