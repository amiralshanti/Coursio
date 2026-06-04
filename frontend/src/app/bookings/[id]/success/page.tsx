'use client';
import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { SessionBooking, SessionType, User } from '@/types';
import { CheckCircle, Calendar, Clock, Video, User as UserIcon, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function BookingSuccessContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id'); // present when returning from Stripe
  const [booking, setBooking] = useState<SessionBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  useEffect(() => {
    if (!id || fetched.current) return;
    fetched.current = true;
    (async () => {
      // Confirm the Stripe-paid booking before showing the result
      if (sessionId) {
        try { await api.post(`/session-bookings/${id}/stripe-confirm`, { sessionId }); } catch {}
      }
      try {
        const r = await api.get('/session-bookings/me');
        const found = (r.data.data || []).find((b: SessionBooking) => b._id === id);
        setBooking(found || null);
      } catch {}
      setLoading(false);
    })();
  }, [id, sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#1E73FF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Booking not found</p>
          <Link href="/dashboard/bookings" className="text-[#1E73FF] font-medium hover:underline">Go to My Bookings</Link>
        </div>
      </div>
    );
  }

  const st = typeof booking.sessionType === 'object' ? booking.sessionType as SessionType : null;
  const instructor = typeof booking.instructor === 'object' ? booking.instructor as User : null;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md overflow-hidden">
        <div className="h-1.5 bg-linear-to-r from-green-400 to-green-500" />
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-sm text-gray-500 mb-6">Your session has been booked successfully</p>

          <div className="bg-gray-50 rounded-xl p-5 text-left space-y-3 mb-6">
            <div className="flex items-center gap-3 text-sm">
              <Video className="w-4 h-4 text-[#1E73FF]" />
              <span className="font-medium text-gray-900">{st?.title || 'Session'}</span>
            </div>
            {instructor && (
              <div className="flex items-center gap-3 text-sm">
                <UserIcon className="w-4 h-4 text-[#1E73FF]" />
                <span className="text-gray-600">with {instructor.name}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-[#1E73FF]" />
              <span className="text-gray-600">{formatDateTime(booking.scheduledAt)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-4 h-4 text-[#1E73FF]" />
              <span className="text-gray-600">{booking.durationMinutes} minutes</span>
            </div>
            {booking.amount > 0 && (
              <div className="pt-2 border-t border-gray-200 flex justify-between text-sm">
                <span className="text-gray-500">Amount paid</span>
                <span className="font-semibold text-gray-900">{formatPrice(booking.amount)}</span>
              </div>
            )}
          </div>

          {booking.meetLink && (
            <a
              href={booking.meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors mb-3"
            >
              <Video className="w-4 h-4" />
              Open Meet Link
            </a>
          )}

          <Link
            href="/dashboard/bookings"
            className="flex items-center justify-center gap-2 w-full py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
          >
            View All Bookings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#1E73FF] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <BookingSuccessContent />
    </Suspense>
  );
}
