import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Calendar, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights on learning, teaching, and building skills — from the Coursio team.',
};

const posts: { title: string; excerpt: string; category: string; date: string; readTime: string; color: string }[] = [];

export default function BlogPage() {
  return (
    <div className="min-h-screen">
      {/* Hero header */}
      <div className="bg-[#1E73FF]/5 py-16 border-b border-[#1E73FF]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium transition-colors"
          >
            &larr; Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-6 mb-2">Blog</h1>
          <p className="text-gray-500 text-lg">
            Insights on learning, teaching, and building skills that matter.
          </p>
        </div>
      </div>

      {/* Posts grid */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.title}
              className="bg-white rounded-2xl border border-[#1E73FF]/10 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all group"
            >
              <div className="p-6">
                <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-4 ${post.color}`}>
                  {post.category}
                </span>
                <h2 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-[#1E73FF] transition-colors leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">
                  {post.excerpt}
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {post.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-lg font-semibold text-gray-900 mb-2">Coming Soon</p>
            <p className="text-gray-500">We&apos;re working on great content. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}
