'use client';
import React from 'react';
import { Calendar, Clock, Users } from 'lucide-react';
import { GroupSession, SessionType } from '@/types';
import { formatPrice } from '@/lib/utils';

interface Props {
  session: GroupSession;
  onBook?: () => void;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function GroupSessionCard({ session, onBook }: Props) {
  const st = typeof session.sessionType === 'object' ? session.sessionType as SessionType : null;
  const spotsLeft = session.maxParticipants - session.currentParticipants;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900">{st?.title || 'Group Meeting'}</h3>
        <span className="text-lg font-bold text-[#1E73FF]">
          {st?.price === 0 ? 'Free' : formatPrice(st?.price || 0)}
        </span>
      </div>

      {st?.description && (
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{st.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-gray-400" />
          {formatDateTime(session.scheduledAt)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-gray-400" />
          {session.durationMinutes} min
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="w-4 h-4 text-gray-400" />
          {spotsLeft} of {session.maxParticipants} spots left
        </span>
      </div>

      {/* Spots progress bar */}
      <div className="w-full h-1.5 bg-gray-100 rounded-full mb-4">
        <div
          className="h-full bg-[#1E73FF] rounded-full transition-all"
          style={{ width: `${(session.currentParticipants / session.maxParticipants) * 100}%` }}
        />
      </div>

      {onBook && (
        <button
          onClick={onBook}
          disabled={spotsLeft <= 0}
          className="w-full py-2.5 text-sm font-semibold text-white bg-[#1E73FF] rounded-lg hover:bg-[#1A65E0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {spotsLeft <= 0 ? 'Full' : 'Book Spot'}
        </button>
      )}
    </div>
  );
}
