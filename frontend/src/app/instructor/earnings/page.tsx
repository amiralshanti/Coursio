'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import { Wallet, DollarSign, Clock, CheckCircle, Banknote } from 'lucide-react';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

interface PayoutData {
  totalEarnings: number;
  withdrawn: number;
  requested: number;
  available: number;
  paypalEmail: string;
  payouts: any[];
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'text-amber-700 bg-amber-50',
  paid: 'text-emerald-700 bg-emerald-50',
  rejected: 'text-red-600 bg-red-50',
};

export default function InstructorEarningsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<PayoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paypalInput, setPaypalInput] = useState('');
  const [savingPaypal, setSavingPaypal] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const load = () => {
    api.get('/payouts/me')
      .then(r => {
        setData(r.data.data);
        setPaypalInput(r.data.data.paypalEmail || '');
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user && user.role !== 'instructor' && user.role !== 'admin') {
      router.push('/dashboard'); return;
    }
    if (user) load();
  }, [user, authLoading]);

  const savePaypal = async () => {
    if (!paypalInput.trim()) { toast.error('Enter your PayPal email'); return; }
    setSavingPaypal(true);
    try {
      await api.put('/users/profile', { paypalEmail: paypalInput.trim() });
      toast.success('PayPal account linked');
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to save');
    } finally { setSavingPaypal(false); }
  };

  const withdraw = async () => {
    setWithdrawing(true);
    try {
      await api.post('/payouts', {});
      toast.success('Withdrawal requested! Coursio will process it shortly.');
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to request withdrawal');
    } finally { setWithdrawing(false); }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E73FF]" />
      </div>
    );
  }

  const canWithdraw = !!data.paypalEmail && data.available >= 1;
  const cards = [
    { label: 'Available to withdraw', value: formatPrice(data.available), icon: Wallet, accent: 'from-[#1E73FF] to-[#1656BF]' },
    { label: 'Lifetime earnings', value: formatPrice(data.totalEarnings), icon: DollarSign, accent: 'from-slate-700 to-slate-900' },
    { label: 'Pending requests', value: formatPrice(data.requested), icon: Clock, accent: 'from-amber-500 to-amber-700' },
    { label: 'Total withdrawn', value: formatPrice(data.withdrawn), icon: CheckCircle, accent: 'from-emerald-500 to-emerald-700' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Earnings & Payouts</h1>
        <p className="text-sm text-gray-500 mb-6">You keep 97% of every sale — Coursio's fee is 3%.</p>

        {/* Balance cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {cards.map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className={`rounded-2xl p-5 text-white bg-linear-to-br ${accent} shadow-sm`}>
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-medium text-white/80">{label}</span>
                <Icon className="w-5 h-5 text-white/70" />
              </div>
              <div className="text-2xl font-bold">{value}</div>
            </div>
          ))}
        </div>

        {/* Link PayPal */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Banknote className="w-5 h-5 text-[#1E73FF]" />
            <h2 className="font-semibold text-gray-900">PayPal payout account</h2>
            {data.paypalEmail && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Linked</span>}
          </div>
          <p className="text-xs text-gray-500 mb-4">Coursio sends your withdrawals to this PayPal email.</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={paypalInput}
              onChange={e => setPaypalInput(e.target.value)}
              placeholder="you@paypal.com"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
            />
            <Button onClick={savePaypal} loading={savingPaypal}>
              {data.paypalEmail ? 'Update' : 'Link PayPal'}
            </Button>
          </div>
        </div>

        {/* Withdraw */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-gray-900">Withdraw your balance</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {data.available >= 1
                  ? <>You can withdraw <span className="font-semibold text-gray-900">{formatPrice(data.available)}</span> now.</>
                  : 'You need at least $1.00 available to withdraw.'}
              </p>
              {!data.paypalEmail && <p className="text-xs text-amber-600 mt-1">Link your PayPal account first.</p>}
            </div>
            <Button onClick={withdraw} loading={withdrawing} disabled={!canWithdraw} size="lg">
              <Wallet className="w-4 h-4 mr-1.5" /> Withdraw {data.available >= 1 ? formatPrice(data.available) : ''}
            </Button>
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Withdrawal history</h2>
          </div>
          {data.payouts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-500 border-b border-gray-100">
                    <th className="px-5 py-3">Requested</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-center">Status</th>
                    <th className="px-5 py-3">Processed</th>
                    <th className="px-5 py-3">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.payouts.map((p: any) => (
                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 text-gray-600">{formatDate(p.requestedAt || p.createdAt)}</td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">{formatPrice(p.amount)}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLES[p.status] || 'text-gray-600 bg-gray-50'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{p.processedAt ? formatDate(p.processedAt) : '—'}</td>
                      <td className="px-5 py-3 text-gray-500 truncate max-w-[160px]">{p.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-gray-400">No withdrawals yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
