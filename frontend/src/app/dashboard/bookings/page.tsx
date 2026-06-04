'use client';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useBookings } from '@/hooks/useBookings';
import BookingCard from '@/components/booking/BookingCard';
import CountdownToSession from '@/components/booking/CountdownToSession';
import { Calendar, Video } from 'lucide-react';

export default function StudentBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { bookings, loading, cancelBooking } = useBookings();
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');

  if (!authLoading && !user) {
    router.push('/login');
    return null;
  }

  const now = Date.now();
  const filtered = bookings.filter(b => {
    const end = new Date(b.scheduledAt).getTime() + b.durationMinutes * 60000;
    if (filter === 'upcoming') return end > now && b.status !== 'cancelled' && b.status !== 'refunded';
    if (filter === 'past') return end <= now || b.status === 'cancelled' || b.status === 'refunded';
    return true;
  });

  // Next upcoming confirmed session
  const nextSession = bookings
    .filter(b => b.status === 'confirmed' && new Date(b.scheduledAt).getTime() > now - 15 * 60000)
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0];

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this booking?')) return;
    await cancelBooking(id);
  };

  const handleJoin = (meetLink: string) => {
    window.open(meetLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Your scheduled sessions</p>
        </div>

        {/* Next session banner */}
        {nextSession && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Next Meeting</p>
                <h3 className="font-semibold text-gray-900">
                  {typeof nextSession.sessionType === 'object' ? nextSession.sessionType.title : 'Session'}
                </h3>
                <p className="text-sm text-gray-500">
                  {new Date(nextSession.scheduledAt).toLocaleString('en-US', {
                    weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>
              <CountdownToSession
                scheduledAt={nextSession.scheduledAt}
                durationMinutes={nextSession.durationMinutes}
                meetLink={nextSession.meetLink}
              />
            </div>
          </div>
        )}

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
            <p className="text-gray-500 mb-4">No {filter === 'all' ? '' : filter} bookings</p>
            <a href="/courses" className="text-[#1E73FF] font-medium hover:underline">Browse courses and instructors</a>
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map(booking => (
              <BookingCard
                key={booking._id}
                booking={booking}
                role="student"
                onCancel={handleCancel}
                onJoin={handleJoin}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
