'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Camera, Bell } from 'lucide-react';

interface NotificationPrefs {
  emailNotifications: boolean;
  dailyDigest: boolean;
  newLessonAlerts: boolean;
  enrollmentConfirmations: boolean;
  paymentConfirmations: boolean;
  instructorAnnouncements: boolean;
  adminAnnouncements: boolean;
}

const PREF_LABELS: { key: keyof NotificationPrefs; label: string; description: string }[] = [
  { key: 'emailNotifications', label: 'Email Notifications', description: 'Master switch — disable all email notifications' },
  { key: 'dailyDigest', label: 'Daily Digest', description: 'Daily summary of new lessons in your enrolled courses' },
  { key: 'newLessonAlerts', label: 'New Lesson Alerts', description: 'Get notified when a new lesson is added to your courses' },
  { key: 'enrollmentConfirmations', label: 'Enrollment Confirmations', description: 'Confirmation email when you enroll in a course' },
  { key: 'paymentConfirmations', label: 'Payment Confirmations', description: 'Receipt email after completing a payment' },
  { key: 'instructorAnnouncements', label: 'Instructor Announcements', description: 'Updates from your course instructors' },
  { key: 'adminAnnouncements', label: 'Platform Announcements', description: 'News and updates from Coursio' },
];

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const fetchPrefs = useCallback(async () => {
    try {
      const res = await api.get('/notifications/preferences');
      setNotifPrefs(res.data.data);
    } catch {}
  }, []);

  useEffect(() => { fetchPrefs(); }, [fetchPrefs]);

  const togglePref = async (key: keyof NotificationPrefs) => {
    if (!notifPrefs) return;
    const newVal = !notifPrefs[key];
    setNotifPrefs({ ...notifPrefs, [key]: newVal });
    setSavingPrefs(true);
    try {
      await api.put('/notifications/preferences', { [key]: newVal });
      toast.success('Preference updated');
    } catch {
      setNotifPrefs({ ...notifPrefs, [key]: !newVal }); // revert
      toast.error('Failed to update preference');
    } finally {
      setSavingPrefs(false);
    }
  };

  const { register: regProfile, handleSubmit: handleProfile, formState: { isSubmitting: profileSubmitting } } = useForm({
    defaultValues: { name: user?.name || '', bio: user?.bio || '', phone: user?.phone || '' },
  });

  const { register: regPassword, handleSubmit: handlePassword, reset: resetPassword, formState: { isSubmitting: passwordSubmitting } } = useForm<{
    currentPassword: string; newPassword: string;
  }>();

  const onProfileSubmit = async (data: any) => {
    try {
      const res = await api.put('/auth/profile', data);
      updateUser(res.data.data);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  const onPasswordSubmit = async (data: any) => {
    try {
      await api.put('/auth/password', data);
      toast.success('Password updated!');
      resetPassword();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Password update failed');
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setUploadingAvatar(true);
    try {
      const res = await api.put('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(res.data.data);
      toast.success('Avatar updated!');
    } catch {
      toast.error('Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile Settings</h1>

        {/* Avatar */}
        <Card className="mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[#1E73FF] flex items-center justify-center text-white text-2xl font-bold">
                  {getInitials(user.name)}
                </div>
              )}
              <label className="absolute bottom-0 right-0 w-7 h-7 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-50">
                <Camera className="w-3.5 h-3.5 text-gray-600" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{user.name}</h2>
              <p className="text-sm text-gray-500 capitalize">{user.role}</p>
              {uploadingAvatar && <p className="text-xs text-[#1E73FF] mt-1">Uploading...</p>}
            </div>
          </div>
        </Card>

        {/* Profile form */}
        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
          <form onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
            <Input label="Full Name" {...regProfile('name')} />
            <Input label="Phone" type="tel" placeholder="+1 234 567 8900" {...regProfile('phone')} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea
                {...regProfile('bio')}
                rows={3}
                placeholder="Tell us about yourself..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF] text-sm resize-none"
              />
            </div>
            <Button type="submit" loading={profileSubmitting}>Save Changes</Button>
          </form>
        </Card>

        {/* Password form */}
        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h2>
          <form onSubmit={handlePassword(onPasswordSubmit)} className="space-y-4">
            <Input label="Current Password" type="password" {...regPassword('currentPassword', { required: true })} />
            <Input label="New Password" type="password" helperText="Minimum 6 characters" {...regPassword('newPassword', { required: true, minLength: 6 })} />
            <Button type="submit" loading={passwordSubmitting}>Update Password</Button>
          </form>
        </Card>

        {/* Email Notification Preferences */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-[#1E73FF]" />
            <h2 className="text-lg font-semibold text-gray-900">Email Notifications</h2>
          </div>
          {notifPrefs ? (
            <div className="space-y-1">
              {PREF_LABELS.map(({ key, label, description }) => {
                const isDisabled = key !== 'emailNotifications' && notifPrefs.emailNotifications === false;
                return (
                  <div key={key} className={`flex items-center justify-between py-3 ${key !== 'emailNotifications' ? 'pl-2' : ''} ${isDisabled ? 'opacity-40' : ''}`}>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{label}</p>
                      <p className="text-xs text-gray-500">{description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifPrefs[key]}
                      onClick={() => !isDisabled && togglePref(key)}
                      disabled={isDisabled || savingPrefs}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notifPrefs[key] ? 'bg-[#1E73FF]' : 'bg-gray-200'
                      } ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                        notifPrefs[key] ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
