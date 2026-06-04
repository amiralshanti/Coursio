'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import api from '@/lib/api';

const FALLBACK_CATEGORIES = [
  { _id: '1', name: 'Web Development',    slug: 'web-development',    icon: '💻', courseCount: 245, color: 'from-[#1E73FF] to-cyan-500' },
  { _id: '2', name: 'Mobile Development', slug: 'mobile-development', icon: '📱', courseCount: 120, color: 'from-purple-500 to-violet-500' },
  { _id: '3', name: 'Data Science',       slug: 'data-science',       icon: '📊', courseCount: 189, color: 'from-emerald-500 to-teal-500' },
  { _id: '4', name: 'Design',             slug: 'design',             icon: '🎨', courseCount: 98,  color: 'from-pink-500 to-rose-500' },
  { _id: '5', name: 'Business',           slug: 'business',           icon: '💼', courseCount: 156, color: 'from-orange-500 to-amber-500' },
  { _id: '6', name: 'Photography',        slug: 'photography',        icon: '📷', courseCount: 67,  color: 'from-sky-500 to-[#1E73FF]' },
  { _id: '7', name: 'Marketing',          slug: 'marketing',          icon: '📣', courseCount: 89,  color: 'from-red-500 to-orange-500' },
  { _id: '8', name: 'Music',              slug: 'music',              icon: '🎵', courseCount: 54,  color: 'from-[#1E73FF] to-[#1656BF]' },
];

const EASE: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden:   { opacity: 0, y: 24, scale: 0.95 },
  visible:  { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.5, ease: EASE } },
};

export default function CategoriesSection() {
  const [categories, setCategories] = useState<any[]>(FALLBACK_CATEGORIES);

  useEffect(() => {
    api.get('/categories').then(({ data }) => {
      if (data.data?.length) {
        setCategories(data.data.map((cat: any, i: number) => ({
          ...cat,
          color: FALLBACK_CATEGORIES[i % FALLBACK_CATEGORIES.length]?.color || 'from-[#1E73FF] to-cyan-500',
        })));
      }
    }).catch(() => {});
  }, []);

  return (
    <section className="pt-20 pb-28 section-categories relative overflow-hidden">
      {/* Top/bottom subtle lines */}
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-[#1E73FF]/20 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="text-sm font-semibold text-[#1E73FF] uppercase tracking-wider mb-2">Categories</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Explore by Category</h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            From coding to creative arts — find the skill that opens your next door
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {categories.map((cat) => (
            <motion.div key={cat._id} variants={itemVariants}>
              <Link
                href={`/courses?category=${cat._id}`}
                className="group block"
                style={{ perspective: 800 }}
              >
                <motion.div
                  whileHover={{
                    rotateX: -4,
                    rotateY: 4,
                    translateY: -6,
                    boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="flex items-center gap-4 p-5 rounded-2xl card-white hover:border-[#1E73FF]/20 transition-colors duration-200 h-full glow-card"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Gradient icon bg */}
                  <motion.div
                    className={`w-12 h-12 rounded-xl bg-linear-to-br ${cat.color || 'from-[#1E73FF] to-cyan-500'} flex items-center justify-center shrink-0 shadow-md`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <span className="text-xl">{cat.icon || '📚'}</span>
                  </motion.div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-[#1E73FF] leading-snug truncate transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {cat.courseCount > 0 ? `${cat.courseCount} courses` : 'Explore'}
                    </p>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Wave transition → TestimonialsSection */}
      <div className="wave-bottom">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-16 sm:h-20">
          <path d="M0,50 C240,10 480,70 720,35 C960,0 1200,65 1440,30 L1440,80 L0,80 Z" fill="#fff5f5" />
        </svg>
      </div>
    </section>
  );
}
