import type { Metadata } from 'next';
import ContactClient from './ContactClient';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the Coursio team. We are here to help with courses, payments, and instructor questions.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact Coursio', description: 'Get in touch with the Coursio team.', url: '/contact', type: 'website' },
};

export default function ContactPage() {
  return <ContactClient />;
}
