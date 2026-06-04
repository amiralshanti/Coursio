'use client';
import React, { useState, useEffect } from 'react';
import { Video, Clock } from 'lucide-react';

interface Props {
  scheduledAt: string;
  durationMinutes: number;
  meetLink?: string;
}

export default function CountdownToSession({ scheduledAt, durationMinutes, meetLink }: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const start = new Date(scheduledAt).getTime();
  const end = start + durationMinutes * 60000;
  const diff = start - now;
  const isLive = now >= start - 15 * 60000 && now < end;
  const isPast = now >= end;

  if (isPast) return null;

  if (isLive) {
    return (
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
        </span>
        {meetLink ? (
          <a
            href={meetLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-xs font-semibold rounded-lg hover:bg-green-600 transition-colors"
          >
            <Video className="w-3.5 h-3.5" />
            Join Now
          </a>
        ) : (
          <span className="text-xs font-medium text-green-600">Live now</span>
        )}
      </div>
    );
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  let label = '';
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    label = `in ${days}d ${hours % 24}h`;
  } else if (hours > 0) {
    label = `in ${hours}h ${minutes}m`;
  } else {
    label = `in ${minutes}m`;
  }

  return (
    <span className="flex items-center gap-1.5 text-xs text-gray-500">
      <Clock className="w-3.5 h-3.5" />
      Starts {label}
    </span>
  );
}
