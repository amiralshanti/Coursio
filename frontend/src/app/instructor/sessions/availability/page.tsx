'use client';
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useMyAvailability } from '@/hooks/useAvailability';
import AvailabilityEditor from '@/components/booking/AvailabilityEditor';
import toast from 'react-hot-toast';

export default function AvailabilityPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { schedule, exceptions, loading, saveSchedule, addException, deleteException } = useMyAvailability();

  if (!authLoading && (!user || (user.role !== 'instructor' && user.role !== 'admin'))) {
    router.push('/');
    return null;
  }

  const handleSave = async (items: Parameters<typeof saveSchedule>[0]) => {
    try {
      await saveSchedule(items);
      toast.success('Availability saved');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save';
      toast.error(msg);
    }
  };

  const handleAddException = async (exc: Parameters<typeof addException>[0]) => {
    try {
      await addException(exc);
      toast.success('Exception added');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to add exception';
      toast.error(msg);
    }
  };

  const handleDeleteException = async (id: string) => {
    try {
      await deleteException(id);
      toast.success('Exception removed');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to remove exception';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Availability</h1>
          <p className="text-sm text-gray-500 mt-1">Set your weekly schedule and manage exceptions</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <AvailabilityEditor
              schedule={schedule}
              exceptions={exceptions}
              onSaveSchedule={handleSave}
              onAddException={handleAddException}
              onDeleteException={handleDeleteException}
            />
          </div>
        )}
      </div>
    </div>
  );
}
