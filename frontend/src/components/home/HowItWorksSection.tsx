'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Search, Play, Award, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    step: '01',
    title: 'Find Your Course',
    description: 'Browse thousands of courses across dozens of categories. Filter by topic, skill level, and rating to find the perfect match.',
    color: 'from-[#1E73FF] to-cyan-500',
    shadow: 'rgba(59,130,246,0.3)',
  },
  {
    icon: Play,
    step: '02',
    title: 'Learn at Your Pace',
    description: 'Watch video lessons, complete hands-on projects, and track your progress. Learn on any device, anytime, anywhere.',
    color: 'from-violet-500 to-purple-500',
    shadow: 'rgba(139,92,246,0.3)',
  },
  {
    icon: Award,
    step: '03',
    title: 'Earn Your Certificate',
    description: 'Complete the course and receive a verified certificate to showcase your new skills to employers and your network.',
    color: 'from-amber-500 to-orange-500',
    shadow: 'rgba(245,158,11,0.3)',
  },
];

const EASE: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

export default function HowItWorksSection() {
  return (
    <section className="py-24 section-white relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-[#1E73FF]/20 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">How it works</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Start Learning in 3 Simple Steps</h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            From browsing to certification, we make your learning journey smooth and rewarding
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connector line (desktop) */}
          <div className="hidden md:block absolute top-24 left-[20%] right-[20%] h-0.5 bg-linear-to-r from-[#1E73FF]/20 via-[#1E73FF]/30 to-[#1E73FF]/20" />

          {STEPS.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.15, ease: EASE }}
              className="relative text-center group"
            >
              {/* Step number ring */}
              <div className="relative mx-auto mb-6">
                <motion.div
                  whileHover={{ scale: 1.08, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className={`w-20 h-20 rounded-3xl bg-linear-to-br ${step.color} flex items-center justify-center mx-auto relative z-10`}
                  style={{ boxShadow: `0 12px 40px ${step.shadow}` }}
                >
                  <step.icon className="w-8 h-8 text-white" />
                </motion.div>
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center text-xs font-bold text-gray-900 z-20 shadow-sm">
                  {step.step}
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">{step.description}</p>

              {/* Arrow between steps (desktop) */}
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-10 -right-4 z-10">
                  <ArrowRight className="w-5 h-5 text-gray-300" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Wave transition */}
      <div className="wave-bottom">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-16 sm:h-20">
          <path d="M0,50 C360,10 720,70 1080,30 C1260,12 1380,50 1440,35 L1440,80 L0,80 Z" fill="#f8faff" />
        </svg>
      </div>
    </section>
  );
}
