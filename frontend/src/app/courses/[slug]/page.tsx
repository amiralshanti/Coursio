import type { Metadata } from 'next';
import CourseDetailClient from './CourseDetailClient';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

async function getCourse(slug: string) {
  try {
    const res = await fetch(`${API}/courses/${slug}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const j = await res.json();
    return j.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCourse(slug);
  if (!c) return { title: 'Course', description: 'Explore expert-led courses on Coursio.' };
  const description = c.shortDescription || (c.description ? String(c.description).slice(0, 160) : 'Learn on Coursio.');
  const images = c.thumbnail ? [{ url: c.thumbnail }] : undefined;
  return {
    title: c.title,
    description,
    alternates: { canonical: `/courses/${slug}` },
    openGraph: { title: c.title, description, url: `/courses/${slug}`, type: 'website', images },
    twitter: { card: 'summary_large_image', title: c.title, description, images: c.thumbnail ? [c.thumbnail] : undefined },
  };
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCourse(slug);

  const jsonLd = c && {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.title,
    description: c.shortDescription || c.description || undefined,
    url: `${SITE}/courses/${slug}`,
    image: c.thumbnail || undefined,
    provider: { '@type': 'Organization', name: 'Coursio', sameAs: SITE },
    ...(typeof c.instructor === 'object' && c.instructor?.name
      ? { author: { '@type': 'Person', name: c.instructor.name } } : {}),
    ...(c.averageRating > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: c.averageRating, reviewCount: c.totalReviews || 1 } } : {}),
  };

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <CourseDetailClient />
    </>
  );
}
