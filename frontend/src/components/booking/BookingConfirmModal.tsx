'use client';
import React, { useState } from 'react';
import { X, Calendar, Clock, User as UserIcon, Video } from 'lucide-react';
import { SessionType, AvailabilitySlot, User } from '@/types';
import { formatPrice } from '@/lib/utils';

interface Props {
  sessionType: SessionType;
  slot?: AvailabilitySlot | null;
  instructor: Partial<User>;
  onConfirm: (notes: string) => void;
  onClose: () => void;
  loading?: boolean;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function BookingConfirmModal({ sessionType, slot, instructor, onConfirm, onClose, loading }: Props) {
  const [notes, setNotes] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="h-1.5 bg-linear-to-r from-[#1E73FF] to-[#1656BF]" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">Confirm Booking</h2>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="space-y-3 mb-5">
            <div className="flex items-center gap-3 text-sm">
              <Video className="w-4 h-4 text-[#1E73FF]" />
              <span className="font-medium text-gray-900">{sessionType.title}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <UserIcon className="w-4 h-4 text-[#1E73FF]" />
              <span className="text-gray-600">with {instructor.name}</span>
            </div>
            {slot && (
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-[#1E73FF]" />
                <span className="text-gray-600">{formatDateTime(slot.start)}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-4 h-4 text-[#1E73FF]" />
              <span className="text-gray-600">{sessionType.durationMinutes} minutes</span>
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Notes for instructor (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="What would you like to discuss?"
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] resize-none placeholder:text-gray-400"
            />
          </div>

          <div className="flex items-center justify-between p-4 -mx-6 -mb-6 bg-gray-50 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500">Total</p>
              <p className="text-xl font-bold text-gray-900">
                {sessionType.price === 0 ? 'Free' : formatPrice(sessionType.price)}
              </p>
            </div>
            <button
              onClick={() => onConfirm(notes)}
              disabled={loading}
              className="px-6 py-3 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : sessionType.price === 0 ? 'Book Now' : 'Pay & Book'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
