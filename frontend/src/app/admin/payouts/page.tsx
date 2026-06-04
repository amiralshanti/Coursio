'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import { Wallet, Check, X, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const FILTERS = [
  { label: 'Pending', value: 'pending' },
  { label: 'Paid', value: 'paid' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'All', value: '' },
];

const STATUS_STYLES: Record<string, string> = {
  pending: 'text-amber-700 bg-amber-50',
  paid: 'text-emerald-700 bg-emerald-50',
  rejected: 'text-red-600 bg-red-50',
};

export default function AdminPayoutsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.get('/payouts', { params: filter ? { status: filter } : {} })
      .then(r => { setPayouts(r.data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') { router.push('/dashboard'); return; }
    if (user) load();
  }, [user, authLoading, filter]);

  const process = async (id: string, status: 'paid' | 'rejected') => {
    setBusy(id);
    try {
      await api.put(`/payouts/${id}`, { status });
      toast.success(status === 'paid' ? 'Marked as paid' : 'Payout rejected');
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed');
    } finally { setBusy(null); }
  };

  const copyEmail = (email: string) => {
    navigator.clipboard?.writeText(email);
    toast.success('PayPal email copied');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-2 mb-1">
          <Wallet className="w-6 h-6 text-[#1E73FF]" />
          <h1 className="text-2xl font-bold text-gray-900">Instructor Payouts</h1>
        </div>
        <p className="text-sm text-gray-500 mb-6">Review withdrawal requests and send money to the instructor's PayPal, then mark as paid.</p>

        {/* Filters */}
        <div className="inline-flex bg-white border border-gray-200 rounded-lg p-0.5 mb-5">
          {FILTERS.map(f => (
            <button
              key={f.label}
              onClick={() => setFilter(f.value)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${filter === f.value ? 'bg-[#1E73FF] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-gray-400">Loading…</div>
          ) : payouts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-500 border-b border-gray-100">
                    <th className="px-5 py-3">Instructor</th>
                    <th className="px-5 py-3">PayPal</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3">Requested</th>
                    <th className="px-5 py-3 text-center">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {payouts.map((p: any) => (
                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-medium text-gray-900">{p.instructor?.name ?? 'Unknown'}</p>
                        <p className="text-xs text-gray-400">{p.instructor?.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        <button onClick={() => copyEmail(p.paypalEmail)} className="flex items-center gap-1 text-gray-700 hover:text-[#1E73FF]">
                          {p.paypalEmail} <Copy className="w-3.5 h-3.5" />
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">{formatPrice(p.amount)}</td>
                      <td className="px-5 py-3 text-gray-500">{formatDate(p.requestedAt || p.createdAt)}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLES[p.status] || ''}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {p.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => process(p._id, 'paid')}
                              disabled={busy === p._id}
                              className="flex items-center gap-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" /> Mark paid
                            </button>
                            <button
                              onClick={() => process(p._id, 'rejected')}
                              disabled={busy === p._id}
                              className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">{p.processedAt ? formatDate(p.processedAt) : '—'}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-gray-400">No {filter || ''} payouts.</div>
          )}
        </div>
      </div>
    </div>
  );
}
