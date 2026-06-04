'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionTypes } from '@/hooks/useSessionTypes';
import { useAvailableSlots } from '@/hooks/useAvailability';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { User, SessionType, AvailabilitySlot, GroupSession } from '@/types';
import SessionTypeCard from '@/components/booking/SessionTypeCard';
import SlotPicker from '@/components/booking/SlotPicker';
import BookingConfirmModal from '@/components/booking/BookingConfirmModal';
import GroupSessionCard from '@/components/booking/GroupSessionCard';
import { ArrowLeft, Video, Users } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function BookInstructorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { types, loading: typesLoading } = useSessionTypes(id);
  const { createBooking } = useBookings();

  const [instructor, setInstructor] = useState<Partial<User> | null>(null);
  const [tab, setTab] = useState<'one_on_one' | 'group'>('one_on_one');
  const [selectedType, setSelectedType] = useState<SessionType | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [groupSessions, setGroupSessions] = useState<GroupSession[]>([]);
  const [groupLoading, setGroupLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Fetch instructor info
  useEffect(() => {
    if (!id) return;
    api.get(`/users/${id}`).then(r => setInstructor(r.data.data)).catch(() => {});
  }, [id]);

  // Fetch group sessions
  useEffect(() => {
    if (!id) return;
    setGroupLoading(true);
    api.get(`/group-sessions/instructor/${id}`)
      .then(r => setGroupSessions(r.data.data || []))
      .catch(() => setGroupSessions([]))
      .finally(() => setGroupLoading(false));
  }, [id]);

  const oneOnOneTypes = types.filter(t => t.mode === 'one_on_one');
  const groupTypes = types.filter(t => t.mode === 'group');

  const handleSelectType = (st: SessionType) => {
    setSelectedType(st);
    setSelectedSlot(null);
  };

  const handleConfirmBooking = async (notes: string) => {
    if (!user) { router.push('/login'); return; }
    if (!selectedType) return;
    setBookingLoading(true);
    try {
      const result = await createBooking({
        sessionTypeId: selectedType._id,
        scheduledAt: selectedSlot?.start,
        notes: notes || undefined,
      });
      if (result?.approvalUrl) {
        window.location.href = result.approvalUrl;
      } else if (result?.bookingId) {
        router.push(`/bookings/${result.bookingId}/success`);
      }
    } finally {
      setBookingLoading(false);
      setShowConfirm(false);
    }
  };

  const handleBookGroup = async (session: GroupSession) => {
    if (!user) { router.push('/login'); return; }
    const st = typeof session.sessionType === 'object' ? session.sessionType as SessionType : null;
    if (!st) return;
    const result = await createBooking({
      sessionTypeId: st._id,
      groupSessionId: session._id,
    });
    if (result?.approvalUrl) {
      window.location.href = result.approvalUrl;
    } else if (result?.bookingId) {
      router.push(`/bookings/${result.bookingId}/success`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Book a Meeting{instructor?.name ? ` with ${instructor.name}` : ''}
          </h1>
          {instructor?.bio && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{instructor.bio}</p>}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('one_on_one')} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${tab === 'one_on_one' ? 'bg-[#1E73FF] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            <Video className="w-4 h-4" /> 1-on-1
          </button>
          <button onClick={() => setTab('group')} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${tab === 'group' ? 'bg-[#1E73FF] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            <Users className="w-4 h-4" /> Group
          </button>
        </div>

        {typesLoading ? (
          <div className="grid gap-4">
            {[1, 2].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : tab === 'one_on_one' ? (
          <div className="space-y-6">
            {/* Step 1: Choose session type */}
            <div>
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">1. Choose Meeting Type</h2>
              {oneOnOneTypes.length === 0 ? (
                <p className="text-sm text-gray-400">This instructor has no 1-on-1 meetings available.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {oneOnOneTypes.map(st => (
                    <SessionTypeCard key={st._id} sessionType={st} selected={selectedType?._id === st._id} onSelect={() => handleSelectType(st)} />
                  ))}
                </div>
              )}
            </div>

            {/* Step 2: Pick a time slot */}
            {selectedType && (
              <div>
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">2. Pick a Time</h2>
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <SlotPicker
                    instructorId={id}
                    sessionTypeId={selectedType._id}
                    onSelect={setSelectedSlot}
                    selectedSlot={selectedSlot}
                  />
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {selectedType && selectedSlot && (
              <div className="flex justify-end">
                <button
                  onClick={() => setShowConfirm(true)}
                  className="px-6 py-3 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors"
                >
                  Continue to Confirm
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Group Meetings */
          <div>
            {groupLoading ? (
              <div className="grid gap-4">
                {[1, 2].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
              </div>
            ) : groupSessions.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No upcoming group meetings</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {groupSessions.map(session => (
                  <GroupSessionCard key={session._id} session={session} onBook={() => handleBookGroup(session)} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      {showConfirm && selectedType && instructor && (
        <BookingConfirmModal
          sessionType={selectedType}
          slot={selectedSlot}
          instructor={instructor}
          onConfirm={handleConfirmBooking}
          onClose={() => setShowConfirm(false)}
          loading={bookingLoading}
        />
      )}
    </div>
  );
}
