'use client';

import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Share2,
  BadgeCheck,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

type Benefit = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const BENEFITS: Benefit[] = [
  {
    icon: CheckCircle2,
    title: 'Verifiable certificates',
    description: 'Every certificate has a unique verification link.',
  },
  {
    icon: Share2,
    title: 'LinkedIn integration',
    description: 'Add credentials to your profile in one click.',
  },
  {
    icon: BadgeCheck,
    title: 'Employer recognition',
    description: 'Trusted by hiring teams worldwide.',
  },
];

export default function CertificatesSection() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          {/* LEFT */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <p className="eyebrow">Certificates</p>
            <h2 className="mt-3 text-3xl sm:text-[2.6rem] font-extrabold tracking-tight text-[#0F172A]">
              Certificates that get recognized
            </h2>
            <p className="mt-4 max-w-xl text-lg text-[#475569]">
              Finish a course and earn a credential you can actually use. Share
              it, verify it, and let employers know your skills are the real
              thing.
            </p>

            <ul className="mt-10 space-y-7">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <li key={benefit.title} className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF]">
                      <Icon
                        className="h-5 w-5 text-[#1E73FF]"
                        strokeWidth={2}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#0F172A]">
                        {benefit.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#64748B]">
                        {benefit.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* RIGHT — certificate mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
            className="lg:rotate-1"
          >
            <div className="relative rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-[0_30px_60px_-25px_rgba(15,23,42,0.25)]">
              {/* subtle inner border accent */}
              <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#E5E7EB]" />

              <div className="relative px-3 py-4 sm:px-5 sm:py-6">
                {/* header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BadgeCheck
                      className="h-5 w-5 text-[#1E73FF]"
                      strokeWidth={2}
                    />
                    <span className="text-base font-extrabold tracking-tight text-[#0F172A]">
                      Coursio
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                    No. CRS-2026-0481
                  </span>
                </div>

                {/* title block */}
                <div className="mt-10 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#64748B]">
                    Certificate of Completion
                  </p>
                  <p className="mt-6 text-xs uppercase tracking-[0.18em] text-[#94A3B8]">
                    This certifies that
                  </p>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A]">
                    Alex Karim
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#94A3B8]">
                    has successfully completed
                  </p>
                  <p className="mt-2 text-base font-semibold text-[#1E73FF]">
                    Product Design Fundamentals
                  </p>
                </div>

                {/* divider */}
                <div className="mt-10 h-px w-full bg-[#E5E7EB]" />

                {/* footer */}
                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <p className="font-[cursive] text-lg italic text-[#0F172A]">
                      Coursio Academy
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#64748B]">
                      Issued June 2026
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1.5">
                    <ShieldCheck
                      className="h-4 w-4 text-[#1E73FF]"
                      strokeWidth={2}
                    />
                    <span className="text-xs font-semibold text-[#1E73FF]">
                      Verified
                    </span>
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
