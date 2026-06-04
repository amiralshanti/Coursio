import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BookOpen, CreditCard, GraduationCap, Settings, Shield, ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Help Center',
  description: 'Get answers to common questions about Coursio — accounts, courses, payments, certificates, and more.',
};

const categories = [
  {
    icon: Settings,
    title: 'Account & Profile',
    questions: [
      { q: 'How do I create an account?', a: 'Click "Sign up" in the top right corner. Enter your name, email, and a password. You can register as a student or instructor.' },
      { q: 'How do I reset my password?', a: 'Click "Log in", then "Forgot password?". Enter your email and we\'ll send you a reset link. The link expires after 1 hour.' },
      { q: 'How do I update my profile?', a: 'Go to your Dashboard > Settings. You can change your name, email, avatar, and password from there.' },
      { q: 'How do I delete my account?', a: 'Contact our support team through the Contact page. Account deletion is permanent and cannot be undone.' },
    ],
  },
  {
    icon: BookOpen,
    title: 'Courses & Learning',
    questions: [
      { q: 'How do I enroll in a course?', a: 'Browse courses, click on one you like, and click "Enroll Now". Free courses grant instant access. Paid courses require payment through PayPal.' },
      { q: 'Can I access courses on mobile?', a: 'Yes. Coursio is fully responsive and works on phones and tablets. Open it in your mobile browser — no app download needed.' },
      { q: 'How do I track my progress?', a: 'Your Dashboard shows all enrolled courses with progress bars. Each lesson is automatically marked as complete when you finish watching.' },
      { q: 'Do courses expire?', a: 'No. Once you enroll in a course, you have lifetime access to all its content.' },
    ],
  },
  {
    icon: CreditCard,
    title: 'Payments & Refunds',
    questions: [
      { q: 'What payment methods do you accept?', a: 'We accept payments through PayPal, which supports credit cards, debit cards, and PayPal balance.' },
      { q: 'Can I get a refund?', a: 'Yes. You can request a refund within 14 days of purchase if you\'ve completed less than 30% of the course. Contact support with your order details.' },
      { q: 'Are there any hidden fees?', a: 'No. The price shown on the course page is the full price. There are no subscription fees or recurring charges.' },
      { q: 'Is my payment information secure?', a: 'Yes. Payments are processed entirely by PayPal. We never store your credit card or bank details on our servers.' },
    ],
  },
  {
    icon: GraduationCap,
    title: 'Certificates',
    questions: [
      { q: 'How do I get a certificate?', a: 'Complete all lessons in a course. Your certificate is generated automatically and can be downloaded from your Dashboard > Certificates.' },
      { q: 'Are certificates verified?', a: 'Yes. Each certificate has a unique ID and a verification URL that anyone can use to confirm its authenticity.' },
      { q: 'Can I share my certificate?', a: 'Yes. You can download it as an image, share the verification link, or add it directly to your LinkedIn profile.' },
    ],
  },
  {
    icon: Shield,
    title: 'Instructors',
    questions: [
      { q: 'How do I become an instructor?', a: 'Register with the "Instructor" role, or contact support to upgrade your existing account. Then go to the Instructor Dashboard to create your first course.' },
      { q: 'How do I get paid?', a: 'Instructor payouts are processed through PayPal. You can view your earnings and payout history in the Instructor Analytics dashboard.' },
      { q: 'Can I edit a published course?', a: 'Yes. Go to Instructor Dashboard > Courses > click the course > Edit. You can update content, add lessons, and change pricing at any time.' },
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-[#1E73FF]/5 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-gray-900">Help Center</h1>
          <p className="text-gray-500 text-lg">
            Find answers to common questions about using Coursio.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {categories.map(({ icon: Icon, title, questions }) => (
              <div key={title}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#1E73FF]" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                </div>

                <div className="space-y-3">
                  {questions.map(({ q, a }) => (
                    <details key={q} className="group bg-white border border-[#1E73FF]/10 rounded-xl">
                      <summary className="flex items-center justify-between cursor-pointer px-5 py-4 text-sm font-medium text-gray-900 hover:bg-[#1E73FF]/5 rounded-xl transition-colors">
                        {q}
                        <ChevronRight className="w-4 h-4 text-gray-400 group-open:rotate-90 transition-transform shrink-0 ml-3" />
                      </summary>
                      <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">
                        {a}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Still need help */}
          <div className="text-center mt-16 bg-[#1E73FF]/5 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Still need help?</h3>
            <p className="text-gray-500 text-sm mb-4">
              Can&apos;t find what you are looking for? Our support team is here to help.
            </p>
            <Link
              href="/contact"
              className="inline-block px-6 py-2.5 bg-[#1E73FF] text-white rounded-xl text-sm font-semibold hover:bg-[#1A65E0] transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
