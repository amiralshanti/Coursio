'use client';
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, DollarSign, Globe, ArrowRight, Sparkles, BarChart3 } from 'lucide-react';

const PERKS = [
  { icon: Users,      value: '500K+', label: 'Student audience ready to learn' },
  { icon: DollarSign, value: '70%',   label: 'Revenue share on every sale' },
  { icon: Globe,      value: '120+',  label: 'Countries where students learn' },
  { icon: BarChart3,  value: '24/7',  label: 'Real-time analytics dashboard' },
];

const EASE: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

export default function BecomeInstructorSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0f0606 0%, #1a0a0a 40%, #220d0d 70%, #150707 100%)' }} />
          <div
            className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '32px 32px' }}
          />
          {/* Glow orbs */}
          <div className="absolute -top-20 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(30, 115, 255,0.15)' }} />
          <div className="absolute -bottom-20 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(30, 64, 175,0.10)' }} />

          <div className="relative z-10 grid lg:grid-cols-2 gap-12 p-10 sm:p-14 lg:p-16">
            {/* Left content */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: EASE }}
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-orange-300 mb-6 border border-orange-400/25"
                style={{ background: 'rgba(30, 115, 255,0.10)' }}
              >
                <Sparkles className="w-4 h-4" />
                Become an Instructor
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4"
              >
                Share Your Knowledge,{' '}
                <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #fbbf24, #f59e0b)' }}>
                  Earn Income
                </span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
                className="text-lg text-gray-300 mb-8 max-w-lg leading-relaxed"
              >
                Join thousands of instructors teaching on Coursio. Create courses, build your brand, and earn money doing what you love.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
                className="flex flex-wrap gap-3"
              >
                <Link href="/teach">
                  <motion.button
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 font-semibold px-7 py-3.5 rounded-2xl text-sm transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                      color: '#111827',
                      boxShadow: '0 4px 20px rgba(251,191,36,0.35)',
                    }}
                  >
                    Start Teaching Today
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Link>
                <Link href="/teach#how-it-works">
                  <motion.button
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 font-semibold px-7 py-3.5 rounded-2xl text-sm text-white border border-white/20 hover:bg-white/10 transition-all"
                  >
                    Learn More
                  </motion.button>
                </Link>
              </motion.div>
            </div>

            {/* Right: Perks grid */}
            <div className="grid grid-cols-2 gap-4">
              {PERKS.map((perk, i) => (
                <motion.div
                  key={perk.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.1, ease: EASE }}
                >
                  <motion.div
                    whileHover={{ scale: 1.04, y: -3 }}
                    className="rounded-2xl p-5 h-full"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.10)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                      <perk.icon className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="text-2xl font-bold text-white mb-1">{perk.value}</div>
                    <p className="text-sm text-gray-400 leading-snug">{perk.label}</p>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
