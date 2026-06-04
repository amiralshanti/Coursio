'use client';
import React from 'react';
import { Clock, Users, Video } from 'lucide-react';
import { SessionType } from '@/types';
import { formatPrice } from '@/lib/utils';

interface Props {
  sessionType: SessionType;
  onSelect?: () => void;
  selected?: boolean;
}

export default function SessionTypeCard({ sessionType, onSelect, selected }: Props) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-5 rounded-xl border-2 transition-all hover:shadow-md ${
        selected
          ? 'border-[#1E73FF] bg-[#1E73FF]/5 shadow-md'
          : 'border-gray-200 hover:border-[#1E73FF]/30 bg-white'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900 text-lg">{sessionType.title}</h3>
        <span className="text-lg font-bold text-[#1E73FF]">
          {sessionType.price === 0 ? 'Free' : formatPrice(sessionType.price)}
        </span>
      </div>
      {sessionType.description && (
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{sessionType.description}</p>
      )}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {sessionType.durationMinutes} min
        </span>
        <span className="flex items-center gap-1">
          {sessionType.mode === 'one_on_one' ? (
            <><Video className="w-3.5 h-3.5" /> 1-on-1</>
          ) : (
            <><Users className="w-3.5 h-3.5" /> Up to {sessionType.maxParticipants}</>
          )}
        </span>
      </div>
    </button>
  );
}
