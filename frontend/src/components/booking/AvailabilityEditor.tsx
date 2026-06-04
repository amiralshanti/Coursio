'use client';
import React, { useState } from 'react';
import { Plus, Trash2, Save, X, Loader2 } from 'lucide-react';
import { AvailabilityWindow, AvailabilityExceptionData } from '@/types';

interface Props {
  schedule: AvailabilityWindow[];
  exceptions: AvailabilityExceptionData[];
  onSaveSchedule: (items: Omit<AvailabilityWindow, '_id'>[]) => Promise<unknown>;
  onAddException: (exc: Omit<AvailabilityExceptionData, '_id'>) => Promise<unknown>;
  onDeleteException: (id: string) => Promise<void>;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HOURS: string[] = [];
for (let h = 0; h < 24; h++) {
  for (let m = 0; m < 60; m += 30) {
    HOURS.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
}

type DraftWindow = { dayOfWeek: number; startTime: string; endTime: string; timezone: string };

export default function AvailabilityEditor({ schedule, exceptions, onSaveSchedule, onAddException, onDeleteException }: Props) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [draft, setDraft] = useState<DraftWindow[]>(
    schedule.map(s => ({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime, timezone: s.timezone || tz }))
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Exception form
  const [excDate, setExcDate] = useState('');
  const [excAvailable, setExcAvailable] = useState(false);
  const [excStart, setExcStart] = useState('09:00');
  const [excEnd, setExcEnd] = useState('17:00');
  const [excReason, setExcReason] = useState('');
  const [addingExc, setAddingExc] = useState(false);

  const addWindow = () => {
    setDraft(prev => [...prev, { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', timezone: tz }]);
    setDirty(true);
  };

  const removeWindow = (idx: number) => {
    setDraft(prev => prev.filter((_, i) => i !== idx));
    setDirty(true);
  };

  const updateWindow = (idx: number, field: keyof DraftWindow, value: string | number) => {
    setDraft(prev => prev.map((w, i) => i === idx ? { ...w, [field]: value } : w));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveSchedule(draft.map(w => ({ dayOfWeek: w.dayOfWeek, startTime: w.startTime, endTime: w.endTime, timezone: w.timezone })));
      setDirty(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAddException = async () => {
    if (!excDate) return;
    setAddingExc(true);
    try {
      await onAddException({
        date: excDate,
        isAvailable: excAvailable,
        ...(excAvailable ? { startTime: excStart, endTime: excEnd } : {}),
        reason: excReason || undefined,
      });
      setExcDate('');
      setExcReason('');
      setExcAvailable(false);
    } finally {
      setAddingExc(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Weekly Schedule */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Weekly Schedule</h3>
          <div className="flex items-center gap-2">
            <button onClick={addWindow} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#1E73FF] border border-[#1E73FF] rounded-lg hover:bg-[#1E73FF]/5 transition-colors">
              <Plus className="w-4 h-4" /> Add Slot
            </button>
            {dirty && (
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold text-white bg-[#1E73FF] rounded-lg hover:bg-[#1A65E0] transition-colors disabled:opacity-50">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save
              </button>
            )}
          </div>
        </div>

        {draft.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No availability windows set. Add a slot to get started.</p>
        ) : (
          <div className="space-y-3">
            {draft.map((w, idx) => (
              <div key={idx} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <select
                  value={w.dayOfWeek}
                  onChange={e => updateWindow(idx, 'dayOfWeek', Number(e.target.value))}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
                >
                  {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
                <select
                  value={w.startTime}
                  onChange={e => updateWindow(idx, 'startTime', e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
                >
                  {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
                <span className="text-sm text-gray-400">to</span>
                <select
                  value={w.endTime}
                  onChange={e => updateWindow(idx, 'endTime', e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
                >
                  {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
                <button onClick={() => removeWindow(idx)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-400 mt-2">Timezone: {tz}</p>
      </div>

      {/* Exceptions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Exceptions</h3>

        {/* Existing exceptions */}
        {exceptions.length > 0 && (
          <div className="space-y-2 mb-4">
            {exceptions.map(exc => (
              <div key={exc._id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                <div className="text-sm">
                  <span className="font-medium text-gray-900">
                    {new Date(exc.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                  {exc.isAvailable ? (
                    <span className="ml-2 text-green-600">Available {exc.startTime}–{exc.endTime}</span>
                  ) : (
                    <span className="ml-2 text-red-500">Unavailable</span>
                  )}
                  {exc.reason && <span className="ml-2 text-gray-400">— {exc.reason}</span>}
                </div>
                <button onClick={() => onDeleteException(exc._id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add exception form */}
        <div className="border border-gray-200 rounded-xl p-4 space-y-3">
          <p className="text-sm font-medium text-gray-700">Add Exception</p>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Date</label>
              <input
                type="date"
                value={excDate}
                onChange={e => setExcDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs text-gray-500 mb-1 cursor-pointer">
                <input type="checkbox" checked={excAvailable} onChange={e => setExcAvailable(e.target.checked)} className="rounded" />
                Override with custom hours
              </label>
            </div>
            {excAvailable && (
              <>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From</label>
                  <select value={excStart} onChange={e => setExcStart(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]">
                    {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To</label>
                  <select value={excEnd} onChange={e => setExcEnd(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]">
                    {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs text-gray-500 mb-1">Reason (optional)</label>
              <input
                type="text"
                value={excReason}
                onChange={e => setExcReason(e.target.value)}
                placeholder="e.g. Holiday"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
              />
            </div>
            <button
              onClick={handleAddException}
              disabled={!excDate || addingExc}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1E73FF] rounded-lg hover:bg-[#1A65E0] transition-colors disabled:opacity-50"
            >
              {addingExc ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
