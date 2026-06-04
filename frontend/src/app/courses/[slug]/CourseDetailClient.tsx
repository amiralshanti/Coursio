'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Course, Review, Enrollment } from '@/types';
import { formatPrice, formatDuration, formatDate } from '@/lib/utils';
import StarRating from '@/components/ui/StarRating';
import Button from '@/components/ui/Button';
import CourseReviews from '@/components/courses/CourseReviews';
import {
  CheckCircle, Clock, Users, BookOpen, Globe, Award,
  ChevronDown, ChevronUp, Play, Star, FileText, X,
  Tv, Download, Shield, Zap, BadgeCheck, MonitorPlay, CreditCard
} from 'lucide-react';
import toast from 'react-hot-toast';

function formatSeconds(s: number) {
  if (!s) return '';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  if (sec > 0) return `${m}m ${sec}s`;
  return `${m}m`;
}

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const [showAllSections, setShowAllSections] = useState(false);
  const [promoPlaying, setPromoPlaying] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const courseRes = await api.get(`/courses/${slug}`);
        const c = courseRes.data.data;
        setCourse(c);

        const reviewsRes = await api.get(`/reviews/course/${c._id}`).catch(() => ({ data: { data: [] } }));
        setReviews(reviewsRes.data.data);

        if (user && c) {
          const enrollRes = await api.get(`/enrollments/${c._id}`).catch(() => ({ data: { data: null } }));
          const enroll = enrollRes.data.data;
          setEnrollment(enroll);

          // Only fetch full lessons if enrolled
          if (enroll) {
            const lessonsRes = await api.get(`/lessons/course/${c._id}`);
            const fetchedLessons = lessonsRes.data.data || [];
            setLessons(fetchedLessons);
            const firstSection = [...new Set(fetchedLessons.map((l: any) => l.section))][0];
            if (firstSection) setOpenSections(new Set([firstSection as string]));
          }
        }
      } catch {
        toast.error('Course not found');
        router.push('/courses');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, user?._id]);

  const handleEnroll = async (method: 'paypal' | 'stripe' = 'paypal') => {
    if (!user) { router.push('/login'); return; }
    if (!course) return;
    setEnrolling(true);
    try {
      if (course.isFree || course.price === 0) {
        await api.post(`/enrollments/${course._id}`);
        toast.success('Enrolled! Redirecting…');
        router.push(`/learn/${course.slug}`);
      } else {
        const endpoint = method === 'stripe'
          ? `/payments/checkout/stripe/course/${course._id}`
          : `/payments/checkout/course/${course._id}`;
        const { data } = await api.post(endpoint);
        if (data.free) { toast.success('Enrolled!'); router.push(`/learn/${course.slug}`); return; }
        const url = data.url || data.approvalUrl; // stripe: url, paypal: approvalUrl
        if (!url) throw new Error('No checkout URL');
        window.location.href = url;
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
      setEnrolling(false);
    }
  };

  const toggleSection = (s: string) => {
    setOpenSections(prev => {
      const n = new Set(prev);
      n.has(s) ? n.delete(s) : n.add(s);
      return n;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="bg-[#1c1d1f] h-72 animate-pulse" />
        <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }
  if (!course) return null;

  const instructor = typeof course.instructor === 'object' ? course.instructor : null;
  // Course owner (its instructor) or an admin already has full access — never show "Buy"
  const isOwner = !!user && (
    (instructor?._id && instructor._id === user._id) || user.role === 'admin'
  );
  const sections = [...new Set(lessons.map(l => l.section))];
  const visibleSections = showAllSections ? sections : sections.slice(0, 5);
  const displayPrice = course.discountPrice && course.discountPrice < course.price ? course.discountPrice : course.price;
  const hasPromo = !!(course.promoVideoUrl && course.promoVideoStatus === 'ready');
  const totalLectures = course.totalLessons || lessons.length;
  const totalDurationSec = course.totalDuration || lessons.reduce((s, l) => s + (l.videoDuration || 0), 0);

  return (
    <div className="min-h-screen bg-white pb-20 lg:pb-0">
      {/* ─── Hero Banner ─── */}
      <div className="bg-[#1c1d1f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:pr-[380px]">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 flex-wrap">
            <Link href="/courses" className="hover:text-white">Courses</Link>
            <span>/</span>
            {typeof course.category === 'object' && course.category && (
              <>
                <span className="text-[#1E73FF]">{(course.category as any).name}</span>
                <span>/</span>
              </>
            )}
            <span className="text-gray-300 truncate max-w-xs">{course.title}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-3 text-white">{course.title}</h1>
          {course.shortDescription && (
            <p className="text-gray-300 text-base mb-4 max-w-2xl">{course.shortDescription}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 text-sm mb-4">
            <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-0.5 rounded capitalize">
              {course.level === 'all' ? 'All Levels' : course.level}
            </span>
            {course.averageRating > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-yellow-400 font-bold">{course.averageRating.toFixed(1)}</span>
                <StarRating rating={course.averageRating} size="sm" />
                <span className="text-gray-400 text-xs">({course.totalReviews.toLocaleString()} ratings)</span>
              </div>
            )}
            <span className="flex items-center gap-1 text-gray-300 text-xs">
              <Users className="w-3.5 h-3.5" />{course.totalStudents.toLocaleString()} students
            </span>
          </div>

          {instructor && (
            <p className="text-sm text-gray-300 mb-4">
              Created by <span className="text-[#1E73FF] font-medium underline-offset-2 hover:underline cursor-pointer">{instructor.name}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
            {totalDurationSec > 0 && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatDuration(totalDurationSec)} total</span>}
            <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{totalLectures} lectures</span>
            <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{course.language}</span>
            {course.hasCertificate && <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" />Certificate</span>}
          </div>
        </div>
      </div>

      {/* ─── Main body ─── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">

          {/* ── Left column ── */}
          <div className="lg:col-span-2 space-y-8">

            {/* ── Promo video (mobile only, non-enrolled) ── */}
            {!enrollment && hasPromo && (
              <section className="lg:hidden">
                <div
                  className="relative aspect-video rounded-xl overflow-hidden bg-black shadow-lg cursor-pointer group"
                  onClick={() => setPromoPlaying(true)}
                >
                  {course.thumbnail && !thumbError && (
                    <Image src={course.thumbnail} alt={course.title} fill sizes="100vw" className="object-cover" onError={() => setThumbError(true)} />
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                      <Play className="w-7 h-7 text-gray-900 fill-gray-900 ml-1" />
                    </div>
                    <span className="mt-3 text-white text-sm font-medium">Watch Free Preview</span>
                  </div>
                </div>
              </section>
            )}

            {/* What you'll learn */}
            {course.whatYouWillLearn?.length > 0 && (
              <section className="border border-gray-200 rounded-xl p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">What you&apos;ll learn</h2>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {course.whatYouWillLearn.map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ── ENROLLED: full course content ── */}
            {enrollment && lessons.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Course content</h2>
                <p className="text-sm text-gray-500 mb-4">
                  {sections.length} section{sections.length !== 1 ? 's' : ''} &bull; {totalLectures} lecture{totalLectures !== 1 ? 's' : ''}{totalDurationSec > 0 ? ` \u2022 ${formatSeconds(totalDurationSec)} total` : ''}
                </p>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  {visibleSections.map(section => {
                    const sl = lessons.filter(l => l.section === section);
                    const isOpen = openSections.has(section);
                    const secDur = sl.reduce((s, l) => s + (l.videoDuration || 0), 0);
                    return (
                      <div key={section} className="border-b border-gray-200 last:border-b-0">
                        <button
                          onClick={() => toggleSection(section)}
                          className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2">
                            {isOpen ? <ChevronUp className="w-4 h-4 text-gray-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-600 shrink-0" />}
                            <span className="font-semibold text-sm text-gray-900">{section}</span>
                          </div>
                          <span className="text-xs text-gray-500 shrink-0 ml-4">
                            {sl.length} lecture{sl.length !== 1 ? 's' : ''}{secDur > 0 ? ` \u2022 ${formatSeconds(secDur)}` : ''}
                          </span>
                        </button>
                        {isOpen && (
                          <div>
                            {sl.map(lesson => (
                              <div key={lesson._id} className="flex items-center gap-3 px-5 py-3 border-t border-gray-100 hover:bg-gray-50 transition-colors">
                                {lesson.type === 'article' ? (
                                  <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                                ) : (
                                  <Play className="w-4 h-4 text-[#1E73FF] shrink-0 fill-[#1E73FF]" />
                                )}
                                <span className="text-sm text-gray-700 flex-1">{lesson.title}</span>
                                {lesson.videoDuration > 0 && (
                                  <span className="text-xs text-gray-400 shrink-0">{formatSeconds(lesson.videoDuration)}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {sections.length > 5 && (
                  <button onClick={() => setShowAllSections(!showAllSections)} className="mt-3 text-sm text-[#1E73FF] font-medium hover:underline">
                    {showAllSections ? '▲ Show less' : `▼ Show all ${sections.length} sections`}
                  </button>
                )}
              </section>
            )}

            {/* ── NOT ENROLLED: course overview + enroll CTA (no lesson content) ── */}
            {!enrollment && !isOwner && (
              <section className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-6 py-5 bg-gray-50 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-1">What&apos;s inside this course</h2>
                  <p className="text-sm text-gray-500">Get full access to all content when you enroll</p>
                </div>
                <div className="p-6">
                  <div className="grid sm:grid-cols-2 gap-4 mb-6">
                    {totalLectures > 0 && (
                      <div className="flex items-center gap-3 p-3 bg-[#1E73FF]/5 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-[#1E73FF]/10 flex items-center justify-center shrink-0">
                          <MonitorPlay className="w-5 h-5 text-[#1E73FF]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{totalLectures} Lectures</p>
                          <p className="text-xs text-gray-500">Video lessons + articles</p>
                        </div>
                      </div>
                    )}
                    {totalDurationSec > 0 && (
                      <div className="flex items-center gap-3 p-3 bg-[#1E73FF]/5 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-[#1E73FF]/10 flex items-center justify-center shrink-0">
                          <Clock className="w-5 h-5 text-[#1E73FF]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{formatSeconds(totalDurationSec)}</p>
                          <p className="text-xs text-gray-500">On-demand video</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                        <Download className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">Resources</p>
                        <p className="text-xs text-gray-500">Downloadable materials</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                        <Shield className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">Lifetime Access</p>
                        <p className="text-xs text-gray-500">Learn at your own pace</p>
                      </div>
                    </div>
                  </div>

                  {/* Enroll CTA */}
                  <div className="p-5 bg-linear-to-r from-[#1E73FF] to-[#1656BF] rounded-xl text-center">
                    <p className="text-white font-bold text-lg mb-1">Ready to start learning?</p>
                    <p className="text-[#1E73FF]/10 text-sm mb-4">
                      {hasPromo ? 'Watch the free preview above, then ' : ''}
                      {course.isFree ? 'Enroll for free to unlock all lessons.' : `Get full access for just ${formatPrice(displayPrice)}.`}
                    </p>
                    <button
                      onClick={() => handleEnroll('paypal')}
                      disabled={enrolling}
                      className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-[#1A65E0] font-bold px-8 py-3 rounded-xl transition-colors shadow-lg disabled:opacity-60"
                    >
                      {enrolling ? (
                        <div className="w-4 h-4 border-2 border-[#1E73FF]/20 border-t-[#1A65E0] rounded-full animate-spin" />
                      ) : (
                        <Zap className="w-4 h-4" />
                      )}
                      {course.isFree ? 'Enroll for Free' : `Enroll Now — ${formatPrice(displayPrice)}`}
                    </button>
                    {!course.isFree && (
                      <p className="text-[#1E73FF]/20 text-xs mt-3 flex items-center justify-center gap-1">
                        <Shield className="w-3 h-3" /> 30-day money-back guarantee
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Requirements */}
            {course.requirements?.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-gray-900 mb-3">Requirements</h2>
                <ul className="space-y-2">
                  {course.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-500 shrink-0 mt-2" />
                      {req}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Description */}
            {course.description && (
              <section>
                <h2 className="text-xl font-bold text-gray-900 mb-3">Description</h2>
                <div className={`relative text-sm text-gray-700 leading-relaxed ${!descExpanded ? 'max-h-36 overflow-hidden' : ''}`}>
                  <p style={{ whiteSpace: 'pre-line' }}>{course.description}</p>
                  {!descExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-white to-transparent pointer-events-none" />
                  )}
                </div>
                <button onClick={() => setDescExpanded(!descExpanded)} className="mt-2 text-sm text-[#1E73FF] font-medium hover:underline flex items-center gap-1">
                  {descExpanded ? <><ChevronUp className="w-4 h-4" /> Show less</> : <><ChevronDown className="w-4 h-4" /> Show more</>}
                </button>
              </section>
            )}

            {/* Instructor */}
            {instructor && (
              <section>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Instructor</h2>
                <div className="flex items-start gap-4">
                  {instructor.avatar ? (
                    <Image src={instructor.avatar} alt={instructor.name} width={80} height={80} className="rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-linear-to-br from-[#1E73FF] to-[#1656BF] flex items-center justify-center text-white text-2xl font-bold shrink-0">
                      {instructor.name?.[0]}
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-[#1E73FF] mb-0.5">{instructor.name}</h3>
                    {instructor.expertise?.length ? (
                      <p className="text-sm text-gray-500 mb-2">{instructor.expertise.join(' · ')}</p>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                      {instructor.totalStudents != null && (
                        <span className="flex items-center gap-1.5"><Users className="w-4 h-4" />{instructor.totalStudents.toLocaleString()} students</span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />{course.averageRating.toFixed(1)} instructor rating
                      </span>
                    </div>
                    {instructor.bio && <p className="text-sm text-gray-700 leading-relaxed">{instructor.bio}</p>}
                  </div>
                </div>
              </section>
            )}

            {/* Reviews — list, average, write/delete (enrolled only) */}
            <CourseReviews courseId={course._id} enrolled={!!enrollment} />
          </div>

          {/* ── Right: Sticky sidebar card ── */}
          <div className="hidden lg:block lg:col-span-1">
            <div ref={stickyRef} className="sticky top-4 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">

              {/* Video / Thumbnail */}
              <div
                className={`relative aspect-video bg-linear-to-br from-[#1E73FF] to-[#1A65E0] ${hasPromo && !promoPlaying ? 'group cursor-pointer' : ''}`}
                onClick={() => { if (hasPromo && !promoPlaying) setPromoPlaying(true); }}
              >
                {course.thumbnail && !promoPlaying && !thumbError && (
                  <Image src={course.thumbnail} alt={course.title} fill sizes="360px" className="object-cover" onError={() => setThumbError(true)} />
                )}
                {promoPlaying && hasPromo ? (
                  <video
                    src={course.promoVideoUrl}
                    autoPlay
                    controls
                    playsInline
                    className="absolute inset-0 w-full h-full object-contain bg-black"
                  />
                ) : hasPromo ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 group-hover:bg-black/50 transition-colors">
                    <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                      <Play className="w-6 h-6 text-gray-900 fill-gray-900 ml-1" />
                    </div>
                    <span className="mt-3 text-white text-xs font-medium bg-black/60 rounded px-2 py-1">Watch free preview</span>
                  </div>
                ) : null}
              </div>

              <div className="p-5">
                {isOwner ? (
                  /* ── Owner / admin state ── */
                  <div className="mb-4">
                    <div className="flex items-center gap-2 text-[#1E73FF] font-semibold mb-3">
                      <BadgeCheck className="w-5 h-5" /> {user?.role === 'admin' ? 'Admin access' : 'Your course'}
                    </div>
                    <p className="text-xs text-gray-500 mb-4">You have full access to this course.</p>
                    <Link href={`/learn/${course.slug}`}>
                      <Button className="w-full mb-2 bg-[#1E73FF] hover:bg-[#1A65E0]" size="lg">
                        <Play className="w-4 h-4 mr-2 fill-white" /> Preview course
                      </Button>
                    </Link>
                    {user?.role !== 'admin' && (
                      <Link href={`/instructor/courses/${course._id}/edit`}>
                        <Button variant="outline" className="w-full" size="lg">Manage course</Button>
                      </Link>
                    )}
                  </div>
                ) : enrollment ? (
                  /* ── Enrolled state ── */
                  <div className="mb-4">
                    <div className="flex items-center gap-2 text-green-600 font-semibold mb-3">
                      <BadgeCheck className="w-5 h-5" /> You&apos;re enrolled
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-1.5">
                      <div className="bg-[#1E73FF] h-2 rounded-full transition-all" style={{ width: `${enrollment.progress?.percentage || 0}%` }} />
                    </div>
                    <p className="text-xs text-gray-500 mb-4">{enrollment.progress?.percentage || 0}% complete</p>
                    <Link href={`/learn/${course.slug}`}>
                      <Button className="w-full bg-[#1E73FF] hover:bg-[#1A65E0]" size="lg">
                        <Play className="w-4 h-4 mr-2 fill-white" />
                        {enrollment.progress?.percentage ? 'Continue Watching' : 'Start Watching'}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  /* ── Not enrolled state ── */
                  <div className="mb-4">
                    {course.isFree ? (
                      <div className="text-3xl font-bold text-green-600 mb-3">Free</div>
                    ) : (
                      <div className="mb-3">
                        <span className="text-3xl font-bold text-gray-900">{formatPrice(displayPrice)}</span>
                        {course.discountPrice && course.discountPrice < course.price && (
                          <>
                            <span className="text-lg text-gray-400 line-through ml-2">{formatPrice(course.price)}</span>
                            <span className="ml-2 text-sm font-bold text-red-600">
                              {Math.round((1 - course.discountPrice / course.price) * 100)}% off
                            </span>
                          </>
                        )}
                      </div>
                    )}
                    {course.isFree ? (
                      <Button className="w-full mb-2 bg-[#1E73FF] hover:bg-[#1A65E0]" size="lg" loading={enrolling} onClick={() => handleEnroll('paypal')}>
                        Enroll for Free
                      </Button>
                    ) : (
                      <>
                        <Button className="w-full mb-2 bg-[#1E73FF] hover:bg-[#1A65E0]" size="lg" loading={enrolling} onClick={() => handleEnroll('paypal')}>
                          Buy with PayPal
                        </Button>
                        <button
                          onClick={() => handleEnroll('stripe')}
                          disabled={enrolling}
                          className="w-full mb-2 flex items-center justify-center gap-2 border border-gray-300 hover:border-[#1E73FF] hover:bg-gray-50 text-gray-800 font-semibold py-3 rounded-xl transition-colors disabled:opacity-60"
                        >
                          <CreditCard className="w-4 h-4" /> Pay with Card
                        </button>
                      </>
                    )}
                    {!course.isFree && (
                      <p className="text-xs text-gray-400 text-center">Secured by PayPal & Stripe · 30-day money-back guarantee</p>
                    )}
                  </div>
                )}

                {/* Course includes */}
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-semibold text-gray-900 mb-3">This course includes:</p>
                  <div className="space-y-2.5 text-sm text-gray-600">
                    {totalDurationSec > 0 && <div className="flex items-center gap-2.5"><Tv className="w-4 h-4 text-gray-400" />{formatDuration(totalDurationSec)} on-demand video</div>}
                    <div className="flex items-center gap-2.5"><BookOpen className="w-4 h-4 text-gray-400" />{totalLectures} lectures</div>
                    <div className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-gray-400" />{course.language}</div>
                    {course.hasCertificate && <div className="flex items-center gap-2.5"><Award className="w-4 h-4 text-gray-400" />Certificate of completion</div>}
                    <div className="flex items-center gap-2.5"><Download className="w-4 h-4 text-gray-400" />Downloadable resources</div>
                    <div className="flex items-center gap-2.5"><Shield className="w-4 h-4 text-gray-400" />Full lifetime access</div>
                  </div>
                </div>

                {/* Social proof (non-enrolled) */}
                {!enrollment && course.totalStudents > 0 && (
                  <div className="border-t border-gray-100 mt-4 pt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span><strong>{course.totalStudents.toLocaleString()}</strong> students enrolled</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile bottom bar ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between z-40 shadow-lg">
        {isOwner ? (
          <Link href={`/learn/${course.slug}`} className="flex-1">
            <Button className="w-full bg-[#1E73FF] hover:bg-[#1A65E0]" size="lg">
              <Play className="w-4 h-4 mr-2 fill-white" /> Preview course
            </Button>
          </Link>
        ) : enrollment ? (
          <Link href={`/learn/${course.slug}`} className="flex-1">
            <Button className="w-full bg-[#1E73FF] hover:bg-[#1A65E0]" size="lg">
              <Play className="w-4 h-4 mr-2 fill-white" />
              {enrollment.progress?.percentage ? 'Continue Watching' : 'Start Watching'}
            </Button>
          </Link>
        ) : (
          <>
            <div>
              <div className="text-xl font-bold text-gray-900">{course.isFree ? 'Free' : formatPrice(displayPrice)}</div>
              {course.discountPrice && course.discountPrice < course.price && (
                <div className="text-xs text-gray-400 line-through">{formatPrice(course.price)}</div>
              )}
            </div>
            <Button size="lg" loading={enrolling} onClick={() => handleEnroll('paypal')} className="ml-3 bg-[#1E73FF] hover:bg-[#1A65E0]">
              {course.isFree ? 'Enroll Free' : 'Enroll Now'}
            </Button>
          </>
        )}
      </div>

      {/* ── Promo video modal (mobile) ── */}
      {promoPlaying && hasPromo && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 lg:hidden">
          <div className="w-full max-w-lg">
            <button onClick={() => setPromoPlaying(false)} className="ml-auto flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white mb-2 hover:bg-white/20">
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-video rounded-xl overflow-hidden bg-black">
              <video
                src={course.promoVideoUrl}
                autoPlay
                controls
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
