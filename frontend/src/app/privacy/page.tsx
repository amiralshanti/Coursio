import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Learn how Coursio collects, uses, and protects your personal information.',
};

const sections = [
  {
    title: '1. Information We Collect',
    content: [
      'When you create an account, we collect your name, email address, and password (stored in hashed form). If you enroll as an instructor, we also collect payment-related details necessary to process payouts.',
      'We automatically collect certain technical information when you use Coursio, including your IP address, browser type, device information, pages visited, and timestamps. This data helps us improve performance and diagnose issues.',
      'If you purchase a course, payment is processed through PayPal. We store transaction IDs and order references but never store your full payment credentials on our servers.',
    ],
  },
  {
    title: '2. How We Use Your Information',
    content: [
      'We use your information to operate and maintain your account, process course enrollments and payments, send transactional emails (enrollment confirmations, password resets, certificates), personalize your learning experience, and improve the platform.',
      'We do not sell your personal information to third parties. We may share limited data with service providers (payment processors, email delivery, cloud storage) strictly to operate the platform.',
    ],
  },
  {
    title: '3. Cookies and Tracking',
    content: [
      'Coursio uses essential cookies to keep you signed in and remember your preferences. We use an HttpOnly cookie for authentication tokens, which cannot be accessed by client-side scripts.',
      'We may use analytics tools to understand how users interact with the platform. You can disable non-essential cookies through your browser settings at any time.',
    ],
  },
  {
    title: '4. Data Storage and Security',
    content: [
      'Your data is stored in secured databases. Passwords are hashed using industry-standard algorithms. Authentication tokens are issued as JWTs with expiration times.',
      'Course media and user-uploaded files are stored on Cloudflare R2 or local server storage, depending on the deployment configuration. We apply access controls to protect uploaded content.',
      'While we implement reasonable security measures, no system is completely immune to breaches. We encourage you to use a strong, unique password for your Coursio account.',
    ],
  },
  {
    title: '5. Your Rights',
    content: [
      'You may access, update, or delete your personal information at any time through your profile settings. If you wish to delete your account entirely, contact our support team.',
      'If you are located in the EU/EEA, you have additional rights under the GDPR, including the right to data portability, the right to restrict processing, and the right to object to certain uses of your data.',
    ],
  },
  {
    title: '6. Third-Party Services',
    content: [
      'Coursio integrates with third-party services including PayPal (payments), Cloudflare (content delivery and storage), and Google Fonts (typography). Each of these services has its own privacy policy governing how they handle data.',
    ],
  },
  {
    title: '7. Children\'s Privacy',
    content: [
      'Coursio is not directed at children under the age of 13. We do not knowingly collect personal information from children. If we become aware that a child under 13 has provided us with personal data, we will take steps to delete it.',
    ],
  },
  {
    title: '8. Changes to This Policy',
    content: [
      'We may update this Privacy Policy from time to time. When we make material changes, we will notify you by email or by posting a notice on the platform. Your continued use of Coursio after changes are posted constitutes acceptance of the updated policy.',
    ],
  },
  {
    title: '9. Contact Us',
    content: [
      'If you have questions about this Privacy Policy or how your data is handled, please reach out to our support team through the Help Center.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <Link
            href="/"
            className="text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium transition-colors"
          >
            &larr; Back to Home
          </Link>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-gray-500 mb-10">Last updated: April 2026</p>

        <div className="prose prose-gray max-w-none">
          <p className="text-gray-600 leading-relaxed mb-8">
            Your privacy matters to us. This Privacy Policy explains what information Coursio
            collects, how we use it, and the choices you have. By using Coursio, you agree to the
            practices described below.
          </p>

          {sections.map((section) => (
            <div key={section.title} className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">{section.title}</h2>
              {section.content.map((paragraph, i) => (
                <p key={i} className="text-gray-600 leading-relaxed mb-3">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
