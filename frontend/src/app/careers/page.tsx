import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { MapPin, Briefcase } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Join the Coursio team and help make education accessible to everyone.',
};

const perks = [
  'Fully remote — work from anywhere',
  'Competitive salary and equity',
  'Unlimited learning budget',
  'Flexible hours, async-first culture',
  'Health, dental, and vision insurance',
  'Annual team retreats',
];

const openings: { title: string; team: string; location: string; type: string; description: string }[] = [];

export default function CareersPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-[#1E73FF]/5 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-5">Work at Coursio</h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Help us build the future of online education. We are a small, remote team making a big
            impact on how people learn.
          </p>
        </div>
      </section>

      {/* Perks */}
      <section className="py-16 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Why Join Us</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {perks.map((perk) => (
              <div
                key={perk}
                className="flex items-center gap-3 bg-[#1E73FF]/5 rounded-xl px-4 py-3"
              >
                <div className="w-2 h-2 rounded-full bg-[#1E73FF] shrink-0" />
                <span className="text-sm text-gray-700">{perk}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Openings */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Open Positions</h2>

          {openings.length === 0 ? (
            <p className="text-gray-500 mb-8">No open positions right now. Check back later or send us your resume below.</p>
          ) : (
            <>
              <p className="text-gray-500 mb-8">{openings.length} roles currently open</p>
              <div className="space-y-4">
                {openings.map((job) => (
                  <div
                    key={job.title}
                    className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                        <span className="text-sm text-[#1E73FF] font-medium">{job.team}</span>
                      </div>
                      <div className="flex gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5" />
                          {job.type}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{job.description}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="text-center mt-12 bg-[#1E73FF]/5 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Don&apos;t see a fit?</h3>
            <p className="text-gray-500 text-sm mb-4">
              We are always looking for talented people. Send us your resume and tell us how you
              would contribute.
            </p>
            <a
              href="mailto:careers@coursio.com"
              className="inline-block px-6 py-2.5 bg-[#1E73FF] text-white rounded-xl text-sm font-semibold hover:bg-[#1A65E0] transition-colors"
            >
              Send Resume
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
