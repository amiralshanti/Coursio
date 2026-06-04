import type { Metadata } from 'next';
import TeachClient from './TeachClient';

export const metadata: Metadata = {
  title: 'Teach — Share your expertise',
  description: 'Become a Coursio instructor. Create courses, keep 97% of every sale, and withdraw earnings to PayPal anytime. Free to get started.',
  alternates: { canonical: '/teach' },
  openGraph: { title: 'Teach on Coursio', description: 'Create courses and earn — you keep 97% of every sale.', url: '/teach', type: 'website' },
};

export default function TeachPage() {
  return <TeachClient />;
}
