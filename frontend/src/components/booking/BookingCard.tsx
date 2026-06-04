'use client';
import React from 'react';
import { Calendar, Clock, Video, XCircle } from 'lucide-react';
import { SessionBooking, SessionType, User } from '@/types';
import { formatPrice } from '@/lib/utils';

interface Props {
  booking: SessionBooking;
  role: 'student' | 'instructor';
  onCancel?: (id: string) => void;
  onJoin?: (meetLink: string) => void;
}

const statusColors: Record<string, string> = {
  pending_payment: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-[#1A65E0]',
  cancelled: 'bg-gray-100 text-gray-500',
  refunded: 'bg-red-100 text-red-600',
};

const statusLabels: Record<string, string> = {
  pending_payment: 'Pending Payment',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function isJoinable(scheduledAt: string, durationMinutes: number) {
  const now = Date.now();
  const start = new Date(scheduledAt).getTime();
  const end = start + durationMinutes * 60000;
  return now >= start - 15 * 60000 && now < end;
}

export default function BookingCard({ booking, role, onCancel, onJoin }: Props) {
  const st = typeof booking.sessionType === 'object' ? booking.sessionType : null;
  const otherUser = role === 'student'
    ? (typeof booking.instructor === 'object' ? booking.instructor as User : null)
    : (typeof booking.student === 'object' ? booking.student as User : null);

  const canCancel = ['pending_payment', 'confirmed'].includes(booking.status);
  const joinable = booking.status === 'confirmed' && booking.meetLink &&
    isJoinable(booking.scheduledAt, booking.durationMinutes);

  const hoursUntil = (new Date(booking.scheduledAt).getTime() - Date.now()) / (1000 * 60 * 60);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{st?.title || 'Session'}</h3>
          {otherUser && (
            <p className="text-sm text-gray-500">
              {role === 'student' ? 'with' : 'Student:'} {otherUser.name}
            </p>
          )}
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[booking.status] || 'bg-gray-100'}`}>
          {statusLabels[booking.status] || booking.status}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-gray-400" />
          {formatDateTime(booking.scheduledAt)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-gray-400" />
          {booking.durationMinutes} min
        </span>
        {booking.amount > 0 && (
          <span className="font-medium text-gray-900">{formatPrice(booking.amount)}</span>
        )}
      </div>

      {booking.studentNotes && role === 'instructor' && (
        <p className="text-sm text-gray-500 mb-3 bg-gray-50 rounded-lg p-3">
          <span className="font-medium text-gray-700">Student notes: </span>
          {booking.studentNotes}
        </p>
      )}

      <div className="flex items-center gap-2">
        {joinable && booking.meetLink && (
          <button
            onClick={() => onJoin?.(booking.meetLink!)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#1E73FF] text-white text-sm font-semibold rounded-lg hover:bg-[#1A65E0] transition-colors"
          >
            <Video className="w-4 h-4" />
            Join Meet
          </button>
        )}
        {canCancel && onCancel && (
          <button
            onClick={() => onCancel(booking._id)}
            className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <XCircle className="w-4 h-4" />
            Cancel
            {canCancel && hoursUntil >= 24 && <span className="text-xs text-gray-400">(full refund)</span>}
            {canCancel && hoursUntil >= 12 && hoursUntil < 24 && <span className="text-xs text-gray-400">(50% refund)</span>}
          </button>
        )}
      </div>
    </div>
  );
}
