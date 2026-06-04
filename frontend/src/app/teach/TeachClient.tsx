'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Play, DollarSign, BarChart3, Users, Globe, Award,
  Upload, Video, BookOpen, TrendingUp, ChevronDown,
  ChevronUp, Sparkles, ArrowRight, Zap, Shield, Clock,
  Star, Heart, MessageSquare
} from 'lucide-react';

/* ── Constants ── */
const EASE: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

const REASONS = [
  {
    icon: DollarSign,
    title: 'Earn Revenue',
    description: 'Keep 97% of every course sale — Coursio takes just a 3% fee. Withdraw to PayPal anytime with transparent earnings reports.',
    color: 'from-green-500 to-emerald-500',
    shadow: 'rgba(16,185,129,0.3)',
  },
  {
    icon: Globe,
    title: 'Reach the World',
    description: 'Your courses are available to 500K+ students in 120+ countries. Teach once, impact thousands.',
    color: 'from-[#1E73FF] to-[#1656BF]',
    shadow: 'rgba(30, 115, 255,0.3)',
  },
  {
    icon: BarChart3,
    title: 'Powerful Analytics',
    description: 'Track enrollments, revenue, ratings, and student engagement with a real-time instructor dashboard.',
    color: 'from-[#1E73FF] to-[#1A65E0]',
    shadow: 'rgba(30, 115, 255,0.3)',
  },
  {
    icon: Shield,
    title: 'Secure Payments',
    description: 'PayPal-powered payments with automatic payouts. No chasing invoices or managing billing.',
    color: 'from-amber-500 to-orange-500',
    shadow: 'rgba(245,158,11,0.3)',
  },
  {
    icon: Zap,
    title: 'Easy Course Builder',
    description: 'Upload videos, add articles, create quizzes, and organize sections with our intuitive course editor.',
    color: 'from-pink-500 to-rose-500',
    shadow: 'rgba(244,63,94,0.3)',
  },
  {
    icon: Award,
    title: 'Certificates',
    description: 'Students receive verified certificates on completion — increasing the perceived value of your courses.',
    color: 'from-[#1E73FF] to-[#1656BF]',
    shadow: 'rgba(30, 115, 255,0.3)',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Plan Your Curriculum',
    description: 'Choose your topic and outline your sections and lessons. Focus on practical, actionable skills students can apply immediately.',
    icon: BookOpen,
  },
  {
    step: '02',
    title: 'Record & Upload',
    description: 'Record your video lessons and upload them to Coursio. Add articles, quizzes, and downloadable resources for a complete learning experience.',
    icon: Video,
  },
  {
    step: '03',
    title: 'Publish & Promote',
    description: 'Set your price, write a compelling description, and publish. Your course is instantly available to students worldwide.',
    icon: Upload,
  },
  {
    step: '04',
    title: 'Grow & Earn',
    description: 'Track your performance in the instructor dashboard. Engage with students, update your content, and watch your revenue grow.',
    icon: TrendingUp,
  },
];

const TESTIMONIALS = [
  {
    name: 'James Chen',
    role: 'Full-Stack Developer',
    text: 'I started with one React course and now earn a full-time income on Coursio. The platform makes it incredibly easy to focus on what I love — teaching.',
    students: '24,000+',
    courses: 8,
    rating: 4.9,
    color: 'from-[#1E73FF] to-[#1656BF]',
  },
  {
    name: 'Priya Sharma',
    role: 'Data Science Instructor',
    text: 'The analytics dashboard is phenomenal. I can see exactly which lessons resonate, where students drop off, and optimize my content accordingly.',
    students: '18,500+',
    courses: 5,
    rating: 4.8,
    color: 'from-[#1E73FF] to-[#1A65E0]',
  },
  {
    name: 'Maria Lopez',
    role: 'UX Design Expert',
    text: 'Coursio gave me a global audience I never could have reached on my own. Students from 80+ countries have taken my courses. The support team is incredible.',
    students: '11,200+',
    courses: 3,
    rating: 4.9,
    color: 'from-emerald-500 to-teal-600',
  },
];

const FAQ = [
  {
    q: 'What qualifications do I need to teach?',
    a: 'No formal credentials are required. If you have expertise and passion for a subject, you can teach it. We look for practical knowledge and the ability to explain concepts clearly.',
  },
  {
    q: 'How much can I earn?',
    a: 'Earnings vary based on your course pricing, topic demand, and marketing efforts. You keep 97% of every sale — Coursio only takes a 3% platform fee. Link your PayPal in your instructor dashboard to withdraw anytime.',
  },
  {
    q: 'What equipment do I need?',
    a: 'A computer, a decent microphone, and screen recording software are enough to get started. Many successful instructors begin with just a laptop and a USB mic.',
  },
  {
    q: 'Can I teach in any language?',
    a: 'Currently, our platform supports courses in any language. We recommend teaching in the language you are most comfortable with for the best student experience.',
  },
  {
    q: 'When and how do I get paid?',
    a: 'Link your PayPal email in the instructor dashboard, then request a withdrawal of your available balance anytime (minimum $1). Coursio reviews and sends the payout to your PayPal. You can track everything in real-time under Earnings & Payouts.',
  },
  {
    q: 'Can I update my course after publishing?',
    a: 'Absolutely. You can add, edit, or remove lessons at any time. We encourage instructors to keep their courses up to date for the best student experience.',
  },
];

/* ── Components ── */
function FAQItem({ item, index }: { item: typeof FAQ[0]; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: EASE }}
      className="border-b border-gray-100 last:border-b-0"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left group"
      >
        <span className="text-sm font-semibold text-gray-900 group-hover:text-[#1E73FF] transition-colors pr-4">
          {item.q}
        </span>
        {open ? (
          <ChevronUp className="w-5 h-5 text-gray-400 shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
        )}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.2 }}
          className="pb-5"
        >
          <p className="text-sm text-gray-600 leading-relaxed">{item.a}</p>
        </motion.div>
      )}
    </motion.div>
  );
}

/* ── Main page ── */
export default function TeachPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden text-white" style={{ minHeight: '85vh' }}>
        <div className="absolute inset-0 hero-bg" />
        <div className="absolute inset-0 hero-grid opacity-40 pointer-events-none" />
        {/* Glow orbs */}
        <div className="absolute -top-20 right-1/3 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-[#1E73FF]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-amber-300 mb-6 border border-amber-500/25"
              style={{ background: 'rgba(251,191,36,0.08)' }}
            >
              <Sparkles className="w-4 h-4" />
              Become a Coursio instructor
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
            >
              Teach the World.{' '}
              <span
                className="relative"
                style={{
                  background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 40%, #fcd34d 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Get Paid.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
              className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              Create online courses, reach students in 120+ countries, and build a sustainable income doing what you love. No upfront costs. No technical skills needed.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/register?role=instructor">
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 font-bold px-8 py-4 rounded-2xl text-sm transition-all"
                  style={{
                    background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                    color: '#111827',
                    boxShadow: '0 4px 24px rgba(251,191,36,0.35)',
                  }}
                >
                  Get Started for Free
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <a href="#how-it-works">
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 font-semibold px-8 py-4 rounded-2xl text-sm text-white border border-white/20 hover:bg-white/10 transition-all"
                >
                  <Play className="w-4 h-4" /> See How It Works
                </motion.button>
              </a>
            </motion.div>

            {/* Quick stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease: EASE }}
              className="flex flex-wrap items-center justify-center gap-8 mt-14 pt-8"
              style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
            >
              {[
                { value: '97%', label: 'You keep per sale' },
                { value: 'Free', label: 'To get started' },
                { value: 'PayPal', label: 'Fast payouts' },
                { value: 'Anytime', label: 'Withdraw earnings' },
              ].map(({ value, label }) => (
                <div key={label} className="text-center">
                  <div className="text-2xl font-bold text-white">{value}</div>
                  <div className="text-sm text-gray-400">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Wave */}
        <div className="wave-bottom">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-16 sm:h-20">
            <path d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill="#ffffff" />
          </svg>
        </div>
      </section>

      {/* ─── Why Teach on Coursio ─── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">Why Coursio</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Everything You Need to Succeed</h2>
            <p className="text-gray-500 mt-2 max-w-xl mx-auto">
              We provide the tools, audience, and support so you can focus on creating great content
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {REASONS.map((reason, i) => (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
              >
                <motion.div
                  whileHover={{ y: -6, boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
                  className="card-white rounded-2xl p-6 h-full"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-linear-to-br ${reason.color} flex items-center justify-center mb-4`}
                    style={{ boxShadow: `0 8px 24px ${reason.shadow}` }}
                  >
                    <reason.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{reason.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{reason.description}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="py-24 relative" style={{ background: 'linear-gradient(175deg, #fff7f7 0%, #fff0f0 50%, #fff7f7 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">Getting started</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">From Idea to Published in 4 Steps</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
                className="relative"
              >
                <div className="card-white rounded-2xl p-6 h-full text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#1E73FF]/5 flex items-center justify-center mx-auto mb-4">
                    <step.icon className="w-6 h-6 text-[#1E73FF]" />
                  </div>
                  <div className="text-xs font-bold text-[#1E73FF] uppercase tracking-wider mb-2">Step {step.step}</div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                </div>
                {/* Connector arrow (desktop) */}
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 z-10 -translate-y-1/2">
                    <ArrowRight className="w-5 h-5 text-gray-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-24 relative" style={{ background: 'linear-gradient(175deg, #fff7f7 0%, #fff0f0 50%, #fff7f7 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">FAQ</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Frequently Asked Questions</h2>
          </motion.div>

          <div className="card-white rounded-2xl p-6 sm:p-8">
            {FAQ.map((item, i) => (
              <FAQItem key={i} item={item} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <section className="py-24 relative overflow-hidden animated-bg text-white">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}
        />
        <motion.div
          className="absolute -top-20 left-1/4 w-96 h-96 rounded-full bg-[#1E73FF]/20 blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl font-bold mb-6 leading-tight"
          >
            Ready to Share Your{' '}
            <span className="text-yellow-400">Knowledge?</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-gray-300 mb-10 max-w-xl mx-auto"
          >
            Share your expertise and earn on Coursio. It&apos;s free to get started and takes just minutes to create your account.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/register?role=instructor">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 font-bold px-8 py-4 rounded-2xl text-sm"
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
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-gray-300"
          >
            {['Free to start', 'No upfront costs', 'Cancel anytime'].map((badge, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                {badge}
              </span>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
