'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFeaturedCourses } from '@/hooks/useCourses';
import CourseCard from '@/components/courses/CourseCard';
import { Course } from '@/types';

const EASE: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden animate-pulse">
      <div className="aspect-video bg-[#F1F5F9]" />
      <div className="p-5 space-y-3">
        <div className="h-3 bg-[#F1F5F9] rounded-full w-16" />
        <div className="h-4 bg-[#F1F5F9] rounded-full w-3/4" />
        <div className="h-3 bg-[#F1F5F9] rounded-full w-1/2" />
        <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
          <div className="h-5 bg-[#F1F5F9] rounded-full w-14" />
          <div className="h-7 bg-[#F1F5F9] rounded-full w-20" />
        </div>
      </div>
    </div>
  );
}

export default function FeaturedCourses() {
  const { courses, loading } = useFeaturedCourses();

  return (
    <section className="section-white py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12"
        >
          <div>
            <p className="eyebrow">Featured Courses</p>
            <h2 className="mt-3 text-3xl sm:text-[2.6rem] font-extrabold tracking-tight text-[#0F172A]">
              Top-rated courses, hand-picked
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-[#475569]">
              Explore courses loved by thousands of learners, taught by working professionals.
            </p>
          </div>
          <Link
            href="/courses"
            className="hidden sm:inline-flex items-center gap-1.5 text-[#1E73FF] hover:text-[#1A65E0] font-semibold text-sm group whitespace-nowrap"
          >
            View all courses
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-gray-200 rounded-2xl">
            <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Courses are on the way</h3>
            <p className="text-gray-500 text-sm">New courses are being published. Check back soon.</p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {courses.map(course => (
              <motion.div key={course._id} variants={itemVariants}>
                <CourseCard course={course} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Mobile view all link */}
        <div className="mt-10 text-center sm:hidden">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-[#1E73FF] font-semibold text-sm"
          >
            View all courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
