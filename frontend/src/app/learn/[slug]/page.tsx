'use client';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Course, Lesson, Enrollment } from '@/types';
import { CheckCircle, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Menu, X, Play, FileText, Download, BookOpen, Award, HelpCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import Link from 'next/link';
import DOMPurify from 'dompurify';
import VideoPlayer from '@/components/VideoPlayer';
import QuizPlayer from '@/components/learn/QuizPlayer';

function formatSeconds(s: number) {
  if (!s) return '';
  const m = Math.floor(s / 60);
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m}m`;
}

export default function LearnPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [markingComplete, setMarkingComplete] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const autoCompletedRef = useRef<Set<string>>(new Set()); // track auto-completed lessons this session

  useEffect(() => {
    if (authLoading) return; // wait for auth to finish
    if (!user) { router.push('/login'); return; }
    const fetchData = async () => {
      try {
        const courseRes = await api.get(`/courses/${slug}`);
        const c = courseRes.data.data;
        setCourse(c);

        const lessonsRes = await api.get(`/lessons/course/${c._id}`);
        const ls: Lesson[] = lessonsRes.data.data;

        // Enrollment is optional for the course owner / admin (preview access)
        const enrollRes = await api.get(`/enrollments/${c._id}`).catch(() => null);
        const enr = enrollRes?.data?.data ?? null;

        const instructorId = typeof c.instructor === 'object' ? c.instructor?._id : c.instructor;
        const isOwnerOrAdmin = !!user && (instructorId === user._id || user.role === 'admin');

        if (!enr && !isOwnerOrAdmin) {
          toast.error('You need to enroll to access this course');
          router.push(`/courses/${slug}`);
          return;
        }

        setLessons(ls);
        setEnrollment(enr);
        setOpenSections(new Set([...new Set(ls.map(l => l.section))]));

        // Quizzes (rendered under their lesson in the curriculum)
        api.get(`/quizzes/course/${c._id}`).then(qr => setQuizzes(qr.data.data || [])).catch(() => {});

        const lastLessonId = enr?.progress?.lastLesson;
        const startLesson = lastLessonId ? ls.find(l => l._id === lastLessonId) ?? ls[0] : ls[0];
        setCurrentLesson(startLesson || null);
      } catch {
        toast.error('Access denied or course not found');
        router.push('/dashboard/courses');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, authLoading, user?._id]);

  const isCompleted = useCallback((lessonId: string) =>
    enrollment?.progress?.completedLessons?.includes(lessonId) ?? false,
    [enrollment]);

  const handleMarkComplete = useCallback(async (lessonId?: string, silent = false) => {
    const targetId = lessonId ?? currentLesson?._id;
    if (!targetId || !course) return;
    if (isCompleted(targetId)) return; // already done
    if (autoCompletedRef.current.has(targetId)) return; // already auto-completed this session
    autoCompletedRef.current.add(targetId);

    if (!silent) setMarkingComplete(true);
    try {
      const { data } = await api.put(`/enrollments/${course._id}/progress`, { lessonId: targetId });
      setEnrollment(data.data);
      if (!silent) {
        toast.success('Lesson marked complete!');
        const idx = lessons.findIndex(l => l._id === targetId);
        if (idx < lessons.length - 1) setCurrentLesson(lessons[idx + 1]);
      }
    } catch (err: any) {
      autoCompletedRef.current.delete(targetId); // allow retry
      if (!silent) toast.error(err.response?.data?.error || 'Failed');
    } finally {
      if (!silent) setMarkingComplete(false);
    }
  }, [currentLesson, course, lessons, isCompleted]);

  // Finish the whole course → issues the certificate (if the course offers one)
  const handleFinishCourse = useCallback(async () => {
    if (!course) return;
    setFinishing(true);
    try {
      const { data } = await api.put(`/enrollments/${course._id}/complete`);
      setEnrollment(data.data);
      toast.success(
        course.hasCertificate
          ? '🎉 Course completed! Your certificate is ready.'
          : '🎉 Course completed!'
      );
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to complete course');
    } finally {
      setFinishing(false);
    }
  }, [course]);

  // Auto-complete when video reaches 90% watched
  const handleVideoProgress = useCallback((played: number) => {
    if (!currentLesson || currentLesson.type !== 'video') return;
    if (played >= 0.9 && !isCompleted(currentLesson._id)) {
      handleMarkComplete(currentLesson._id, true); // silent auto-complete
    }
  }, [currentLesson, isCompleted, handleMarkComplete]);

  const navigate = (dir: 1 | -1) => {
    const idx = lessons.findIndex(l => l._id === currentLesson?._id);
    const next = lessons[idx + dir];
    if (next) setCurrentLesson(next);
  };

  // When lesson changes, allow auto-complete to fire again for the new lesson
  const handleLessonChange = (lesson: Lesson) => {
    setCurrentLesson(lesson);
  };

  const toggleSection = (s: string) => {
    setOpenSections(prev => { const n = new Set(prev); n.has(s) ? n.delete(s) : n.add(s); return n; });
  };

  const sections = [...new Set(lessons.map(l => l.section))];
  const currentIdx = lessons.findIndex(l => l._id === currentLesson?._id);
  const progress = enrollment?.progress?.percentage ?? 0;
  const allLessonsDone = lessons.length > 0 && lessons.every(l => isCompleted(l._id));

  // Course owner / admin can preview quizzes freely (for review)
  const isReviewer = !!user && course != null && (
    user.role === 'admin' ||
    (typeof course.instructor === 'object' ? (course.instructor as any)?._id : course.instructor) === user._id
  );

  // Students answer a quiz once. If already done, show the result instead of reopening.
  const handleQuizClick = (q: any) => {
    if (q.attempted && !isReviewer) {
      toast.success(`Already completed — ${q.percentage}% (${q.passed ? 'Passed' : 'Not passed'})`);
      return;
    }
    setActiveQuiz(q._id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#1c1d1f]">
        <div className="animate-spin w-8 h-8 border-4 border-[#1E73FF] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#1c1d1f] overflow-hidden" style={{ marginTop: '-60px' }}>

      {/* ─── Main: video + info ─── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1c1d1f] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/dashboard/courses" className="text-gray-400 hover:text-white transition-colors shrink-0">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="min-w-0">
              <p className="text-white font-semibold text-sm leading-tight truncate max-w-xs md:max-w-md">{course?.title}</p>
              {currentLesson && <p className="text-gray-400 text-xs truncate max-w-xs">{currentLesson.title}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-28 bg-white/10 rounded-full h-1.5">
                <div className="bg-[#1E73FF] h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-xs text-gray-400 font-medium whitespace-nowrap">{progress}% complete</span>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded transition-colors"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span className="hidden sm:inline">Course content</span>
            </button>
          </div>
        </div>

        {/* Course completion banner */}
        {enrollment?.isCompleted ? (
          <div className="flex items-center justify-between gap-3 px-5 py-3 bg-green-600 text-white shrink-0">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Award className="w-5 h-5" />
              Course completed{course?.hasCertificate ? ' — your certificate is ready!' : '!'}
            </div>
            {course?.hasCertificate && (
              <Link
                href="/dashboard/certificates"
                className="flex items-center gap-1.5 text-xs font-semibold bg-white text-green-700 hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors shrink-0"
              >
                <Award className="w-3.5 h-3.5" /> View certificate
              </Link>
            )}
          </div>
        ) : allLessonsDone ? (
          <div className="flex items-center justify-between gap-3 px-5 py-3 bg-linear-to-r from-[#1E73FF] to-[#1656BF] text-white shrink-0">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle className="w-5 h-5" />
              You've finished every lesson!{course?.hasCertificate ? ' Claim your certificate.' : ''}
            </div>
            <Button
              size="sm"
              onClick={handleFinishCourse}
              loading={finishing}
              className="!bg-white !text-[#1E73FF] hover:!bg-blue-50 text-xs font-semibold shrink-0"
            >
              <Award className="w-3.5 h-3.5 mr-1" />
              {course?.hasCertificate ? 'Complete & get certificate' : 'Complete course'}
            </Button>
          </div>
        ) : null}

        {/* Video */}
        <div className="flex-1 bg-black flex items-center justify-center overflow-hidden">
          {currentLesson?.videoUrl ? (
            <VideoPlayer
              src={currentLesson.videoUrl}
              onProgress={handleVideoProgress}
              progressInterval={5000}
              watermark={user?.email}
            />
          ) : currentLesson?.content ? (
            <div className="max-w-3xl w-full h-full overflow-y-auto bg-white">
              <div className="p-8 md:p-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{currentLesson.title}</h2>
                <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentLesson.content || '') }} />
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500">
              <Play className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-sm">No content available for this lesson</p>
            </div>
          )}
        </div>

        {/* Lesson info + controls bar */}
        {currentLesson && (
          <div className="bg-[#2d2f31] border-t border-white/10 px-5 py-4 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-sm leading-tight truncate">{currentLesson.title}</h3>
                {currentLesson.videoDuration > 0 && (
                  <p className="text-gray-400 text-xs mt-0.5">{formatSeconds(currentLesson.videoDuration)}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => navigate(-1)}
                  disabled={currentIdx <= 0}
                  className="flex items-center gap-1 text-xs text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>

                <Button
                  size="sm"
                  onClick={() => handleMarkComplete()}
                  loading={markingComplete}
                  disabled={isCompleted(currentLesson._id)}
                  className={`text-xs ${isCompleted(currentLesson._id) ? '!bg-green-600 hover:!bg-green-600 cursor-default' : ''}`}
                >
                  {isCompleted(currentLesson._id)
                    ? <><CheckCircle className="w-3.5 h-3.5 mr-1" />Completed</>
                    : 'Mark complete'}
                </Button>

                <button
                  onClick={() => navigate(1)}
                  disabled={currentIdx >= lessons.length - 1}
                  className="flex items-center gap-1 text-xs text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded transition-colors"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {currentLesson.resources && currentLesson.resources.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Resources</p>
                <div className="flex flex-wrap gap-2">
                  {currentLesson.resources.map((r, i) => (
                    <a key={i} href={r.fileUrl} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-[#1E73FF] hover:text-[#1656BF] bg-[#1E73FF]/10 hover:bg-[#1E73FF]/20 rounded px-2.5 py-1.5 transition-colors">
                      <Download className="w-3 h-3" /> {r.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Sidebar ─── */}
      {sidebarOpen && (
        <div className="w-80 bg-[#1c1d1f] border-l border-white/10 flex flex-col overflow-hidden shrink-0">
          {/* Header */}
          <div className="px-5 py-4 border-b border-white/10 shrink-0 bg-[#2d2f31]">
            <h2 className="text-white font-semibold text-sm mb-2">Course content</h2>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex-1 bg-white/10 rounded-full h-1.5">
                <div className="bg-green-500 h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-xs text-gray-400 shrink-0">{progress}%</span>
            </div>
            <p className="text-xs text-gray-500">
              {enrollment?.progress?.completedLessons?.length ?? 0}/{lessons.length} lectures completed
            </p>
          </div>

          {/* Sections + lessons */}
          <div className="flex-1 overflow-y-auto">
            {sections.map(section => {
              const sl = lessons.filter(l => l.section === section);
              const isOpen = openSections.has(section);
              const doneCount = sl.filter(l => isCompleted(l._id)).length;
              return (
                <div key={section} className="border-b border-white/5">
                  <button
                    onClick={() => toggleSection(section)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-[#2d2f31] hover:bg-[#3a3b3d] transition-colors text-left"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {isOpen
                        ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" />
                        : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
                      <span className="text-sm font-semibold text-white truncate">{section}</span>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0 ml-2">{doneCount}/{sl.length}</span>
                  </button>

                  {isOpen && sl.map(lesson => {
                    const active = currentLesson?._id === lesson._id;
                    const done = isCompleted(lesson._id);
                    const globalIdx = lessons.findIndex(l => l._id === lesson._id) + 1;

                    return (
                      <div key={lesson._id}>
                      <button
                        onClick={() => handleLessonChange(lesson)}
                        className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors border-b border-white/5 last:border-b-0
                          ${active ? 'bg-[#1E73FF]/20 border-l-2 border-l-[#1E73FF]' : 'hover:bg-white/5 border-l-2 border-l-transparent'}`}
                      >
                        <div className="shrink-0 mt-0.5 w-4">
                          {done ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : lesson.type === 'article' ? (
                            <FileText className={`w-4 h-4 ${active ? 'text-[#1E73FF]' : 'text-gray-500'}`} />
                          ) : (
                            <Play className={`w-3.5 h-3.5 ${active ? 'text-[#1E73FF] fill-[#1E73FF]' : 'text-gray-500'}`} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className={`text-xs leading-snug ${active ? 'text-white font-medium' : done ? 'text-gray-500' : 'text-gray-300'}`}>
                            {lesson.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            {lesson.isFreePreview && (
                              <span className="text-xs text-[#1E73FF] font-medium">Preview</span>
                            )}
                            {lesson.videoDuration > 0 && (
                              <span className="text-xs text-gray-600">{formatSeconds(lesson.videoDuration)}</span>
                            )}
                          </div>
                        </div>

                        <span className="text-xs text-gray-600 shrink-0 mt-0.5">{globalIdx}</span>
                      </button>
                      {quizzes.filter((q: any) => q.lesson === lesson._id).map((q: any) => (
                        <button key={q._id} onClick={() => handleQuizClick(q)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 pl-11 text-left hover:bg-white/5 border-b border-white/5 transition-colors">
                          {q.attempted
                            ? <CheckCircle className="w-3.5 h-3.5 text-green-400 shrink-0" />
                            : <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          <span className={`flex-1 text-xs truncate ${q.attempted ? 'text-gray-500' : 'text-gray-300'}`}>Quiz: {q.title}</span>
                          <span className="text-[10px] text-gray-600 shrink-0">{q.attempted ? `${q.percentage}%` : `${q.questions?.length || 0} Q`}</span>
                        </button>
                      ))}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Standalone / end-of-course quizzes */}
            {quizzes.filter((q: any) => !q.lesson).length > 0 && (
              <div className="border-b border-white/5">
                <div className="px-4 py-3 bg-[#2d2f31] text-sm font-semibold text-white">Quizzes</div>
                {quizzes.filter((q: any) => !q.lesson).map((q: any) => (
                  <button key={q._id} onClick={() => handleQuizClick(q)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/5 border-b border-white/5 transition-colors">
                    {q.attempted
                      ? <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                      : <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />}
                    <span className={`flex-1 text-xs truncate ${q.attempted ? 'text-gray-500' : 'text-gray-300'}`}>{q.title}</span>
                    <span className="text-[10px] text-gray-600 shrink-0">{q.attempted ? `${q.percentage}%` : `${q.questions?.length || 0} Q`}</span>
                  </button>
                ))}
              </div>
            )}

            {lessons.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No lessons available</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeQuiz && (
        <QuizPlayer
          quizId={activeQuiz}
          onClose={() => setActiveQuiz(null)}
          onComplete={(r) => setQuizzes(prev => prev.map(q =>
            q._id === activeQuiz ? { ...q, attempted: true, percentage: r.percentage, passed: r.passed } : q
          ))}
        />
      )}
    </div>
  );
}
