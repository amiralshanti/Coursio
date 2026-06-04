'use client';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { MailCheck, CheckCircle, XCircle, Loader2, RefreshCw } from 'lucide-react';

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get('token');
  const { user, refreshUser } = useAuth();

  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>(token ? 'verifying' : 'idle');
  const [message, setMessage] = useState('');
  const [resending, setResending] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (!token || ran.current) return;
    ran.current = true;
    api.post('/auth/verify-email', { token })
      .then(() => { setStatus('success'); refreshUser().catch(() => {}); })
      .catch((e) => { setStatus('error'); setMessage(e.response?.data?.error || 'Verification failed'); });
  }, [token, refreshUser]);

  const resend = async () => {
    setResending(true);
    setDevLink(null);
    try {
      const { data } = await api.post('/auth/resend-verification', {});
      if (data.verifyUrl) setDevLink(data.verifyUrl);
    } catch (e: any) {
      setMessage(e.response?.data?.error || 'Could not resend');
    } finally { setResending(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-block"><span className="text-3xl font-bold text-gray-900">Coursio</span></Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          {status === 'verifying' && (
            <>
              <Loader2 className="w-10 h-10 text-[#1E73FF] animate-spin mx-auto mb-4" />
              <h1 className="text-xl font-bold text-gray-900">Verifying your email…</h1>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Email verified!</h1>
              <p className="text-gray-500 mb-6">Your account is now fully active.</p>
              <Link href="/dashboard" className="block w-full py-3 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-xl transition-colors">
                Go to dashboard
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Link invalid or expired</h1>
              <p className="text-gray-500 mb-6">{message || 'Request a new verification link below.'}</p>
              {user && (
                <button onClick={resend} disabled={resending}
                  className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-xl transition-colors disabled:opacity-50">
                  <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} /> Resend verification email
                </button>
              )}
            </>
          )}

          {status === 'idle' && (
            <>
              <div className="w-16 h-16 rounded-full bg-[#1E73FF]/10 flex items-center justify-center mx-auto mb-4">
                <MailCheck className="w-8 h-8 text-[#1E73FF]" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Verify your email</h1>
              <p className="text-gray-500 mb-6">
                {user?.email
                  ? <>We sent a verification link to <span className="font-medium text-gray-800">{user.email}</span>. Click it to activate your account.</>
                  : 'Check your inbox for a verification link to activate your account.'}
              </p>
              {user ? (
                <button onClick={resend} disabled={resending}
                  className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-xl transition-colors disabled:opacity-50">
                  <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} /> Resend verification email
                </button>
              ) : (
                <Link href="/login" className="block w-full py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors">
                  Back to login
                </Link>
              )}
            </>
          )}

          {/* Dev convenience: when no real mail provider is configured, the link is returned here */}
          {devLink && (
            <div className="mt-5 text-left bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-amber-800 mb-1">Dev mode — no email provider configured:</p>
              <a href={devLink} className="text-xs text-[#1E73FF] break-all underline">{devLink}</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E73FF]" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
