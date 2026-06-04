import type { Metadata } from 'next';
import CoursesClient from './CoursesClient';

export const metadata: Metadata = {
  title: 'All Courses',
  description: 'Browse expert-led courses across web development, data science, design, business and more. Filter by category, level and price.',
  alternates: { canonical: '/courses' },
  openGraph: {
    title: 'All Courses',
    description: 'Browse expert-led courses across many topics and skill levels.',
    url: '/courses',
    type: 'website',
  },
};

export default function CoursesPage() {
  return <CoursesClient />;
}
