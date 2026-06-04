'use client';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useInstructorBookings } from '@/hooks/useInstructorBookings';
import BookingCard from '@/components/booking/BookingCard';
import { Calendar } from 'lucide-react';

export default function InstructorBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { bookings, loading, addNotes } = useInstructorBookings();
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');

  if (!authLoading && (!user || (user.role !== 'instructor' && user.role !== 'admin'))) {
    router.push('/');
    return null;
  }

  const now = Date.now();
  const filtered = bookings.filter(b => {
    const end = new Date(b.scheduledAt).getTime() + b.durationMinutes * 60000;
    if (filter === 'upcoming') return end > now && b.status !== 'cancelled' && b.status !== 'refunded';
    if (filter === 'past') return end <= now || b.status === 'cancelled' || b.status === 'refunded';
    return true;
  });

  const handleJoin = (meetLink: string) => {
    window.open(meetLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Meeting Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your incoming meeting bookings</p>
        </div>

        <div className="flex gap-2 mb-6">
          {(['upcoming', 'past', 'all'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${filter === f ? 'bg-[#1E73FF] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No {filter === 'all' ? '' : filter} bookings</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map(booking => (
              <BookingCard
                key={booking._id}
                booking={booking}
                role="instructor"
                onJoin={handleJoin}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
