'use client';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useInstructorGroupSessions } from '@/hooks/useInstructorBookings';
import { useMySessionTypes } from '@/hooks/useSessionTypes';
import { SessionType } from '@/types';
import { formatPrice } from '@/lib/utils';
import { Plus, X, Calendar, Clock, Users, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function GroupSessionsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { sessions, loading, create, cancel } = useInstructorGroupSessions();
  const { types } = useMySessionTypes();
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const groupTypes = types.filter(t => t.mode === 'group');

  if (!authLoading && (!user || (user.role !== 'instructor' && user.role !== 'admin'))) {
    router.push('/');
    return null;
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType || !scheduledAt) { toast.error('Select a session type and date/time'); return; }
    setSubmitting(true);
    try {
      await create({ sessionTypeId: selectedType, scheduledAt: new Date(scheduledAt).toISOString() });
      setShowModal(false);
      setSelectedType('');
      setScheduledAt('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this group session? All attendees will be refunded.')) return;
    await cancel(id);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Group Meetings</h1>
            <p className="text-sm text-gray-500 mt-1">Schedule and manage group meetings</p>
          </div>
          <button onClick={() => setShowModal(true)} disabled={groupTypes.length === 0} className="flex items-center gap-2 px-4 py-2.5 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50">
            <Plus className="w-4 h-4" /> New Meeting
          </button>
        </div>

        {groupTypes.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-sm text-yellow-700">
            Create a group meeting type first in <a href="/instructor/sessions/types" className="font-medium underline">Meeting Types</a>.
          </div>
        )}

        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No group meetings scheduled</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {sessions.map(session => {
              const st = typeof session.sessionType === 'object' ? session.sessionType as SessionType : null;
              const spotsLeft = session.maxParticipants - session.currentParticipants;
              const isPast = new Date(session.scheduledAt).getTime() + session.durationMinutes * 60000 < Date.now();
              return (
                <div key={session._id} className={`bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow ${session.status === 'cancelled' ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{st?.title || 'Group Meeting'}</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${session.status === 'cancelled' ? 'bg-red-50 text-red-600' : isPast ? 'bg-gray-100 text-gray-500' : 'bg-green-50 text-green-600'}`}>
                          {session.status === 'cancelled' ? 'Cancelled' : isPast ? 'Completed' : 'Upcoming'}
                        </span>
                      </div>
                    </div>
                    {session.status === 'scheduled' && !isPast && (
                      <button onClick={() => handleCancel(session._id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" />{formatDateTime(session.scheduledAt)}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-gray-400" />{session.durationMinutes} min</span>
                    <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-gray-400" />{session.currentParticipants}/{session.maxParticipants} booked</span>
                    {st && <span className="font-medium text-[#1E73FF]">{st.price === 0 ? 'Free' : formatPrice(st.price)}</span>}
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full">
                    <div className="h-full bg-[#1E73FF] rounded-full transition-all" style={{ width: `${(session.currentParticipants / session.maxParticipants) * 100}%` }} />
                  </div>
                  {session.meetLink && (
                    <a href={session.meetLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-[#1E73FF] hover:underline">
                      Meet link
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="h-1.5 bg-linear-to-r from-[#1E73FF] to-[#1656BF]" />
            <form onSubmit={handleCreate} className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-900">Schedule Group Meeting</h2>
                <button type="button" onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Type</label>
                  <select value={selectedType} onChange={e => setSelectedType(e.target.value)} required className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]">
                    <option value="">Select a type...</option>
                    {groupTypes.map(t => <option key={t._id} value={t._id}>{t.title} ({t.durationMinutes}min, {t.price === 0 ? 'Free' : formatPrice(t.price)})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                  <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} required min={new Date().toISOString().slice(0, 16)} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E73FF] rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50 flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
