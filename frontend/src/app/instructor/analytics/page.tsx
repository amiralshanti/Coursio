'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#1E73FF', '#10b981', '#f59e0b', '#ef4444'];

export default function InstructorAnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);

  useEffect(() => {
    if (!authLoading && user?.role !== 'instructor' && user?.role !== 'admin') { router.push('/'); return; }
    if (!user) return;
    api.get(`/instructor/analytics/revenue?range=${range}`)
      .then(r => { setData(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user, authLoading, range]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#1E73FF] border-t-transparent rounded-full" />
      </div>
    );
  }

  const { dailyRevenue, byCourse, byMethod } = data;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Revenue Analytics</h1>
          <div className="flex gap-2">
            {[7, 30, 90].map(d => (
              <button key={d} onClick={() => setRange(d)}
                className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors ${range === d ? 'bg-[#1E73FF] text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
                Last {d} days
              </button>
            ))}
          </div>
        </div>

        {/* Daily Revenue Chart */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Daily Earnings</h2>
          {dailyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dailyRevenue.map((d: any) => ({ date: d._id.slice(5), earnings: d.revenue, sales: d.sales }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
                <Tooltip formatter={(v: any) => [`$${Number(v).toFixed(2)}`, 'Earnings']} />
                <Legend />
                <Line type="monotone" dataKey="earnings" stroke="#1E73FF" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400">No data for this period</div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue by Course */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Earnings by Course</h2>
            {byCourse.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={byCourse.slice(0, 6).map((c: any) => ({
                  name: c.courseTitle?.length > 18 ? c.courseTitle.slice(0, 18) + '…' : (c.courseTitle || 'Unknown'),
                  earnings: Math.round(c.revenue)
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `$${v}`} />
                  <Tooltip formatter={(v: any) => [`$${v}`, 'Earnings']} />
                  <Bar dataKey="earnings" fill="#1E73FF" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-400">No sales for this period</div>
            )}
          </div>

          {/* Payment Method Split */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h2>
            {byMethod.length > 0 ? (
              <div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={byMethod.map((m: any) => ({ name: m._id, value: Math.round(m.revenue) }))}
                      cx="50%" cy="50%" outerRadius={80} dataKey="value">
                      {byMethod.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => [`$${v}`, 'Earnings']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {byMethod.map((m: any, i: number) => (
                    <div key={m._id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-gray-700 capitalize">{m._id}</span>
                      </div>
                      <span className="font-medium">{formatPrice(m.revenue)} · {m.count} sales</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-400">No payments for this period</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
