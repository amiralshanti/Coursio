import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/home/Hero';
import FeaturedCourses from '@/components/home/FeaturedCourses';
import LearningPathsSection from '@/components/home/LearningPathsSection';
import PlatformFeatures from '@/components/home/PlatformFeatures';
import TopInstructors from '@/components/home/TopInstructors';
import CertificatesSection from '@/components/home/CertificatesSection';
import MobileAppSection from '@/components/home/MobileAppSection';
import CTASection from '@/components/home/CTASection';

export const metadata: Metadata = {
  title: { absolute: 'Coursio — Learn skills that move your career forward' },
  description: 'Browse expert-led courses, earn verifiable certificates, and book live sessions with instructors. Learn at your own pace on Coursio.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Coursio — Learn skills that move your career forward',
    description: 'Expert-led courses, verifiable certificates, and live instructor sessions.',
    url: '/',
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedCourses />
      <LearningPathsSection />
      <PlatformFeatures />
      <TopInstructors />
      <CertificatesSection />
      <MobileAppSection />
      <CTASection />
    </>
  );
}
