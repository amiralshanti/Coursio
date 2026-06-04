'use client';

import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

const COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Spotify', 'Airbnb'] as const;

export default function TrustedBySection() {
  return (
    <section className="border-t border-b border-[#E5E7EB] bg-white py-14 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE }}
          className="text-center text-sm font-medium uppercase tracking-wider text-[#94A3B8]"
        >
          Teams and learners worldwide trust Coursio.
        </motion.p>

        <motion.ul
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14"
        >
          {COMPANIES.map((name) => (
            <li key={name}>
              <span className="text-xl font-semibold tracking-tight text-[#94A3B8] transition-colors hover:text-[#0F172A]">
                {name}
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
