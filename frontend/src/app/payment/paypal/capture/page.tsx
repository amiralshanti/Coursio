'use client';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, XCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

type Status = 'loading' | 'success' | 'error';

function PayPalCaptureContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token'); // PayPal order ID

  const [status,   setStatus]   = useState<Status>('loading');
  const [errorMsg, setErrorMsg] = useState('');

  /* Guard: prevents double-execution in React StrictMode (development) */
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    if (!token) {
      setErrorMsg('Missing payment information. Please try again.');
      setStatus('error');
      return;
    }

    const capture = async () => {
      try {
        // Only send orderId — backend resolves courseId from its own DB record (never trust client)
        await api.post('/payments/paypal/capture', { orderId: token });
        setStatus('success');
        // Brief success flash before redirect so users see confirmation
        setTimeout(() => router.replace('/payment/success?paypal=true'), 1200);
      } catch (err: any) {
        setErrorMsg(
          err.response?.data?.error ||
          'Payment capture failed. Please contact support if you were charged.'
        );
        setStatus('error');
      }
    };

    capture();
  }, [token, router]);

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center px-4 relative overflow-hidden">
      {/* Bg glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full bg-[#1E73FF]/10 blur-3xl" />
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 rounded-full bg-[#1E73FF]/10 blur-3xl" />
      </div>

      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}
      />

      <div className="relative z-10 w-full max-w-sm">
        <AnimatePresence mode="wait">

          {/* Loading */}
          {status === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 p-10 text-center"
              style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}
            >
              <div className="relative w-16 h-16 mx-auto mb-6">
                {/* Outer ring */}
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-blue-400/30"
                  animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                />
                <div className="w-16 h-16 rounded-full bg-[#1E73FF]/20 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-blue-300 animate-spin" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Confirming Payment</h2>
              <p className="text-blue-200 text-sm">Please wait, do not close this page.</p>
              <div className="flex justify-center gap-1 mt-6">
                {[0, 1, 2].map(i => (
                  <motion.span
                    key={i}
                    className="w-2 h-2 rounded-full bg-blue-400"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Success flash */}
          {status === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 p-10 text-center"
              style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}
            >
              <motion.div
                className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.6 }}
              >
                <CheckCircle className="w-8 h-8 text-green-400" />
              </motion.div>
              <h2 className="text-xl font-bold text-white mb-2">Payment Confirmed!</h2>
              <p className="text-green-200 text-sm">Redirecting you now…</p>
            </motion.div>
          )}

          {/* Error */}
          {status === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/15 p-10 text-center"
              style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}
            >
              <motion.div
                className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.5 }}
              >
                <XCircle className="w-8 h-8 text-red-400" />
              </motion.div>
              <h2 className="text-xl font-bold text-white mb-2">Payment Failed</h2>
              <p className="text-red-200 text-sm mb-8">{errorMsg}</p>
              <div className="flex flex-col gap-3">
                <Link href="/courses">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full bg-white text-gray-900 font-bold py-3.5 px-6 rounded-2xl transition-all hover:bg-gray-50"
                  >
                    Browse Courses
                  </motion.button>
                </Link>
                <button
                  onClick={() => history.back()}
                  className="w-full border border-white/20 hover:bg-white/5 text-gray-300 font-semibold py-3.5 px-6 rounded-2xl transition-all"
                >
                  Go Back
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

export default function PayPalCapturePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white/60" />
      </div>
    }>
      <PayPalCaptureContent />
    </Suspense>
  );
}
