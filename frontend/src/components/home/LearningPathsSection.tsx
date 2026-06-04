'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Code2,
  BrainCircuit,
  PenTool,
  ShieldCheck,
  ClipboardList,
  Megaphone,
  Layers,
  Clock,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

type LearningPath = {
  icon: LucideIcon;
  title: string;
  description: string;
  courses: number;
  months: number;
  skills: string[];
};

const PATHS: LearningPath[] = [
  {
    icon: Code2,
    title: 'Software Engineering',
    description: 'Build production-grade web apps from first principles to deployment.',
    courses: 9,
    months: 6,
    skills: ['JavaScript', 'React', 'Node.js'],
  },
  {
    icon: BrainCircuit,
    title: 'AI Engineering',
    description: 'Train, fine-tune, and ship machine learning models that scale.',
    courses: 8,
    months: 5,
    skills: ['Python', 'PyTorch', 'LLMs'],
  },
  {
    icon: PenTool,
    title: 'UI/UX Design',
    description: 'Design intuitive, accessible interfaces users genuinely love.',
    courses: 7,
    months: 4,
    skills: ['Figma', 'Prototyping', 'Design Systems'],
  },
  {
    icon: ShieldCheck,
    title: 'Cybersecurity',
    description: 'Defend systems with hands-on threat detection and response skills.',
    courses: 8,
    months: 5,
    skills: ['Networking', 'Pen Testing', 'SIEM'],
  },
  {
    icon: ClipboardList,
    title: 'Product Management',
    description: 'Lead roadmaps, ship features, and turn strategy into outcomes.',
    courses: 6,
    months: 3,
    skills: ['Roadmapping', 'Analytics', 'Agile'],
  },
  {
    icon: Megaphone,
    title: 'Digital Marketing',
    description: 'Grow audiences and revenue across search, social, and email.',
    courses: 7,
    months: 4,
    skills: ['SEO', 'Paid Ads', 'Content'],
  },
];

const container = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE },
  },
};

export default function LearningPathsSection() {
  return (
    <section className="bg-[#F8FAFC] py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <p className="eyebrow">Learning Paths</p>
          <h2 className="mt-3 text-3xl sm:text-[2.6rem] font-extrabold tracking-tight text-[#0F172A]">
            Guided paths to in-demand careers
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-[#475569]">
            Follow a structured sequence of courses curated by industry experts —
            built to take you from fundamentals to job-ready, one milestone at a time.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {PATHS.map((path) => {
            const Icon = path.icon;
            return (
              <motion.div key={path.title} variants={item}>
                <Link
                  href="/learning-paths"
                  className="group flex h-full flex-col rounded-2xl border border-[#E5E7EB] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.16)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1E73FF]">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#0F172A]">
                    {path.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {path.description}
                  </p>

                  <div className="mt-4 flex items-center gap-5 text-sm text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-4 w-4" strokeWidth={2} />
                      {path.courses} courses
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4" strokeWidth={2} />
                      ~{path.months} months
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {path.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#475569]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-[#1E73FF] transition-colors group-hover:text-[#1A65E0]">
                    Explore path
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      strokeWidth={2}
                    />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
