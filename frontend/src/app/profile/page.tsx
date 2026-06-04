'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useForm } from 'react-hook-form';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ImageCropModal from '@/components/ui/ImageCropModal';
import toast from 'react-hot-toast';
import { Camera, X, Globe, Link2, AtSign, Share2 } from 'lucide-react';
import { getInitials } from '@/lib/utils';

export default function ProfilePage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null); // raw image for cropper
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [expertise, setExpertise] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '', headline: '', bio: '', phone: '',
      website: '', linkedin: '', twitter: '', youtube: '',
    }
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } = useForm<{
    currentPassword: string; newPassword: string; confirmPassword: string;
  }>();

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (user) {
      const u = user as any;
      reset({
        name: user.name || '',
        headline: u.headline || '',
        bio: u.bio || '',
        phone: u.phone || '',
        website: u.socialLinks?.website || '',
        linkedin: u.socialLinks?.linkedin || '',
        twitter: u.socialLinks?.twitter || '',
        youtube: u.socialLinks?.youtube || '',
      });
      setExpertise(Array.isArray(u.expertise) ? u.expertise : []);
    }
  }, [user, authLoading]);

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (expertise.length >= 15) { toast.error('Up to 15 skills'); return; }
    if (!expertise.some(e => e.toLowerCase() === t.toLowerCase())) {
      setExpertise([...expertise, t]);
    }
    setTagInput('');
  };
  const removeTag = (t: string) => setExpertise(expertise.filter(e => e !== t));

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E73FF]" />
      </div>
    );
  }

  if (!user) return null;

  // When user picks a file, open the cropper
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSrc(reader.result as string);
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Called when user clicks "Apply" in the cropper
  const handleCropDone = (file: File, previewUrl: string) => {
    setPendingAvatarFile(file);
    setAvatarPreview(previewUrl);
    setCropSrc(null);
  };

  const handleCancelCrop = () => {
    setCropSrc(null);
  };

  const handleCancelAvatar = () => {
    setPendingAvatarFile(null);
    setAvatarPreview(null);
  };

  const onSubmitProfile = async (data: any) => {
    setSaving(true);
    try {
      if (pendingAvatarFile) {
        const formData = new FormData();
        formData.append('avatar', pendingAvatarFile);
        const avatarRes = await api.put('/auth/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        updateUser({ avatar: avatarRes.data.data?.avatar });
        setPendingAvatarFile(null);
        setAvatarPreview(null);
      }

      const payload = {
        name: data.name,
        headline: data.headline,
        bio: data.bio,
        phone: data.phone,
        expertise,
        socialLinks: {
          website: data.website,
          linkedin: data.linkedin,
          twitter: data.twitter,
          youtube: data.youtube,
        },
      };
      const res = await api.put('/users/profile', payload);
      updateUser(res.data.data);
      toast.success('Profile saved!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const onSubmitPassword = async (data: any) => {
    if (data.newPassword !== data.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSavingPassword(true);
    try {
      await api.put('/users/password', { currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password updated!');
      resetPwd();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update password');
    } finally { setSavingPassword(false); }
  };

  const displayAvatar = avatarPreview || user.avatar;

  return (
    <>
      {/* Crop modal — shown when a file is selected */}
      {cropSrc && (
        <ImageCropModal
          imageSrc={cropSrc}
          onCropDone={handleCropDone}
          onCancel={handleCancelCrop}
        />
      )}

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">Profile Settings</h1>

          <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-6">
            {/* Avatar + Info */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-5">Profile Photo & Info</h2>

              {/* Avatar */}
              <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100">
                <div className="relative shrink-0">
                  {displayAvatar ? (
                    <img
                      src={displayAvatar}
                      alt={user.name}
                      className={`w-24 h-24 rounded-full object-cover border-4 ${avatarPreview ? 'border-[#1E73FF]' : 'border-gray-200'}`}
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-[#1E73FF] flex items-center justify-center text-white text-3xl font-bold border-4 border-gray-200">
                      {getInitials(user.name)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-[#1E73FF] rounded-full flex items-center justify-center text-white hover:bg-[#1A65E0] border-2 border-white shadow transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                <div>
                  <p className="font-semibold text-gray-900 mb-0.5">{user.name}</p>
                  <p className="text-sm text-gray-500 capitalize mb-3">{user.role}</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium"
                  >
                    Choose photo
                  </button>
                  <p className="text-xs text-gray-400 mt-0.5">JPG, PNG or WebP · max 5MB</p>
                  {avatarPreview && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-[#1E73FF] font-medium">New photo ready</span>
                      <span className="text-xs text-gray-300">·</span>
                      <button
                        type="button"
                        onClick={handleCancelAvatar}
                        className="text-xs text-gray-400 hover:text-red-500 underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Fields */}
              <div className="space-y-4">
                <Input
                  label="Full Name"
                  {...register('name', { required: 'Name is required' })}
                  error={errors.name?.message}
                />
                <Input
                  label="Headline"
                  placeholder="e.g. Senior Full-Stack Engineer & Educator"
                  {...register('headline')}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea
                    {...register('bio')}
                    rows={5}
                    maxLength={2000}
                    placeholder="Tell students about your background, experience, and what you teach..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF] resize-none"
                  />
                </div>
                <Input label="Phone" type="tel" placeholder="+1 234 567 8900" {...register('phone')} />
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Email (cannot be changed)</p>
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                </div>
              </div>
            </div>

            {/* Expertise & Social links — build out your public profile */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-1">Expertise & Links</h2>
              <p className="text-xs text-gray-500 mb-5">Shown on your public instructor profile.</p>

              {/* Expertise tags */}
              <label className="block text-sm font-medium text-gray-700 mb-1">Skills / Expertise</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {expertise.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 bg-[#1E73FF]/10 text-[#1E73FF] text-sm font-medium px-2.5 py-1 rounded-full">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-[#1656BF]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                {expertise.length === 0 && <span className="text-sm text-gray-400">No skills added yet</span>}
              </div>
              <div className="flex gap-2 mb-6">
                <input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                  placeholder="Add a skill and press Enter (e.g. React)"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]"
                />
                <Button type="button" variant="secondary" onClick={addTag}>Add</Button>
              </div>

              {/* Social links */}
              <label className="block text-sm font-medium text-gray-700 mb-2">Social Links</label>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-gray-400 shrink-0" />
                  <input {...register('website')} placeholder="https://yourwebsite.com" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
                </div>
                <div className="flex items-center gap-2">
                  <Link2 className="w-5 h-5 text-gray-400 shrink-0" />
                  <input {...register('linkedin')} placeholder="https://linkedin.com/in/you" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
                </div>
                <div className="flex items-center gap-2">
                  <AtSign className="w-5 h-5 text-gray-400 shrink-0" />
                  <input {...register('twitter')} placeholder="https://twitter.com/you" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
                </div>
                <div className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-gray-400 shrink-0" />
                  <input {...register('youtube')} placeholder="https://youtube.com/@you" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                {pendingAvatarFile ? 'Save Changes & Upload Photo' : 'Save Changes'}
              </Button>
            </div>
          </form>

          {/* Change password */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Change Password</h2>
            <form onSubmit={handlePwd(onSubmitPassword)} className="space-y-4">
              <Input label="Current Password" type="password" {...regPwd('currentPassword', { required: 'Required' })} error={pwdErrors.currentPassword?.message} />
              <Input label="New Password" type="password" {...regPwd('newPassword', {
                required: 'Required',
                minLength: { value: 6, message: 'Min 6 characters' },
                validate: {
                  hasLower: v => /[a-z]/.test(v) || 'Must contain a lowercase letter',
                  hasUpper: v => /[A-Z]/.test(v) || 'Must contain an uppercase letter',
                  hasNumber: v => /\d/.test(v) || 'Must contain a number',
                },
              })} error={pwdErrors.newPassword?.message} />
              <Input label="Confirm New Password" type="password" {...regPwd('confirmPassword', { required: 'Required' })} error={pwdErrors.confirmPassword?.message} />
              <Button type="submit" loading={savingPassword}>Update Password</Button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
