'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { Category } from '@/types';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import toast from 'react-hot-toast';
import { ImageIcon, Upload } from 'lucide-react';

export default function NewCoursePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>('');

  const { register, handleSubmit, watch, formState: { isSubmitting, errors } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      shortDescription: '',
      price: 0,
      isFree: false,
      level: 'beginner',
      language: 'English',
      category: '',
    }
  });

  const isFree = watch('isFree');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'instructor' && user.role !== 'admin') {
      toast.error('Instructor account required');
      router.push('/');
      return;
    }
    api.get('/categories').then(r => setCategories(r.data.data || [])).catch(() => {});
  }, [user, authLoading]);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return; }
    setThumbnail(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  interface FormValues {
    title: string; description: string; shortDescription: string;
    price: number; isFree: boolean; level: string; language: string; category: string;
  }

  const onSubmit = async (data: FormValues) => {
    try {
      // Everything — including the thumbnail file — is sent as multipart/form-data
      // in ONE request. The route now has upload.single('thumbnail') so multer
      // parses the file and the storage service uploads it before Course.create().
      const formData = new FormData();
      formData.append('title',            data.title.trim());
      formData.append('description',      data.description.trim());
      formData.append('shortDescription', data.shortDescription?.trim() || '');
      formData.append('isFree',           String(Boolean(data.isFree)));
      formData.append('price',            String(data.isFree ? 0 : Number(data.price) || 0));
      formData.append('level',            data.level);
      formData.append('language',         data.language || 'English');
      if (data.category) formData.append('category', data.category);
      if (thumbnail)     formData.append('thumbnail', thumbnail);

      const res = await api.post('/instructor/courses', formData);
      toast.success('Course created!');
      router.push(`/instructor/courses/${res.data.data._id}/edit`);
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.message || 'Failed to create course');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E73FF]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <button onClick={() => router.back()} className="text-sm text-[#1E73FF] hover:underline mb-1 block">&larr; Back</button>
          <h1 className="text-2xl font-bold text-gray-900">Create New Course</h1>
          <p className="text-gray-500 mt-1">Fill in the details to get started</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
            <div className="space-y-4">
              <Input
                label="Course Title *"
                placeholder="e.g., Complete React Development Bootcamp"
                error={errors.title?.message as string}
                {...register('title', {
                  required: 'Title is required',
                  minLength: { value: 3, message: 'Title must be at least 3 characters' }
                })}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Short Description <span className="text-gray-400 font-normal text-xs">(optional · max 200 chars)</span>
                </label>
                <textarea
                  {...register('shortDescription')}
                  rows={2}
                  maxLength={200}
                  placeholder="One-sentence summary shown in course listings"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Description *</label>
                <textarea
                  {...register('description', {
                    required: 'Description is required',
                    minLength: { value: 20, message: 'Description must be at least 20 characters' }
                  })}
                  rows={6}
                  placeholder="Describe what students will learn, who the course is for, and what makes it unique..."
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none ${errors.description ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                />
                {errors.description && (
                  <p className="text-red-500 text-xs mt-1">{errors.description.message as string}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Thumbnail */}
          <Card>
            <h2 className="text-lg font-semibold mb-1">Course Thumbnail</h2>
            <p className="text-xs text-gray-400 mb-4">PNG, JPG or WebP · 16:9 recommended · max 5 MB</p>
            <label className="cursor-pointer block">
              <div className={`border-2 border-dashed rounded-xl transition-colors ${thumbnailPreview ? 'border-[#1E73FF]/30 bg-[#1E73FF]/5' : 'border-gray-300 hover:border-[#1E73FF]'}`}>
                {thumbnailPreview ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="w-full max-h-56 object-cover rounded-xl"
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Upload className="w-5 h-5 text-white" />
                      <span className="text-white text-sm font-medium">Change image</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-10 text-center">
                    <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-600">Click to upload thumbnail</p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP up to 5 MB</p>
                  </div>
                )}
              </div>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleThumbnailChange} className="hidden" />
            </label>
          </Card>

          {/* Details */}
          <Card>
            <h2 className="text-lg font-semibold mb-4">Course Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  {...register('category')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm bg-white"
                >
                  <option value="">No category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
                <select
                  {...register('level')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm bg-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="all">All Levels</option>
                </select>
              </div>

              <Input label="Language" placeholder="English" {...register('language')} />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pricing</label>
                <label className="flex items-center gap-2 cursor-pointer mb-3">
                  <input type="checkbox" {...register('isFree')} className="w-4 h-4 rounded text-[#1E73FF]" />
                  <span className="text-sm text-gray-700">This is a free course</span>
                </label>
                {!isFree && (
                  <Input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="29.99"
                    error={errors.price?.message as string}
                    {...register('price', {
                      valueAsNumber: true,
                      min: { value: 1, message: 'Price must be at least $1' }
                    })}
                  />
                )}
              </div>
            </div>
          </Card>

          <div className="flex gap-3 justify-end pb-6">
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>Create Course</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
