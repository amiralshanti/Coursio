'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import CourseCard from '@/components/courses/CourseCard';
import { getInitials } from '@/lib/utils';
import {
  BadgeCheck, Users, BookOpen, Star, Globe, Link2, AtSign, Share2,
} from 'lucide-react';

export default function InstructorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get(`/users/${id}/profile`)
      .then(r => { setProfile(r.data.data); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E73FF]" />
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center px-4">
        <Users className="w-12 h-12 text-gray-300 mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-1">Instructor not found</h1>
        <p className="text-gray-500">This profile doesn’t exist or is unavailable.</p>
      </div>
    );
  }

  const { name, avatar, headline, bio, expertise = [], socialLinks = {}, courses = [], stats = {}, isVerified } = profile;
  const socials: [string, any][] = [
    ['website', Globe], ['linkedin', Link2], ['twitter', AtSign], ['youtube', Share2],
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Hero */}
      <div className="bg-[#0F172A] text-white pt-28 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {avatar ? (
              <img src={avatar} alt={name} className="w-28 h-28 rounded-full object-cover border-4 border-white/10" />
            ) : (
              <div className="w-28 h-28 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white/10">
                {getInitials(name)}
              </div>
            )}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{name}</h1>
                {isVerified && <BadgeCheck className="w-6 h-6 text-[#1E73FF]" />}
              </div>
              {headline && <p className="text-gray-300 mt-1">{headline}</p>}

              {/* Stats */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 mt-4 text-sm text-gray-300">
                <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4" />{stats.totalCourses ?? 0} courses</span>
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4" />{(stats.totalStudents ?? 0).toLocaleString()} students</span>
                {stats.averageRating > 0 && (
                  <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />{stats.averageRating.toFixed(1)} rating</span>
                )}
              </div>

              {/* Socials */}
              <div className="flex items-center justify-center sm:justify-start gap-3 mt-4">
                {socials.map(([key, Icon]) =>
                  socialLinks[key] ? (
                    <a key={key} href={socialLinks[key]} target="_blank" rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#1E73FF] flex items-center justify-center transition-colors">
                      <Icon className="w-4 h-4 text-white" />
                    </a>
                  ) : null
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 space-y-8">
        {/* About + expertise */}
        {(bio || expertise.length > 0) && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            {bio && (
              <>
                <h2 className="font-semibold text-gray-900 mb-2">About</h2>
                <p className="text-gray-600 text-sm whitespace-pre-line leading-relaxed mb-5">{bio}</p>
              </>
            )}
            {expertise.length > 0 && (
              <>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {expertise.map((t: string) => (
                    <span key={t} className="text-sm bg-[#1E73FF]/10 text-[#1E73FF] font-medium px-3 py-1 rounded-full">{t}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Courses */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-4">Courses by {name.split(' ')[0]} ({courses.length})</h2>
          {courses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((c: any) => <CourseCard key={c._id} course={c} />)}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-sm text-gray-400">
              No published courses yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
