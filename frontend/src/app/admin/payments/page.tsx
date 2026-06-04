'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Badge from '@/components/ui/Badge';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminPaymentsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<{ totalRevenue: number; totalPayments: number } | null>(null);

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (!user) return;
    fetchPayments();
  }, [user, authLoading, page]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const [paymentsRes, statsRes] = await Promise.all([
        api.get('/admin/payments', { params: { page, limit: 20 } }),
        api.get('/admin/stats'),
      ]);
      setPayments(paymentsRes.data.data);
      setTotal(paymentsRes.data.total || 0);
      if (statsRes.data.data?.stats) {
        setStats({
          totalRevenue: statsRes.data.data.stats.totalRevenue,
          totalPayments: statsRes.data.data.stats.totalEnrollments,
        });
      }
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const statusVariant = (status: string) => {
    if (status === 'completed') return 'success';
    if (status === 'pending') return 'warning';
    if (status === 'failed') return 'danger';
    return 'default';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          {stats && (
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">{formatPrice(stats.totalRevenue)}</div>
              <div className="text-xs text-gray-500">Total Revenue</div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : payments.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No payments found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">User</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Course / Plan</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Gateway</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Amount</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-left px-5 py-3 font-medium text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p: any) => (
                    <tr key={p._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3">
                        <p className="font-medium text-gray-900">{p.user?.name || 'Unknown'}</p>
                        <p className="text-gray-500 text-xs">{p.user?.email}</p>
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {p.course?.title || 'Course Purchase'}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="default" size="sm" className="capitalize">
                          {p.paymentMethod || 'paypal'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 font-semibold text-green-600">{formatPrice(p.amount)}</td>
                      <td className="px-5 py-3">
                        <Badge variant={statusVariant(p.status)} size="sm" className="capitalize">
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{formatDate(p.createdAt)}</td>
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
