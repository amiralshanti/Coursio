'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Award, PlayCircle, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';

const EASE = [0.22, 1, 0.36, 1] as const;

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K+` : `${n}`);

export default function Hero() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { api.get('/stats').then(r => setStats(r.data.data)).catch(() => {}); }, []);

  // Real, data-driven trust chips — only shown for metrics that actually have data
  const trust = stats ? [
    { value: fmt(stats.courses), label: 'Courses', n: stats.courses },
    { value: fmt(stats.students), label: 'Students', n: stats.students },
    { value: fmt(stats.instructors), label: 'Instructors', n: stats.instructors },
  ].filter(t => t.n > 0) : [];

  return (
    <section className="relative overflow-hidden bg-white">
      {/* faint editorial dot grid, fades out before content */}
      <div className="absolute inset-0 dot-grid opacity-60 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)]" aria-hidden />

      <div className="relative max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-14 lg:gap-10 items-center pt-16 pb-20 lg:pt-24 lg:pb-28">
          {/* ── Left column ─────────────────────────────────────────── */}
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#475569]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E73FF]" />
              New cohorts open for 2026
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.05 }}
              className="mt-6 text-[2.7rem] leading-[1.05] sm:text-6xl sm:leading-[1.03] font-extrabold tracking-tight text-[#0F172A]"
            >
              Learn skills that{' '}
              <span className="text-[#1E73FF]">accelerate</span> your career.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.12 }}
              className="mt-6 text-lg leading-relaxed text-[#475569]"
            >
              Professional courses taught by industry experts. Learn at your own pace
              and earn certificates recognized by employers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.19 }}
              className="mt-9 flex flex-col sm:flex-row gap-3"
            >
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B]"
              >
                Explore Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                <Play className="h-4 w-4 text-[#1E73FF]" />
                Watch Demo
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.28 }}
              className={`mt-12 grid grid-cols-3 gap-6 max-w-md border-t border-[#E5E7EB] pt-7 ${trust.length === 0 ? 'hidden' : ''}`}
            >
              {trust.map((t) => (
                <div key={t.label}>
                  <div className="text-2xl font-bold text-[#0F172A]">{t.value}</div>
                  <div className="mt-1 text-sm text-[#64748B]">{t.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right column — dashboard mockup ─────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.18 }}
            className="relative mx-auto w-full max-w-[460px] lg:max-w-none"
          >
            <DashboardMockup />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─── Pure-CSS premium dashboard mockup ─────────────────────────────── */
function DashboardMockup() {
  return (
    <div className="relative">
      {/* main panel */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_30px_60px_-25px_rgba(15,23,42,0.25)]">
        {/* header row */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#94A3B8]">Welcome back</p>
            <p className="text-sm font-semibold text-[#0F172A]">Your learning</p>
          </div>
          <div className="h-9 w-9 rounded-full bg-[#0F172A] text-white grid place-items-center text-xs font-semibold">AK</div>
        </div>

        {/* progress card */}
        <div className="mt-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[#0F172A]">Product Design</span>
            <span className="text-[#1E73FF] font-semibold">72%</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
            <div className="h-full w-[72%] rounded-full bg-[#1E73FF]" />
          </div>
          <p className="mt-2 text-xs text-[#64748B]">18 of 25 lessons complete</p>
        </div>

        {/* enrolled course rows */}
        <div className="mt-4 space-y-2.5">
          {[
            { t: 'Advanced React Patterns', m: '12 lessons · 4h 20m', c: '#1E73FF' },
            { t: 'Data Structures in Python', m: '20 lessons · 6h 05m', c: '#0F172A' },
          ].map((r) => (
            <div key={r.t} className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] p-3">
              <div className="h-10 w-10 shrink-0 rounded-lg grid place-items-center" style={{ background: r.c }}>
                <PlayCircle className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0F172A]">{r.t}</p>
                <p className="truncate text-xs text-[#64748B]">{r.m}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
            </div>
          ))}
        </div>
      </div>

      {/* floating certificate badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
        className="absolute -right-4 -top-5 hidden sm:flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-[0_20px_40px_-18px_rgba(15,23,42,0.3)]"
      >
        <div className="h-9 w-9 rounded-lg bg-[#EFF6FF] grid place-items-center">
          <Award className="h-5 w-5 text-[#1E73FF]" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#0F172A]">Certificate earned</p>
          <p className="text-[11px] text-[#64748B]">UX Foundations</p>
        </div>
      </motion.div>

      {/* floating "continue watching" mini card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.62 }}
        className="absolute -left-5 -bottom-6 hidden sm:flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-[0_20px_40px_-18px_rgba(15,23,42,0.3)]"
      >
        <CheckCircle2 className="h-5 w-5 text-[#16A34A]" />
        <p className="text-xs font-semibold text-[#0F172A]">Lesson 18 completed</p>
      </motion.div>
    </div>
  );
}
