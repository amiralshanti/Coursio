import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Learn how Coursio uses cookies and similar technologies.',
};

const sections = [
  {
    title: '1. What Are Cookies',
    content: [
      'Cookies are small text files stored on your device when you visit a website. They help the site remember your preferences, keep you signed in, and understand how you use the platform.',
      'Coursio uses cookies and similar technologies (such as local storage) to provide, protect, and improve the platform.',
    ],
  },
  {
    title: '2. Essential Cookies',
    content: [
      'These cookies are required for the platform to function and cannot be disabled. They handle authentication (keeping you signed in), security protections, and basic platform functionality.',
      'We use an HttpOnly cookie to store your authentication token securely. This cookie cannot be accessed by client-side JavaScript and is sent only to our servers.',
    ],
  },
  {
    title: '3. Functional Cookies',
    content: [
      'These cookies remember your preferences, such as your preferred language or display settings. They make your experience more convenient but are not strictly necessary for the platform to work.',
      'We also use localStorage to store your authentication token as a fallback, ensuring you stay signed in across browser sessions.',
    ],
  },
  {
    title: '4. Analytics Cookies',
    content: [
      'We may use analytics cookies to understand how visitors interact with Coursio. This includes which pages are visited most, how long users spend on each page, and where they navigate from.',
      'This data is aggregated and anonymized. We use it to improve the platform, fix issues, and prioritize new features. We do not use analytics data to personally identify individual users.',
    ],
  },
  {
    title: '5. Advertising Cookies',
    content: [
      'Coursio may display ads through third-party advertising networks. These networks may use cookies to show you relevant ads based on your browsing activity across different websites.',
      'You can opt out of personalized advertising through your browser settings or through industry opt-out tools such as the Digital Advertising Alliance (DAA) opt-out page.',
    ],
  },
  {
    title: '6. Third-Party Cookies',
    content: [
      'Some features on Coursio involve third-party services that may set their own cookies. These include PayPal (payment processing), Google Fonts (typography), and embedded video players.',
      'We do not control third-party cookies. Please refer to the privacy policies of these services for more information on their cookie practices.',
    ],
  },
  {
    title: '7. Managing Cookies',
    content: [
      'Most browsers allow you to control cookies through their settings. You can block all cookies, delete existing cookies, or set your browser to notify you when a cookie is being set.',
      'Please note that disabling essential cookies will prevent you from signing in and using core features of Coursio. Disabling other cookies may reduce the quality of your experience.',
    ],
  },
  {
    title: '8. Changes to This Policy',
    content: [
      'We may update this Cookie Policy from time to time. When we make material changes, we will update the "Last updated" date at the top of this page. Your continued use of Coursio constitutes acceptance of the updated policy.',
    ],
  },
];

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero header */}
      <div className="bg-[#1E73FF]/5 border-b border-[#1E73FF]/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium transition-colors mb-8"
          >
            &larr; Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Cookie Policy</h1>
          <p className="text-gray-500 text-sm">Last updated: April 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <p className="text-gray-600 leading-relaxed mb-12 text-base">
          This Cookie Policy explains how Coursio uses cookies and similar technologies when you
          visit our platform. It covers what cookies are, why we use them, and how you can control them.
        </p>

        <div className="space-y-10">
          {sections.map((section) => (
            <div key={section.title} className="pb-10 border-b border-gray-100 last:border-0 last:pb-0">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-[#1E73FF] inline-block shrink-0" />
                {section.title}
              </h2>
              <div className="space-y-3 pl-3">
                {section.content.map((paragraph, i) => (
                  <p key={i} className="text-gray-600 leading-relaxed text-sm">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-400">
            Questions about our cookie practices?{' '}
            <Link href="/contact" className="text-[#1E73FF] hover:text-[#1A65E0] font-medium transition-colors">
              Contact us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
