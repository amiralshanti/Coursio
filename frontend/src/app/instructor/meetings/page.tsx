'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatPrice } from '@/lib/utils';
import { Plus, X, Trash2, Video, Users, Clock, Calendar, ExternalLink } from 'lucide-react';
import { GroupSession, SessionType } from '@/types';

export default function InstructorMeetingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [meetings, setMeetings] = useState<GroupSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [price, setPrice] = useState(0);
  const [maxParticipants, setMaxParticipants] = useState(10);

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/group-sessions/me');
      setMeetings(data.data || []);
    } catch {
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && (!user || (user.role !== 'instructor' && user.role !== 'admin'))) {
      router.push('/');
      return;
    }
    if (user) fetchMeetings();
  }, [user, authLoading]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !time) {
      toast.error('Please fill in title, date, and time');
      return;
    }

    setCreating(true);
    try {
      const scheduledAt = new Date(`${date}T${time}`).toISOString();
      await api.post('/group-sessions/quick', {
        title: title.trim(),
        description: description.trim(),
        scheduledAt,
        durationMinutes: duration,
        price,
        maxParticipants,
      });
      toast.success('Meeting created!');
      setShowModal(false);
      resetForm();
      await fetchMeetings();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create meeting';
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this meeting? Students will be refunded.')) return;
    try {
      await api.delete(`/group-sessions/${id}`);
      toast.success('Meeting cancelled');
      await fetchMeetings();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to cancel';
      toast.error(msg);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate('');
    setTime('');
    setDuration(60);
    setPrice(0);
    setMaxParticipants(10);
  };

  // Min date = today
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Meetings</h1>
            <p className="text-sm text-gray-500 mt-1">Create meetings and let students book them</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors"
          >
            <Plus className="w-4 h-4" /> New Meeting
          </button>
        </div>

        {/* Meetings List */}
        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <Video className="w-14 h-14 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No meetings yet</h3>
            <p className="text-sm text-gray-400 mb-6">Create your first meeting and students can book it</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-2.5 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors"
            >
              Create Meeting
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {meetings.map(meeting => {
              const st = typeof meeting.sessionType === 'object' ? meeting.sessionType as SessionType : null;
              const isPast = new Date(meeting.scheduledAt).getTime() + meeting.durationMinutes * 60000 < Date.now();
              const isCancelled = meeting.status === 'cancelled';

              return (
                <div
                  key={meeting._id}
                  className={`bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow ${isCancelled || isPast ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900 text-lg">{st?.title || meeting._id}</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          isCancelled ? 'bg-red-50 text-red-600' :
                          isPast ? 'bg-gray-100 text-gray-500' :
                          'bg-green-50 text-green-600'
                        }`}>
                          {isCancelled ? 'Cancelled' : isPast ? 'Completed' : 'Upcoming'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(meeting.scheduledAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(meeting.scheduledAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} · {meeting.durationMinutes}min
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {meeting.currentParticipants}/{meeting.maxParticipants} booked
                        </span>
                        <span className="font-medium text-[#1E73FF]">
                          {st?.price === 0 ? 'Free' : formatPrice(st?.price || 0)}
                        </span>
                      </div>

                      {meeting.meetLink && !isCancelled && !isPast && (
                        <a
                          href={meeting.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-3 text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Join Meet
                        </a>
                      )}
                    </div>

                    {!isCancelled && !isPast && (
                      <button
                        onClick={() => handleCancel(meeting._id)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        title="Cancel meeting"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Meeting Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Create Meeting</h2>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. JavaScript Q&A Session"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="What will this meeting cover?"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    min={today}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
                  <input
                    type="time"
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                  <select
                    value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none"
                  >
                    {[15, 30, 45, 60, 90, 120].map(m => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={e => setPrice(Math.max(0, Number(e.target.value)))}
                    min={0}
                    step={0.01}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Students</label>
                  <input
                    type="number"
                    value={maxParticipants}
                    onChange={e => setMaxParticipants(Math.max(1, Number(e.target.value)))}
                    min={1}
                    max={50}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] outline-none"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-400">
                {price === 0 ? 'Students can join for free' : `Students pay ${formatPrice(price)} to join`} · Google Meet link will be auto-generated
              </p>

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Meeting'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
