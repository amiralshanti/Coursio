'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import Link from 'next/link';
import QuizManager from '@/components/instructor/QuizManager';

interface Lesson {
  _id: string;
  title: string;
  section: string;
  order: number;
  type: string;
  isFreePreview: boolean;
  isPublished: boolean;
  videoUrl?: string;
  videoDuration?: number;
  content?: string;
}

export default function EditCoursePage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.id as string;

  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>('');
  const [uploading, setUploading] = useState<string | null>(null);
  const [promoUploading, setPromoUploading] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: '', section: 'Section 1', type: 'video', isFreePreview: false });
  const [publishing, setPublishing] = useState(false);

  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm<any>();
  const isFree = watch('isFree');

  const load = useCallback(async () => {
    try {
      const [courseRes, catRes] = await Promise.all([
        api.get(`/instructor/courses/${courseId}`),
        api.get('/categories').catch(() => ({ data: { data: [] } }))
      ]);
      const { course: c, lessons: l } = courseRes.data.data;
      setCourse(c);
      setLessons(l);
      setThumbnailPreview(c.thumbnail || '');
      setCategories(catRes.data.data);
      reset({
        title: c.title,
        description: c.description,
        shortDescription: c.shortDescription || '',
        price: c.price,
        isFree: c.isFree,
        level: c.level,
        language: c.language || 'English',
        category: typeof c.category === 'object' ? c.category?._id : c.category || '',
        requirements: Array.isArray(c.requirements) ? c.requirements.join('\n') : c.requirements || '',
        whatYouWillLearn: Array.isArray(c.whatYouWillLearn) ? c.whatYouWillLearn.join('\n') : c.whatYouWillLearn || '',
      });
    } catch {
      toast.error('Course not found');
      router.push('/instructor');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { load(); }, [load]);

  const onSaveCourse = async (data: any) => {
    try {
      await api.put(`/instructor/courses/${courseId}`, {
        title: data.title,
        description: data.description,
        shortDescription: data.shortDescription,
        price: data.isFree ? 0 : Number(data.price),
        isFree: data.isFree,
        level: data.level,
        language: data.language,
        category: data.category || undefined,
        requirements: data.requirements ? data.requirements.split('\n').filter(Boolean) : [],
        whatYouWillLearn: data.whatYouWillLearn ? data.whatYouWillLearn.split('\n').filter(Boolean) : [],
      });
      toast.success('Course saved');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save');
    }
  };

  const handleThumbnailChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailPreview(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append('thumbnail', file);
    try {
      await api.post(`/instructor/courses/${courseId}/thumbnail`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Thumbnail uploaded');
    } catch {
      toast.error('Failed to upload thumbnail');
    }
  };

  const handlePromoVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPromoUploading(true);
    const formData = new FormData();
    formData.append('video', file);
    try {
      await api.post(`/instructor/courses/${courseId}/promo-video`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Promo video uploaded');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to upload promo video');
    } finally {
      setPromoUploading(false);
    }
  };

  const handleDeletePromoVideo = async () => {
    try {
      await api.put(`/instructor/courses/${courseId}`, { promoVideoUrl: '', promoVideoStatus: 'none' });
      toast.success('Promo video removed');
      load();
    } catch {
      toast.error('Failed to remove promo video');
    }
  };

  const handleAddLesson = async () => {
    if (!newLesson.title.trim()) { toast.error('Lesson title required'); return; }
    try {
      const res = await api.post(`/instructor/courses/${courseId}/lessons`, newLesson);
      setLessons(prev => [...prev, res.data.data]);
      setNewLesson({ title: '', section: 'Section 1', type: 'video', isFreePreview: false });
      setShowAddLesson(false);
      toast.success('Lesson added');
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

  const handleToggleFreePreview = async (lesson: Lesson) => {
    try {
      const res = await api.put(`/instructor/lessons/${lesson._id}`, { isFreePreview: !lesson.isFreePreview });
      setLessons(prev => prev.map(l => l._id === lesson._id ? res.data.data : l));
    } catch {
      toast.error('Failed to update lesson');
    }
  };

  const handleVideoUpload = async (lessonId: string, file: File) => {
    const formData = new FormData();
    formData.append('video', file);
    setUploading(lessonId);
    try {
      await api.post(`/instructor/lessons/${lessonId}/video`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Video uploaded');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Video upload failed');
    } finally {
      setUploading(null);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const endpoint = course?.isPublished ? 'unpublish' : 'publish';
      await api.put(`/instructor/courses/${courseId}/${endpoint}`);
      toast.success(course?.isPublished ? 'Course unpublished' : 'Submitted for admin review!');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Action failed');
    } finally {
      setPublishing(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E73FF]" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/instructor" className="text-sm text-[#1E73FF] hover:underline mb-1 block">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Edit Course</h1>
            {course?.title && <p className="text-gray-500 text-sm mt-0.5">{course.title}</p>}
          </div>
          <div className="flex items-center gap-3">
            {(() => {
              const rs = (course as any)?.reviewStatus;
              const published = course?.isPublished;
              const label = published ? 'Published' : rs === 'pending' ? 'Pending review' : rs === 'rejected' ? 'Rejected' : 'Draft';
              const cls = published ? 'bg-green-100 text-green-700' : rs === 'pending' ? 'bg-amber-100 text-amber-700' : rs === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700';
              return (
                <>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${cls}`}>{label}</span>
                  {published ? (
                    <Button onClick={handlePublish} loading={publishing} variant="outline">Unpublish</Button>
                  ) : rs === 'pending' ? (
                    <Button disabled variant="outline">Pending review</Button>
                  ) : (
                    <Button onClick={handlePublish} loading={publishing}>Submit for review</Button>
                  )}
                </>
              );
            })()}
          </div>
        </div>
        {(course as any)?.reviewStatus === 'rejected' && (course as any)?.rejectionReason && (
          <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3 mb-6">
            <span className="font-medium">Rejected:</span> {(course as any).rejectionReason} — make changes and submit again.
          </div>
        )}

        <div className="space-y-6">
          {/* Course Info Form */}
          <form onSubmit={handleSubmit(onSaveCourse)}>
            <Card>
              <h2 className="text-lg font-semibold mb-4">Course Information</h2>
              <div className="space-y-4">
                <Input label="Course Title" {...register('title', { required: true })} />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                  <textarea {...register('shortDescription')} rows={2} maxLength={200}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
                  <textarea {...register('description', { required: true })} rows={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Requirements (one per line)</label>
                  <textarea {...register('requirements')} rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none"
                    placeholder="Basic JavaScript knowledge&#10;A computer with internet access" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">What students will learn (one per line)</label>
                  <textarea {...register('whatYouWillLearn')} rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none"
                    placeholder="Build real-world projects&#10;Understand core concepts" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select {...register('category')} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#1E73FF] focus:outline-none">
                      <option value="">No category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
                    <select {...register('level')} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#1E73FF] focus:outline-none">
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="all">All Levels</option>
                    </select>
                  </div>
                  <Input label="Language" {...register('language')} />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pricing</label>
                    <label className="flex items-center gap-2 mb-2 cursor-pointer">
                      <input type="checkbox" {...register('isFree')} className="w-4 h-4 rounded text-[#1E73FF]" />
                      <span className="text-sm text-gray-700">Free course</span>
                    </label>
                    {!isFree && (
                      <Input type="number" min="0" step="0.01" placeholder="Price in USD"
                        {...register('price', { valueAsNumber: true })} />
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button type="submit" loading={isSubmitting}>Save Changes</Button>
              </div>
            </Card>
          </form>

          {/* Thumbnail */}
          <Card>
            <h2 className="text-lg font-semibold mb-4">Thumbnail</h2>
            <div className="flex items-start gap-4">
              {thumbnailPreview ? (
                <img src={thumbnailPreview} alt="Thumbnail" className="w-40 h-24 object-cover rounded-lg border" />
              ) : (
                <div className="w-40 h-24 bg-gray-100 rounded-lg border flex items-center justify-center text-gray-400 text-xs">No thumbnail</div>
              )}
              <label className="cursor-pointer">
                <span className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  {thumbnailPreview ? 'Change Thumbnail' : 'Upload Thumbnail'}
                </span>
                <input type="file" accept="image/*" onChange={handleThumbnailChange} className="hidden" />
              </label>
            </div>
          </Card>

          {/* Promo Video */}
          <Card>
            <h2 className="text-lg font-semibold mb-1">Promo Video</h2>
            <p className="text-sm text-gray-500 mb-4">
              Upload a short free video introducing your course. This is the only video non-enrolled students will see.
            </p>
            {course?.promoVideoUrl && course.promoVideoStatus === 'ready' ? (
              <div className="space-y-3">
                <video
                  src={course.promoVideoUrl}
                  controls
                  className="w-full max-w-md rounded-lg border"
                  style={{ maxHeight: 240 }}
                />
                <div className="flex items-center gap-3">
                  <span className="text-xs text-green-600 font-medium">Promo video ready</span>
                  <label className="cursor-pointer">
                    <span className="text-xs text-[#1E73FF] hover:underline">
                      {promoUploading ? 'Uploading...' : 'Replace video'}
                    </span>
                    <input type="file" accept="video/*" onChange={handlePromoVideoChange} className="hidden" disabled={promoUploading} />
                  </label>
                  <button type="button" onClick={handleDeletePromoVideo} className="text-xs text-red-500 hover:text-red-700">
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                {promoUploading ? (
                  <div className="space-y-2">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden max-w-xs mx-auto">
                      <div className="h-full bg-[#1E73FF] rounded-full animate-pulse w-2/3" />
                    </div>
                    <p className="text-sm text-gray-500">Uploading promo video...</p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-gray-500 mb-3">
                      A short welcome video helps students understand what they&apos;ll learn
                    </p>
                    <label className="cursor-pointer">
                      <span className="inline-flex items-center px-4 py-2 bg-[#1E73FF] text-white rounded-lg text-sm font-medium hover:bg-[#1A65E0] transition-colors">
                        Upload Promo Video
                      </span>
                      <input type="file" accept="video/*" onChange={handlePromoVideoChange} className="hidden" />
                    </label>
                  </>
                )}
              </div>
            )}
          </Card>

          {/* Lessons */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Curriculum ({lessons.length} lessons)</h2>
              <Button variant="outline" onClick={() => setShowAddLesson(!showAddLesson)}>
                + Add Lesson
              </Button>
            </div>

            {showAddLesson && (
              <div className="mb-4 p-4 bg-[#1E73FF]/5 rounded-xl border border-[#1E73FF]/20">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">New Lesson</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                    <input value={newLesson.title} onChange={e => setNewLesson(p => ({ ...p, title: e.target.value }))}
                      placeholder="Lesson title" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1E73FF] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Section</label>
                    <input value={newLesson.section} onChange={e => setNewLesson(p => ({ ...p, section: e.target.value }))}
                      placeholder="Section name" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1E73FF] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
                    <select value={newLesson.type} onChange={e => setNewLesson(p => ({ ...p, type: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#1E73FF] focus:outline-none">
                      <option value="video">Video</option>
                      <option value="text">Text / Article</option>
                      <option value="quiz">Quiz</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={newLesson.isFreePreview}
                        onChange={e => setNewLesson(p => ({ ...p, isFreePreview: e.target.checked }))}
                        className="w-4 h-4 rounded text-[#1E73FF]" />
                      <span className="text-sm text-gray-700">Free preview</span>
                    </label>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button onClick={handleAddLesson}>Add Lesson</Button>
                  <Button variant="outline" onClick={() => setShowAddLesson(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {lessons.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-sm">No lessons yet. Add your first lesson to get started.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {lessons.map((lesson, idx) => (
                  <div key={lesson._id} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="text-gray-400 text-sm font-mono w-5 shrink-0">{idx + 1}.</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm">{lesson.title}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs text-gray-500">{lesson.section}</span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500 capitalize">{lesson.type}</span>
                            {lesson.videoDuration ? (
                              <>
                                <span className="text-xs text-gray-400">•</span>
                                <span className="text-xs text-gray-500">{formatDuration(lesson.videoDuration)}</span>
                              </>
                            ) : null}
                            {lesson.isFreePreview && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Free preview</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {lesson.type === 'video' && (
                          <label className="cursor-pointer">
                            <span className={`text-xs ${uploading === lesson._id ? 'text-gray-400' : 'text-[#1E73FF] hover:underline'}`}>
                              {uploading === lesson._id ? 'Uploading...' : lesson.videoUrl ? 'Replace video' : 'Upload video'}
                            </span>
                            <input type="file" accept="video/*" className="hidden" disabled={uploading === lesson._id}
                              onChange={e => { const f = e.target.files?.[0]; if (f) handleVideoUpload(lesson._id, f); }} />
                          </label>
                        )}
                        <button type="button" onClick={() => handleToggleFreePreview(lesson)}
                          className="text-xs text-gray-500 hover:text-[#1E73FF]">
                          {lesson.isFreePreview ? 'Remove preview' : 'Set preview'}
                        </button>
                        <button type="button" onClick={() => handleDeleteLesson(lesson._id)}
                          className="text-xs text-red-500 hover:text-red-700">Delete</button>
                      </div>
                    </div>
                    {uploading === lesson._id && (
                      <div className="mt-2">
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-[#1E73FF] rounded-full animate-pulse w-2/3" />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Uploading video...</p>
                      </div>
                    )}
                    {lesson.videoUrl && uploading !== lesson._id && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs text-green-600">Video ready</span>
                        <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-[#1E73FF] hover:underline">Preview</a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quizzes */}
          <div className="mt-6">
            <QuizManager courseId={courseId} lessons={lessons.map(l => ({ _id: l._id, title: l.title, section: l.section }))} />
          </div>
        </div>
      </div>
    </div>
  );
}
