'use client';
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function CTASection() {
  return (
    <section className="animated-bg text-white py-24 sm:py-32">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Start learning today.
          </h2>

          <p className="mt-5 text-lg text-[#94A3B8]">
            Join 50,000+ professionals building in-demand skills with Coursio.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9]"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/10"
            >
              Browse Courses
            </Link>
          </div>

          <p className="mt-8 text-sm text-[#64748B]">
            No credit card required · Cancel anytime
          </p>
        </motion.div>
      </div>
    </section>
  );
}
