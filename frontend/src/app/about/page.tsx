import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BookOpen, Users, Award, Globe, Heart, Zap } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Coursio — our mission to make world-class education accessible to everyone, everywhere.',
};

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const fmtStat = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K+` : `${n}`);
async function getStats() {
  try {
    const r = await fetch(`${API}/stats`, { next: { revalidate: 300 } });
    if (!r.ok) return null;
    return (await r.json()).data;
  } catch { return null; }
}

const values = [
  {
    icon: Heart,
    title: 'Accessible Education',
    description: 'We believe that quality education should be available to everyone, regardless of location, background, or financial situation.',
  },
  {
    icon: Zap,
    title: 'Practical Skills',
    description: 'Every course is designed around hands-on projects and real-world applications, so you can apply what you learn immediately.',
  },
  {
    icon: Users,
    title: 'Community First',
    description: 'Learning is better together. Our platform connects students and instructors in a supportive, collaborative environment.',
  },
  {
    icon: Award,
    title: 'Quality Standards',
    description: 'We review every course to ensure it meets our standards for content depth, production quality, and student outcomes.',
  },
];

const team = [
  { name: 'Sarah Chen', role: 'CEO & Co-Founder', initials: 'SC' },
  { name: 'Marcus Johnson', role: 'CTO & Co-Founder', initials: 'MJ' },
  { name: 'Priya Sharma', role: 'VP of Education', initials: 'PS' },
  { name: 'David Kim', role: 'Head of Engineering', initials: 'DK' },
  { name: 'Elena Rodriguez', role: 'Head of Design', initials: 'ER' },
  { name: 'James Osei', role: 'Head of Partnerships', initials: 'JO' },
];

export default async function AboutPage() {
  const s = await getStats();
  const stats = s ? [
    { value: fmtStat(s.courses), label: 'Courses', icon: BookOpen, n: s.courses },
    { value: fmtStat(s.students), label: 'Enrollments', icon: Users, n: s.students },
    { value: fmtStat(s.certificates), label: 'Certificates Issued', icon: Award, n: s.certificates },
    { value: fmtStat(s.instructors), label: 'Instructors', icon: Globe, n: s.instructors },
  ].filter(x => x.n > 0) : [];
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-white py-24 border-b border-gray-100">
        {/* Subtle background accent */}
        <div className="absolute inset-0 bg-[#1E73FF]/5 pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#1E73FF]/8 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-[#1E73FF]/6 blur-3xl pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block text-[#1E73FF] text-sm font-semibold tracking-widest uppercase mb-4">
            About Coursio
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Our Mission
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
            Coursio exists to make world-class education accessible to everyone, everywhere.
            We connect expert instructors with motivated learners to build the skills that matter.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ value, label, icon: Icon }) => (
              <div
                key={label}
                className="text-center group transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#1E73FF]/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-[#1E73FF]/15 transition-colors">
                  <Icon className="w-6 h-6 text-[#1E73FF]" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-1 w-8 rounded-full bg-[#1E73FF]" />
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Our Story</h2>
          </div>
          <div className="space-y-5 text-gray-600 leading-relaxed text-base sm:text-lg">
            <p>
              Coursio started with a simple observation: the best knowledge in the world is locked
              behind expensive institutions and geographic barriers. We set out to change that.
            </p>
            <p>
              Founded in 2024, we built a platform where anyone can teach what they know and anyone
              can learn what they need. Our instructors include industry professionals, university
              professors, and self-taught experts who have built real products and solved real problems.
            </p>
            <p>
              Today, Coursio serves over half a million students across 120 countries. From web
              development to data science, design to business strategy, our catalog covers the skills
              that employers actually look for. Every course includes hands-on projects, and
              completions are recognized with verifiable certificates.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block text-[#1E73FF] text-sm font-semibold tracking-widest uppercase mb-3">
              Our Values
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">What We Stand For</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {values.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-6 border border-[#1E73FF]/10 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#1E73FF]" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block text-[#1E73FF] text-sm font-semibold tracking-widest uppercase mb-3">
              The People
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Our Team</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            {team.map(({ name, role, initials }) => (
              <div
                key={name}
                className="text-center group transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="w-20 h-20 rounded-full bg-[#1E73FF] flex items-center justify-center mx-auto mb-3 shadow-md group-hover:shadow-lg transition-shadow">
                  <span className="text-white font-bold text-lg">{initials}</span>
                </div>
                <p className="font-semibold text-gray-900">{name}</p>
                <p className="text-sm text-gray-500 mt-0.5">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#1E73FF]/5">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
            Join the Coursio Community
          </h2>
          <p className="text-gray-600 mb-8 text-base sm:text-lg">
            Whether you want to learn a new skill or share your expertise, there is a place for you here.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/courses"
              className="px-6 py-3 bg-[#1E73FF] text-white rounded-xl font-semibold hover:bg-[#1A65E0] transition-colors shadow-sm hover:shadow-md"
            >
              Browse Courses
            </Link>
            <Link
              href="/register?role=instructor"
              className="px-6 py-3 border border-[#1E73FF]/30 text-[#1E73FF] rounded-xl font-semibold hover:bg-[#1E73FF]/5 transition-colors"
            >
              Become an Instructor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
