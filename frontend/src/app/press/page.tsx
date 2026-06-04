import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ExternalLink, Download, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Press',
  description: 'Coursio press resources, media coverage, and brand assets.',
};

const coverage: { outlet: string; title: string; date: string }[] = [];

const factSheet = [
  { label: 'Founded', value: '2024' },
  { label: 'Headquarters', value: 'Remote (Global)' },
  { label: 'Mission', value: 'Accessible education for everyone' },
];

export default function PressPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Header */}
      <div className="bg-[#1E73FF]/5 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium transition-colors"
          >
            &larr; Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-6 mb-2">Press</h1>
          <p className="text-gray-500 text-lg">
            Media resources, press coverage, and brand information.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Fact Sheet */}
        <section className="mb-14">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Company at a Glance</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {factSheet.map(({ label, value }) => (
              <div key={label} className="bg-[#1E73FF]/5 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">{label}</p>
                <p className="text-lg font-semibold text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Coverage */}
        <section className="mb-14">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">In the News</h2>
          {coverage.length === 0 ? (
            <p className="text-gray-500 text-sm">Press coverage coming soon.</p>
          ) : (
            <div className="space-y-3">
              {coverage.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between bg-white border border-[#1E73FF]/10 rounded-xl p-5 hover:shadow-sm transition-shadow"
                >
                  <div>
                    <span className="text-xs font-semibold text-[#1E73FF] uppercase tracking-wider">
                      {item.outlet}
                    </span>
                    <h3 className="text-gray-900 font-medium mt-1">{item.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{item.date}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400 shrink-0 ml-4" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Brand Assets */}
        <section className="mb-14">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Brand Assets</h2>
          <div className="bg-[#1E73FF]/5 rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-[#1E73FF] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-2xl font-[var(--font-poppins)]">C</span>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              Download our logo, brand guidelines, and product screenshots for press use.
            </p>
            <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E73FF] text-white rounded-xl text-sm font-semibold hover:bg-[#1A65E0] transition-colors">
              <Download className="w-4 h-4" />
              Download Brand Kit
            </button>
          </div>
        </section>

        {/* Contact */}
        <section className="bg-[#1E73FF]/5 rounded-2xl p-8 text-center">
          <Mail className="w-8 h-8 text-[#1E73FF] mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Media Inquiries</h2>
          <p className="text-gray-500 text-sm mb-4">
            For press inquiries, interviews, or partnership opportunities, contact our communications team.
          </p>
          <a
            href="mailto:press@coursio.com"
            className="text-[#1E73FF] font-semibold hover:text-[#1A65E0] transition-colors"
          >
            press@coursio.com
          </a>
        </section>
      </div>
    </div>
  );
}
