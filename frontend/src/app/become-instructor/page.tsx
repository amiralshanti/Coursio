import type { Metadata } from 'next';
import BecomeInstructorClient from './BecomeInstructorClient';

export const metadata: Metadata = {
  title: 'Become an Instructor',
  description: 'Apply to teach on Coursio. Submit your credentials and start creating courses once approved.',
  alternates: { canonical: '/become-instructor' },
  openGraph: { title: 'Become a Coursio Instructor', description: 'Apply to teach and start creating courses.', url: '/become-instructor', type: 'website' },
};

export default function BecomeInstructorPage() {
  return <BecomeInstructorClient />;
}
