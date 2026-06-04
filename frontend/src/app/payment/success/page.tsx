'use client';
import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, BookOpen, ArrowRight, Star, Zap, Award } from 'lucide-react';
import { useCart } from '@/context/CartContext';

/* Confetti particle */
const CONFETTI_COLORS = ['#1E73FF', '#1656BF', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  left: Math.random() * 100,
  size: Math.random() * 8 + 6,
  delay: Math.random() * 0.8,
  duration: Math.random() * 1.5 + 2,
  rotation: Math.random() * 360,
}));

function ConfettiPiece({ c }: { c: typeof CONFETTI[0] }) {
  return (
    <motion.div
      className="absolute top-0 rounded-sm pointer-events-none"
      style={{ left: `${c.left}%`, width: c.size, height: c.size, background: c.color, rotate: c.rotation }}
      initial={{ y: -20, opacity: 1, rotate: c.rotation }}
      animate={{ y: 400, opacity: [1, 1, 0], rotate: c.rotation + 360 }}
      transition={{ duration: c.duration, delay: c.delay, ease: 'easeIn', repeat: Infinity, repeatDelay: 1.5 }}
    />
  );
}

function PaymentSuccessContent() {
  const [show, setShow] = useState(false);
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center px-4 relative overflow-hidden">
      {/* Confetti */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {CONFETTI.map(c => <ConfettiPiece key={c.id} c={c} />)}
      </div>

      {/* Bg orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#1E73FF]/10 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[#1656BF]/10 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
            className="relative z-10 w-full max-w-md"
          >
            {/* Card */}
            <div
              className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden"
              style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.2), 0 10px 30px rgba(30, 115, 255,0.15)' }}
            >
              {/* Top gradient stripe */}
              <div className="h-2 bg-linear-to-r from-[#1E73FF] via-[#1656BF] to-green-500" />

              <div className="p-10 text-center">
                {/* Animated check */}
                <motion.div
                  className="w-24 h-24 mx-auto mb-6 relative"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', bounce: 0.6, duration: 0.8 }}
                >
                  {/* Ripple rings */}
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="absolute inset-0 rounded-full border-2 border-green-400"
                      initial={{ scale: 1, opacity: 0.8 }}
                      animate={{ scale: 2.5, opacity: 0 }}
                      transition={{ duration: 1.5, delay: 0.4 + i * 0.4, repeat: Infinity, repeatDelay: 1 }}
                    />
                  ))}
                  <div className="w-24 h-24 rounded-full bg-linear-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-xl shadow-green-200">
                    <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
                  <p className="text-gray-500 mb-2">Your payment has been confirmed.</p>
                  <p className="text-gray-500 mb-8">You now have <strong className="text-gray-800">full access</strong> to your course.</p>
                </motion.div>

                {/* Feature highlights */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65 }}
                  className="grid grid-cols-3 gap-3 mb-8"
                >
                  {[
                    { icon: BookOpen, label: 'Instant Access',   color: 'bg-[#1E73FF]/5 text-[#1E73FF]' },
                    { icon: Award,    label: 'Certificate',      color: 'bg-[#1E73FF]/10 text-[#1E73FF]' },
                    { icon: Star,     label: 'Lifetime Access',  color: 'bg-amber-50 text-amber-600' },
                  ].map(({ icon: Icon, label, color }) => (
                    <div key={label} className={`${color} rounded-2xl p-3 text-center`}>
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                      <p className="text-xs font-semibold leading-tight">{label}</p>
                    </div>
                  ))}
                </motion.div>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75 }}
                  className="flex flex-col gap-3"
                >
                  <Link href="/my-courses">
                    <motion.button
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full bg-linear-to-r from-[#1E73FF] to-[#1656BF] hover:from-[#1A65E0] hover:to-[#1E73FF] text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#1E73FF]/20 transition-all"
                    >
                      <BookOpen className="w-5 h-5" />
                      Go to My Courses
                    </motion.button>
                  </Link>
                  <Link href="/courses">
                    <motion.button
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full border-2 border-gray-200 hover:border-[#1E73FF]/20 hover:bg-[#1E73FF]/5 text-gray-700 font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all"
                    >
                      Browse More Courses <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </Link>
                </motion.div>
              </div>
            </div>

            {/* Bottom flash badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="mt-4 text-center"
            >
              <span className="inline-flex items-center gap-1.5 text-white/70 text-sm">
                <Zap className="w-3.5 h-3.5" />
                Access is instant — check your email for confirmation
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}
