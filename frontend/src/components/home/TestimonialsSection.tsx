'use client';

import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

type Testimonial = {
  quote: string;
  name: string;
  initials: string;
  role: string;
  avatarBg: string;
  outcome: string;
};

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'I went from a help-desk role to writing production code in eight months. The project-based courses gave me a portfolio that actually got interviews — and offers.',
    name: 'Daniel Okafor',
    initials: 'DO',
    role: 'Self-taught developer',
    avatarBg: '#0F172A',
    outcome: 'Hired as Frontend Engineer at Shopify',
  },
  {
    quote:
      'After fifteen years in retail management, I thought it was too late to switch careers. The data analytics track proved me wrong. I now lead reporting for an entire region.',
    name: 'Priya Raman',
    initials: 'PR',
    role: 'Former retail manager',
    avatarBg: '#1E73FF',
    outcome: 'Switched careers to Data Analyst',
  },
  {
    quote:
      'I used Coursio to close the gaps in my system design knowledge before review season. Three months later I was leading my own team and mentoring two junior engineers.',
    name: 'Marcus Lindqvist',
    initials: 'ML',
    role: 'Backend Engineer',
    avatarBg: '#0F172A',
    outcome: 'Promoted to Senior Engineer',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="max-w-2xl"
        >
          <p className="eyebrow">Success Stories</p>
          <h2 className="mt-3 text-3xl sm:text-[2.6rem] font-extrabold tracking-tight text-[#0F172A]">
            Careers transformed by Coursio
          </h2>
          <p className="mt-4 text-lg text-[#475569] leading-relaxed">
            Real learners who used Coursio to land new roles, earn promotions,
            and pivot into the fields they always wanted.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: EASE, delay: i * 0.12 }}
              className="flex h-full flex-col rounded-2xl border border-[#E5E7EB] bg-white p-7"
            >
              <Quote className="h-10 w-10 text-[#E5E7EB]" aria-hidden="true" />

              <blockquote className="mt-4 flex-1 text-lg font-medium leading-relaxed text-[#0F172A]">
                {t.quote}
              </blockquote>

              <span className="mt-6 inline-flex w-fit items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1E73FF]">
                {t.outcome}
              </span>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-[#E5E7EB] pt-6">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: t.avatarBg }}
                  aria-hidden="true"
                >
                  {t.initials}
                </span>
                <span className="flex flex-col">
                  <span className="font-semibold text-[#0F172A]">{t.name}</span>
                  <span className="text-sm text-[#64748B]">{t.role}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
