'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { XCircle, ArrowLeft, RefreshCw, ShieldCheck } from 'lucide-react';

export default function PaymentCancelPage() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-slate-900 to-gray-800 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Bg orbs */}
      <motion.div
        className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full bg-red-500/8 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/4 left-1/4 w-96 h-96 rounded-full bg-orange-500/8 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}
      />

      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, scale: 0.75, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, type: 'spring', bounce: 0.35 }}
            className="relative z-10 w-full max-w-md"
          >
            <div
              className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 overflow-hidden"
              style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)' }}
            >
              {/* Top stripe */}
              <div className="h-1.5 bg-linear-to-r from-orange-500 via-red-500 to-pink-500" />

              <div className="p-10 text-center">
                {/* Animated X icon */}
                <motion.div
                  className="w-24 h-24 mx-auto mb-6 relative"
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', bounce: 0.5, duration: 0.8 }}
                >
                  {/* Pulse ring */}
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-red-400/50"
                    animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
                  />
                  <div className="w-24 h-24 rounded-full bg-linear-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-xl shadow-red-900/50">
                    <XCircle className="w-12 h-12 text-white" strokeWidth={2} />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <h1 className="text-3xl font-bold text-white mb-2">Payment Cancelled</h1>
                  <p className="text-gray-400 mb-8">
                    No charges were made to your account.<br />
                    You can retry whenever you&apos;re ready.
                  </p>
                </motion.div>

                {/* Guarantee note */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55 }}
                  className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 mb-8 text-left"
                >
                  <ShieldCheck className="w-6 h-6 text-green-400 shrink-0" />
                  <p className="text-sm text-gray-300">
                    Your payment info is never stored on our servers. All transactions are handled securely by PayPal.
                  </p>
                </motion.div>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65 }}
                  className="flex flex-col gap-3"
                >
                  <Link href="/courses">
                    <motion.button
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full bg-white text-gray-900 font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all hover:bg-gray-50"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      Back to Courses
                    </motion.button>
                  </Link>
                  <button
                    onClick={() => history.back()}
                    className="w-full border border-white/20 hover:border-white/40 hover:bg-white/5 text-gray-300 font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Try Again
                  </button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
