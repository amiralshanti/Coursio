'use client';
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AvailabilitySlot } from '@/types';
import { useAvailableSlots } from '@/hooks/useAvailability';

interface Props {
  instructorId: string;
  sessionTypeId: string;
  onSelect: (slot: AvailabilitySlot) => void;
  selectedSlot?: AvailabilitySlot | null;
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function SlotPicker({ instructorId, sessionTypeId, onSelect, selectedSlot }: Props) {
  const [dateOffset, setDateOffset] = useState(0);

  // Generate next 7 days starting from offset
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + dateOffset + i);
    return d;
  });

  const [selectedDay, setSelectedDay] = useState(days[0]);
  const dateStr = selectedDay.toISOString().split('T')[0];

  const { slots, loading } = useAvailableSlots(instructorId, dateStr, sessionTypeId);

  return (
    <div>
      {/* Day navigator */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setDateOffset(Math.max(0, dateOffset - 7))}
          disabled={dateOffset === 0}
          className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 flex gap-1 overflow-x-auto">
          {days.map((day) => {
            const isSelected = day.toDateString() === selectedDay.toDateString();
            const isToday = day.toDateString() === new Date().toDateString();
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDay(day)}
                className={`flex-shrink-0 px-3 py-2 rounded-lg text-center transition-all text-sm ${
                  isSelected
                    ? 'bg-[#1E73FF] text-white font-semibold'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="text-xs">{day.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className="font-medium">{day.getDate()}</div>
                {isToday && !isSelected && <div className="w-1 h-1 rounded-full bg-[#1E73FF] mx-auto mt-0.5" />}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setDateOffset(Math.min(23, dateOffset + 7))}
          disabled={dateOffset >= 23}
          className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-3">{formatDate(selectedDay)}</p>

      {/* Time slots */}
      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : slots.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          No available slots on this day
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {slots.map((slot) => {
            const isSelected = selectedSlot?.start === slot.start;
            return (
              <button
                key={slot.start}
                onClick={() => onSelect(slot)}
                className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-[#1E73FF] text-white shadow-md'
                    : 'bg-gray-50 text-gray-700 hover:bg-[#1E73FF]/10 hover:text-[#1E73FF] border border-gray-200'
                }`}
              >
                {formatTime(slot.start)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
