'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Download, PlayCircle, RefreshCw, Smartphone, Play, Star } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

const FEATURES = [
  {
    icon: Download,
    title: 'Download lessons',
    description: 'Learn offline on the go.',
  },
  {
    icon: PlayCircle,
    title: 'Continue watching',
    description: 'Pick up exactly where you left off.',
  },
  {
    icon: RefreshCw,
    title: 'Progress sync',
    description: 'Seamless across all your devices.',
  },
] as const;

const UP_NEXT = [
  'Variables & Scope',
  'Functions in Depth',
] as const;

export default function MobileAppSection() {
  return (
    <section className="section-navy py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-2 items-center gap-12">
          {/* LEFT */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE }}
              className="eyebrow"
            >
              Mobile App
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
              className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight"
            >
              Keep learning, anywhere
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
              className="mt-4 max-w-lg text-base sm:text-lg leading-relaxed text-[#94A3B8]"
            >
              Take your courses with you. Download lessons, track your progress, and
              keep going whether you are online or off.
            </motion.p>

            <div className="mt-10 space-y-6">
              {FEATURES.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.08, ease: EASE }}
                  className="flex items-start gap-4"
                >
                  <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-white/10">
                    <feature.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{feature.title}</h3>
                    <p className="mt-0.5 text-sm text-[#94A3B8]">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4, ease: EASE }}
              className="mt-10 flex flex-wrap gap-3"
            >
              <button
                type="button"
                className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-left text-white transition-colors hover:bg-white/10"
              >
                <Smartphone className="h-6 w-6 flex-none" />
                <span className="leading-tight">
                  <span className="block text-[11px] text-[#94A3B8]">Download on the</span>
                  <span className="block text-sm font-semibold">App Store</span>
                </span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-left text-white transition-colors hover:bg-white/10"
              >
                <Play className="h-6 w-6 flex-none" />
                <span className="leading-tight">
                  <span className="block text-[11px] text-[#94A3B8]">Get it on</span>
                  <span className="block text-sm font-semibold">Google Play</span>
                </span>
              </button>
            </motion.div>
          </div>

          {/* RIGHT — pure-CSS iPhone mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="flex justify-center"
          >
            <div
              className="relative mx-auto w-full max-w-[280px] rounded-[2.75rem] border border-white/10 bg-[#1E293B] p-2.5"
              style={{ boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)' }}
            >
              {/* notch */}
              <div className="absolute left-1/2 top-2.5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />

              {/* screen */}
              <div className="overflow-hidden rounded-[2.25rem] bg-white">
                <div className="px-5 pb-6 pt-9">
                  {/* top bar */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wide text-[#94A3B8]">
                        Now playing
                      </p>
                      <p className="text-sm font-bold text-[#0F172A]">JavaScript Basics</p>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-[#0F172A]/5" />
                  </div>

                  {/* video placeholder */}
                  <div className="mt-4 flex aspect-video items-center justify-center rounded-xl bg-[#0F172A]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
                      <PlayCircle className="h-7 w-7 text-white" />
                    </div>
                  </div>

                  {/* lesson title */}
                  <h4 className="mt-4 text-sm font-bold leading-snug text-[#0F172A]">
                    Working with Arrays & Objects
                  </h4>

                  {/* progress */}
                  <div className="mt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0F172A]/10">
                      <div className="h-full w-[65%] rounded-full bg-[#1E73FF]" />
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium text-[#94A3B8]">65% complete</p>
                  </div>

                  {/* up next */}
                  <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                    Up next
                  </p>
                  <div className="mt-2 space-y-2">
                    {UP_NEXT.map((title) => (
                      <div
                        key={title}
                        className="flex items-center gap-3 rounded-lg border border-[#0F172A]/5 bg-[#0F172A]/[0.02] px-3 py-2"
                      >
                        <div className="flex h-7 w-7 flex-none items-center justify-center rounded-md bg-[#1E73FF]/10">
                          <PlayCircle className="h-4 w-4 text-[#1E73FF]" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#0F172A]">{title}</p>
                          <p className="text-[10px] text-[#94A3B8]">8 min</p>
                        </div>
                        <Star className="ml-auto h-3.5 w-3.5 flex-none text-[#0F172A]/15" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
