'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BadgeCheck, BookOpen, Users, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { getInitials } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function TopInstructors() {
  const [instructors, setInstructors] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api.get('/users/instructors')
      .then(r => setInstructors((r.data.data || []).slice(0, 4)))
      .catch(() => setInstructors([]))
      .finally(() => setLoaded(true));
  }, []);

  // Honest social proof: render nothing until we have real instructors
  if (!loaded || instructors.length === 0) return null;

  return (
    <section className="bg-[#F8FAFC] py-20 sm:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 max-w-3xl"
        >
          <div>
            <p className="eyebrow">Instructors</p>
            <h2 className="mt-3 text-3xl sm:text-[2.6rem] font-extrabold tracking-tight text-[#0F172A]">
              Learn from working professionals
            </h2>
            <p className="mt-4 text-base text-[#475569]">
              Courses taught by practitioners who have shipped real products and led teams.
            </p>
          </div>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {instructors.map((ins, index) => (
            <motion.div
              key={ins._id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: EASE }}
            >
              <Link
                href={`/instructors/${ins._id}`}
                className="block rounded-2xl border border-[#E5E7EB] bg-white p-6 h-full transition hover:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.16)] hover:-translate-y-0.5"
              >
                {ins.avatar ? (
                  <img src={ins.avatar} alt={ins.name} className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 text-white grid place-items-center text-base font-semibold">
                    {getInitials(ins.name)}
                  </div>
                )}
                <div className="mt-5 flex items-center gap-1.5">
                  <h3 className="font-bold text-[#0F172A] truncate">{ins.name}</h3>
                  {ins.isVerified && <BadgeCheck className="h-4 w-4 text-[#1E73FF] shrink-0" aria-label="Verified instructor" />}
                </div>
                {ins.headline && <p className="mt-1 text-sm text-[#1E73FF] font-medium truncate">{ins.headline}</p>}
                {ins.bio && <p className="mt-3 text-sm text-[#64748B] line-clamp-2">{ins.bio}</p>}

                <div className="border-t border-[#E5E7EB] pt-4 mt-4 flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#475569]">
                    <BookOpen className="h-4 w-4 text-[#64748B]" />{ins.totalCourses} courses
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#475569]">
                    <Users className="h-4 w-4 text-[#64748B]" />{(ins.totalStudents || 0).toLocaleString()}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/instructors" className="inline-flex items-center gap-1.5 text-[#1E73FF] hover:text-[#1A65E0] font-semibold text-sm">
            View all instructors <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
