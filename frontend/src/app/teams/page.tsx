import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Users, BookOpen, BarChart3, Shield, CheckCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Coursio for Teams',
  description: 'Upskill your team with Coursio — access thousands of courses with team management, progress tracking, and analytics.',
};

const features = [
  {
    icon: Users,
    title: 'Team Management',
    description: 'Add and manage team members from a central dashboard. Assign courses, set deadlines, and track who has completed what.',
  },
  {
    icon: BookOpen,
    title: 'Full Course Library',
    description: 'Your team gets unlimited access to our entire catalog of 10,000+ courses across development, design, data, business, and more.',
  },
  {
    icon: BarChart3,
    title: 'Progress Analytics',
    description: 'Real-time dashboards show team-wide progress, completion rates, and skill gaps so you can measure ROI on learning investment.',
  },
  {
    icon: Shield,
    title: 'Admin Controls',
    description: 'Set learning paths, restrict content by department, manage billing centrally, and integrate with your existing SSO provider.',
  },
];

const plans: { name: string; seats: string; price: string; period: string; popular?: boolean; features: string[] }[] = [];

export default function TeamsPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-[#1E73FF]/5 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-5 text-gray-900">Coursio for Teams</h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Upskill your entire team with access to thousands of expert-led courses.
            Track progress, assign learning paths, and build the skills your organization needs.
          </p>
          <a
            href="mailto:teams@coursio.com"
            className="inline-block mt-8 px-8 py-3 bg-[#1E73FF] text-white rounded-xl font-semibold hover:bg-[#1A65E0] transition-colors"
          >
            Get Started
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-10 text-center">
            Everything Your Team Needs
          </h2>
          <div className="grid sm:grid-cols-2 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#1E73FF]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 bg-[#1E73FF]/5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-10 text-center">Team Plans</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`bg-white rounded-2xl p-6 border ${
                  plan.popular ? 'border-[#1E73FF]/30 ring-2 ring-[#1E73FF]/10' : 'border-gray-100'
                } relative`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1E73FF] text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-gray-500 mb-4">{plan.seats}</p>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href="mailto:teams@coursio.com"
                  className={`block text-center py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-[#1E73FF] text-white hover:bg-[#1A65E0]'
                      : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {plan.price === 'Custom' ? 'Contact Sales' : 'Get Started'}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
