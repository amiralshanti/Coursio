'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import {
  ChevronLeft, Plus, Trash2, Upload, Video, FileText,
  Eye, EyeOff, GripVertical, Check, Film, Globe, EyeIcon,
  AlertCircle, Clock, CheckCircle2, Loader2
} from 'lucide-react';
import Link from 'next/link';

// ── Video status helpers ──
type VideoStatus = 'empty' | 'uploading' | 'processing' | 'ready';

const STATUS_META: Record<VideoStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  empty:      { label: 'No video',   color: 'text-gray-500',   bg: 'bg-gray-100',   icon: <Video className="w-3 h-3" /> },
  uploading:  { label: 'Uploading',  color: 'text-[#1E73FF]',   bg: 'bg-[#1E73FF]/5',    icon: <Loader2 className="w-3 h-3 animate-spin" /> },
  processing: { label: 'Processing', color: 'text-yellow-600', bg: 'bg-yellow-50',  icon: <Clock className="w-3 h-3" /> },
  ready:      { label: 'Ready',      color: 'text-green-700',  bg: 'bg-green-100',  icon: <Check className="w-3 h-3" /> },
};

function VideoStatusBadge({ status }: { status: VideoStatus }) {
  const m = STATUS_META[status] || STATUS_META.empty;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${m.bg} ${m.color}`}>
      {m.icon} {m.label}
    </span>
  );
}

function formatSeconds(s: number) {
  if (!s) return '';
  const m = Math.floor(s / 60);
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m}m`;
}

export default function LessonsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [uploadingVideoId, setUploadingVideoId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingPromo, setUploadingPromo] = useState(false);
  const [promoProgress, setPromoProgress] = useState(0);

  const [newLesson, setNewLesson] = useState({
    title: '', section: 'Introduction', type: 'video', videoUrl: '', isFreePreview: false, content: ''
  });

  const promoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [id, user?._id]);

  const fetchData = async () => {
    try {
      const res = await api.get(`/instructor/courses/${id}`);
      setCourse(res.data.data.course);
      setLessons(res.data.data.lessons || []);
    } catch {
      toast.error('Course not found');
      router.push('/instructor');
    } finally {
      setLoading(false);
    }
  };

  // ── Derived: can course be published? ──
  const hasPublishableLesson = lessons.length > 0;

  const handleAddLesson = async () => {
    if (!newLesson.title.trim()) { toast.error('Lesson title required'); return; }
    try {
      const res = await api.post(`/instructor/courses/${id}/lessons`, newLesson);
      setLessons(prev => [...prev, res.data.data]);
      setNewLesson({ title: '', section: 'Introduction', type: 'video', videoUrl: '', isFreePreview: false, content: '' });
      setShowForm(false);
      toast.success('Lesson added!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add lesson');
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/instructor/lessons/${lessonId}`);
      setLessons(prev => prev.filter(l => l._id !== lessonId));
      toast.success('Lesson deleted');
    } catch {
      toast.error('Failed to delete lesson');
    }
  };

  const handleToggle = async (lesson: any, field: 'isFreePreview' | 'isPublished') => {
    try {
      const res = await api.put(`/instructor/lessons/${lesson._id}`, { [field]: !lesson[field] });
      setLessons(prev => prev.map(l => l._id === lesson._id ? res.data.data : l));
    } catch {
      toast.error('Failed to update lesson');
    }
  };

  const handleVideoUpload = async (lessonId: string, file: File) => {
    setUploadingVideoId(lessonId);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('video', file);
    try {
      const res = await api.post(`/instructor/lessons/${lessonId}/video`, formData, {
        onUploadProgress: e => { if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100)); }
      });
      setLessons(prev => prev.map(l =>
        l._id === lessonId
          ? { ...l, videoUrl: res.data.data.url, videoDuration: res.data.data.duration, videoStatus: 'ready' }
          : l
      ));
      toast.success('Video uploaded and ready!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploadingVideoId(null);
      setUploadProgress(0);
    }
  };

  const handlePromoUpload = async (file: File) => {
    setUploadingPromo(true);
    setPromoProgress(0);
    const formData = new FormData();
    formData.append('video', file);
    try {
      await api.post(`/instructor/courses/${id}/promo-video`, formData, {
        onUploadProgress: e => { if (e.total) setPromoProgress(Math.round((e.loaded / e.total) * 100)); }
      });
      await fetchData(); // refresh to get updated promoVideoStatus
      toast.success('Promo video uploaded!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Promo upload failed');
    } finally {
      setUploadingPromo(false);
      setPromoProgress(0);
    }
  };

  const handlePublishToggle = async () => {
    if (!course.isPublished && !hasPublishableLesson) {
      toast.error('Add at least one lesson before publishing the course.');
      return;
    }
    setPublishing(true);
    try {
      const endpoint = course.isPublished ? 'unpublish' : 'publish';
      const res = await api.put(`/instructor/courses/${id}/${endpoint}`);
      setCourse(res.data.data);
      toast.success(course.isPublished ? 'Course unpublished' : 'Course published!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setPublishing(false);
    }
  };

  const sections = [...new Set(lessons.map(l => l.section))];

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-[#1E73FF] border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ─── Header ─── */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link href={`/instructor/courses/${id}/edit`} className="text-gray-400 hover:text-gray-700 p-1">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Manage Lessons</h1>
              <p className="text-sm text-gray-500 truncate max-w-xs">{course?.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${course?.isPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {course?.isPublished ? '● Published' : '○ Draft'}
            </span>

            <div className="relative group">
              <Button
                size="sm"
                variant={course?.isPublished ? 'outline' : 'primary'}
                onClick={handlePublishToggle}
                loading={publishing}
                disabled={!course?.isPublished && !hasPublishableLesson}
              >
                {course?.isPublished ? 'Unpublish' : 'Publish Course'}
              </Button>
              {!course?.isPublished && !hasPublishableLesson && (
                <div className="absolute bottom-full right-0 mb-2 w-64 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <AlertCircle className="w-3 h-3 inline mr-1" />
                  Add at least one lesson first.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─── Stats ─── */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Lessons', val: lessons.length },
            { label: 'Published', val: lessons.filter(l => l.isPublished).length },
            { label: 'Ready Videos', val: lessons.filter(l => l.videoStatus === 'ready').length },
            { label: 'Free Previews', val: lessons.filter(l => l.isFreePreview).length },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 text-center shadow-sm">
              <div className="text-2xl font-bold text-gray-900">{s.val}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ─── Promo Video ─── */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Film className="w-4 h-4 text-[#1E73FF]" /> Course Promo Video
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Shown on the public course page to attract students</p>
            </div>
            {course?.promoVideoStatus === 'ready' && (
              <span className="text-xs bg-green-100 text-green-700 font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Ready
              </span>
            )}
          </div>

          {uploadingPromo ? (
            <div className="flex items-center gap-3 p-3 bg-[#1E73FF]/5 rounded-lg">
              <div className="flex-1 bg-[#1E73FF]/20 rounded-full h-2">
                <div className="bg-[#1E73FF] h-2 rounded-full transition-all" style={{ width: `${promoProgress}%` }} />
              </div>
              <span className="text-sm font-medium text-[#1A65E0]">{promoProgress}%</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {course?.promoVideoUrl && course?.promoVideoStatus === 'ready' && (
                <a href={course.promoVideoUrl} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-[#1E73FF] hover:underline flex items-center gap-1">
                  <EyeIcon className="w-3 h-3" /> Preview
                </a>
              )}
              <input
                type="file"
                accept="video/*"
                className="hidden"
                ref={promoInputRef}
                onChange={e => { const f = e.target.files?.[0]; if (f) handlePromoUpload(f); }}
              />
              <label
                onClick={() => promoInputRef.current?.click()}
                className="flex items-center gap-1.5 text-sm px-4 py-2 border border-dashed border-[#1E73FF]/30 text-[#1E73FF] rounded-lg cursor-pointer hover:bg-[#1E73FF]/5 transition-colors"
              >
                <Upload className="w-4 h-4" />
                {course?.promoVideoUrl ? 'Replace promo video' : 'Upload promo video'}
              </label>
            </div>
          )}
        </div>

        {/* ─── Add Lesson Form ─── */}
        {showForm && (
          <div className="bg-[#1E73FF]/5 border border-[#1E73FF]/20 rounded-xl p-5 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">New Lesson</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <input
                placeholder="Lesson title *"
                value={newLesson.title}
                onChange={e => setNewLesson(p => ({ ...p, title: e.target.value }))}
                className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
              />
              <input
                placeholder="Section (e.g. Introduction)"
                value={newLesson.section}
                onChange={e => setNewLesson(p => ({ ...p, section: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
              />
              <select
                value={newLesson.type}
                onChange={e => setNewLesson(p => ({ ...p, type: e.target.value }))}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
              >
                <option value="video">Video</option>
                <option value="article">Article</option>
              </select>
              {newLesson.type === 'article' && (
                <textarea
                  placeholder="Article content"
                  value={newLesson.content}
                  onChange={e => setNewLesson(p => ({ ...p, content: e.target.value }))}
                  rows={3}
                  className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
                />
              )}
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                <input type="checkbox" checked={newLesson.isFreePreview}
                  onChange={e => setNewLesson(p => ({ ...p, isFreePreview: e.target.checked }))}
                  className="rounded" />
                Free preview
              </label>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button size="sm" onClick={handleAddLesson}>Add Lesson</Button>
              </div>
            </div>
          </div>
        )}

        {/* ─── Lessons List ─── */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">{lessons.length} Lesson{lessons.length !== 1 ? 's' : ''}</h2>
            <Button size="sm" onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Lesson
            </Button>
          </div>

          {lessons.length === 0 ? (
            <div className="p-12 text-center">
              <Video className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 mb-4 text-sm">No lessons yet. Add your first lesson to get started.</p>
              <Button size="sm" onClick={() => setShowForm(true)}>Add First Lesson</Button>
            </div>
          ) : (
            <div>
              {sections.map(section => (
                <div key={section}>
                  {/* Section divider */}
                  <div className="px-6 py-2 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{section}</span>
                    <span className="text-xs text-gray-400">({lessons.filter(l => l.section === section).length})</span>
                  </div>

                  {lessons.filter(l => l.section === section).map((lesson, i) => (
                    <div key={lesson._id} className="px-6 py-4 border-b border-gray-50 hover:bg-gray-50/50 transition-colors last:border-b-0">
                      <div className="flex items-start gap-3">
                        {/* Drag handle + number */}
                        <div className="flex items-center gap-1.5 shrink-0 mt-1">
                          <GripVertical className="w-4 h-4 text-gray-300" />
                          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-medium">
                            {lessons.findIndex(l => l._id === lesson._id) + 1}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          {/* Title row */}
                          <div className="flex items-center gap-2 mb-1.5">
                            {lesson.type === 'article'
                              ? <FileText className="w-4 h-4 text-[#1E73FF] shrink-0" />
                              : <Video className="w-4 h-4 text-[#1E73FF] shrink-0" />
                            }
                            <span className="font-medium text-gray-900 text-sm">{lesson.title}</span>
                            {lesson.isFreePreview && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Free Preview</span>
                            )}
                          </div>

                          {/* Status badges */}
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Publish status */}
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${lesson.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                              {lesson.isPublished ? '● Published' : '○ Draft'}
                            </span>

                            {/* Video status */}
                            {lesson.type === 'video' && (
                              <VideoStatusBadge status={lesson.videoStatus || 'empty'} />
                            )}

                            {/* Duration */}
                            {lesson.videoDuration > 0 && (
                              <span className="text-xs text-gray-400">{formatSeconds(lesson.videoDuration)}</span>
                            )}
                          </div>

                          {/* Video upload */}
                          {lesson.type === 'video' && (
                            <div className="mt-2">
                              {uploadingVideoId === lesson._id ? (
                                <div className="flex items-center gap-3 max-w-xs">
                                  <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                                    <div className="bg-[#1E73FF] h-1.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                                  </div>
                                  <span className="text-xs text-gray-600 shrink-0">{uploadProgress}%</span>
                                </div>
                              ) : (
                                <>
                                  <input
                                    type="file"
                                    accept="video/*"
                                    className="hidden"
                                    id={`vid-${lesson._id}`}
                                    onChange={e => { const f = e.target.files?.[0]; if (f) handleVideoUpload(lesson._id, f); }}
                                  />
                                  <label
                                    htmlFor={`vid-${lesson._id}`}
                                    className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 border border-dashed rounded-lg cursor-pointer transition-colors mt-1
                                      ${lesson.videoStatus === 'ready'
                                        ? 'border-green-300 text-green-700 hover:bg-green-50'
                                        : 'border-[#1E73FF]/30 text-[#1E73FF] hover:bg-[#1E73FF]/5'
                                      }`}
                                  >
                                    <Upload className="w-3 h-3" />
                                    {lesson.videoStatus === 'ready' ? 'Replace video' : 'Upload video'}
                                  </label>
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          {/* Publish toggle */}
                          <button
                            onClick={() => handleToggle(lesson, 'isPublished')}
                            className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${lesson.isPublished ? 'text-emerald-600' : 'text-gray-400'}`}
                            title={lesson.isPublished ? 'Unpublish lesson' : 'Publish lesson'}
                          >
                            <Globe className="w-4 h-4" />
                          </button>

                          {/* Free preview toggle */}
                          <button
                            onClick={() => handleToggle(lesson, 'isFreePreview')}
                            className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${lesson.isFreePreview ? 'text-green-600' : 'text-gray-400'}`}
                            title={lesson.isFreePreview ? 'Remove free preview' : 'Set as free preview'}
                          >
                            {lesson.isFreePreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteLesson(lesson._id)}
                            className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Publish guard notice */}
        {!course?.isPublished && !hasPublishableLesson && lessons.length > 0 && (
          <div className="mt-4 flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-semibold mb-0.5">Course cannot be published yet</p>
              <p className="text-yellow-700">Add at least one lesson to unlock course publishing. Publishing the course will automatically publish all lessons.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
