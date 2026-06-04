'use client';

import { motion } from 'framer-motion';
import {
  MonitorPlay,
  Award,
  LineChart,
  Smartphone,
  MessagesSquare,
  ClipboardCheck,
  MessageSquareReply,
  DownloadCloud,
  type LucideIcon,
} from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const FEATURES: Feature[] = [
  {
    icon: MonitorPlay,
    title: 'Interactive lessons',
    description: 'Hands-on video modules that respond as you learn.',
  },
  {
    icon: Award,
    title: 'Certificates',
    description: 'Earn shareable credentials when you finish a course.',
  },
  {
    icon: LineChart,
    title: 'Progress tracking',
    description: 'See exactly where you are and what comes next.',
  },
  {
    icon: Smartphone,
    title: 'Mobile learning',
    description: 'Pick up any lesson on any device, anywhere.',
  },
  {
    icon: MessagesSquare,
    title: 'Community discussions',
    description: 'Ask questions and learn alongside fellow students.',
  },
  {
    icon: ClipboardCheck,
    title: 'Quizzes & assignments',
    description: 'Test your understanding with practical exercises.',
  },
  {
    icon: MessageSquareReply,
    title: 'Instructor feedback',
    description: 'Get personal guidance directly from experts.',
  },
  {
    icon: DownloadCloud,
    title: 'Offline access',
    description: 'Download lessons and keep learning without a connection.',
  },
];

export default function PlatformFeatures() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <p className="eyebrow">Platform</p>
          <h2 className="mt-3 text-3xl sm:text-[2.6rem] font-extrabold tracking-tight text-[#0F172A]">
            Everything you need to learn effectively
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-[#475569]">
            A complete toolkit built to keep you engaged, accountable, and
            moving forward from your first lesson to your final certificate.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  ease: EASE,
                  delay: (index % 4) * 0.08,
                }}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]">
                  <Icon className="h-5 w-5 text-[#1E73FF]" strokeWidth={2} />
                </div>
                <h3 className="mt-5 font-semibold text-[#0F172A]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-[#64748B]">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
