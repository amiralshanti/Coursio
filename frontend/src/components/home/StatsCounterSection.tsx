'use client';
import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Users, BookOpen, Award, GraduationCap, Star } from 'lucide-react';
import api from '@/lib/api';

function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toFixed(1);
}

function useCounter(end: number, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    if (!start) return;
    const startTime = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(eased * end);
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [end, duration, start]);
  return value;
}

interface Stat { icon: React.ElementType; end: number; suffix?: string; label: string; color: string; shadow: string; }

function StatCard({ stat, index }: { stat: Stat; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const count = useCounter(stat.end, 2200, isInView);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="text-center group"
    >
      <motion.div whileHover={{ scale: 1.06, y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} className="card-white rounded-3xl p-6 h-full">
        <div className={`w-14 h-14 rounded-2xl bg-linear-to-br ${stat.color} flex items-center justify-center mx-auto mb-4`} style={{ boxShadow: `0 8px 24px ${stat.shadow}` }}>
          <stat.icon className="w-6 h-6 text-white" />
        </div>
        <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1 tracking-tight">
          {formatNumber(count)}{stat.suffix || ''}
        </div>
        <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
      </motion.div>
    </motion.div>
  );
}

export default function StatsCounterSection() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    api.get('/stats').then(r => setData(r.data.data)).catch(() => setData(null));
  }, []);

  if (!data) return null;

  // Real, database-driven numbers only — any metric at 0 is hidden so we never inflate.
  const items: Stat[] = [
    { icon: BookOpen,      end: data.courses,       label: 'Courses',             color: 'from-violet-500 to-purple-500', shadow: 'rgba(139,92,246,0.25)' },
    { icon: Users,         end: data.students,      label: 'Enrollments',         color: 'from-[#1E73FF] to-cyan-500',    shadow: 'rgba(59,130,246,0.25)' },
    { icon: GraduationCap, end: data.instructors,   label: 'Instructors',         color: 'from-pink-500 to-rose-500',     shadow: 'rgba(244,63,94,0.25)' },
    { icon: Award,         end: data.certificates,  label: 'Certificates Issued', color: 'from-amber-500 to-orange-500',  shadow: 'rgba(245,158,11,0.25)' },
    { icon: Star,          end: data.averageRating, suffix: '/5', label: 'Average Rating', color: 'from-[#1E73FF] to-[#1656BF]', shadow: 'rgba(99,102,241,0.25)' },
  ].filter(s => s.end > 0);

  if (items.length === 0) return null;

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: 'linear-gradient(175deg, #f8fafc 0%, #f1f5f9 60%, #ffffff 100%)' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-[#1E73FF]/20 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="text-center mb-14">
          <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">By the numbers</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Coursio at a glance</h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">Real numbers from our growing learning community.</p>
        </motion.div>

        <div className={`grid grid-cols-2 gap-4 ${items.length >= 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'} max-w-5xl mx-auto`}>
          {items.map((stat, i) => <StatCard key={stat.label} stat={stat} index={i} />)}
        </div>
      </div>
    </section>
  );
}
