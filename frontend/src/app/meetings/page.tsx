'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatPrice } from '@/lib/utils';
import { Video, Users, Clock, Calendar, ArrowRight, Radio, CreditCard, X, CheckCircle } from 'lucide-react';
import { GroupSession, SessionType, User } from '@/types';

export default function BrowseMeetingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [meetings, setMeetings] = useState<GroupSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [payFor, setPayFor] = useState<GroupSession | null>(null);
  const [bookedMap, setBookedMap] = useState<Record<string, { id: string; status: string }>>({});

  // Know which sessions the current user has already booked (to show "Booked" + details)
  useEffect(() => {
    if (!user) { setBookedMap({}); return; }
    api.get('/session-bookings/me')
      .then(r => {
        const m: Record<string, { id: string; status: string }> = {};
        (r.data.data || []).forEach((b: any) => {
          const gid = typeof b.groupSessionId === 'object' ? b.groupSessionId?._id : b.groupSessionId;
          if (gid && ['pending_payment', 'confirmed', 'completed'].includes(b.status)) {
            m[gid] = { id: b._id, status: b.status };
          }
        });
        setBookedMap(m);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    api.get('/group-sessions/browse')
      .then(r => setMeetings(r.data.data || []))
      .catch(() => setMeetings([]))
      .finally(() => setLoading(false));
  }, []);

  const handleBook = async (meeting: GroupSession, method: 'paypal' | 'stripe' = 'paypal') => {
    if (!user) {
      router.push('/login');
      return;
    }

    const st = typeof meeting.sessionType === 'object' ? meeting.sessionType as SessionType : null;
    if (!st) return;

    setBookingId(meeting._id);
    try {
      const { data } = await api.post('/session-bookings', {
        sessionTypeId: st._id,
        groupSessionId: meeting._id,
        method,
      });

      const url = data.data.url || data.data.approvalUrl; // stripe: url, paypal: approvalUrl
      if (url) {
        // Paid — redirect to the chosen checkout
        window.location.href = url;
      } else {
        // Free — booked instantly
        toast.success('Booked! Check your email for the meeting link.');
        router.push(`/bookings/${data.data._id || data.data.bookingId}/success`);
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to book';
      toast.error(msg);
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero header */}
      <div className="bg-[#0F172A] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E73FF] bg-[#1E73FF]/10 px-3 py-1 rounded-full mb-4">
            <Radio className="w-3.5 h-3.5" /> Live sessions
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Live Meetings with Instructors</h1>
          <p className="text-gray-300 mt-3 max-w-xl">
            Join interactive group sessions, ask questions in real time, and learn directly from the experts.
          </p>
          {!loading && meetings.length > 0 && (
            <p className="text-sm text-gray-400 mt-4">{meetings.length} upcoming session{meetings.length !== 1 ? 's' : ''}</p>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />)}
          </div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="w-16 h-16 rounded-2xl bg-[#1E73FF]/10 flex items-center justify-center mx-auto mb-4">
              <Video className="w-8 h-8 text-[#1E73FF]" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No meetings scheduled yet</h3>
            <p className="text-sm text-gray-500">Check back soon — instructors host new live sessions regularly.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {meetings.map(meeting => {
              const st = typeof meeting.sessionType === 'object' ? meeting.sessionType as SessionType : null;
              const instructor = typeof meeting.instructor === 'object' ? meeting.instructor as User : null;
              const spotsLeft = meeting.maxParticipants - meeting.currentParticipants;
              const fillPct = Math.min(100, Math.round((meeting.currentParticipants / meeting.maxParticipants) * 100));
              const almostFull = spotsLeft <= 3 && spotsLeft > 0;
              const isBooking = bookingId === meeting._id;
              const date = new Date(meeting.scheduledAt);
              const isFree = (st?.price || 0) === 0;
              const myBooking = bookedMap[meeting._id];

              return (
                <div key={meeting._id} className="group bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
                  {/* Accent + date + price */}
                  <div className="relative p-5 pb-4 bg-linear-to-br from-[#1E73FF]/5 to-transparent border-b border-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-white border border-gray-100 shadow-sm shrink-0">
                        <div className="text-center leading-none">
                          <div className="text-[10px] font-bold uppercase text-[#1E73FF]">{date.toLocaleDateString('en-US', { month: 'short' })}</div>
                          <div className="text-xl font-bold text-gray-900">{date.getDate()}</div>
                        </div>
                      </div>
                      {myBooking ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full text-emerald-700 bg-emerald-50">
                          <CheckCircle className="w-3.5 h-3.5" /> Booked
                        </span>
                      ) : (
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isFree ? 'text-emerald-700 bg-emerald-50' : 'text-[#1E73FF] bg-[#1E73FF]/10'}`}>
                          {isFree ? 'Free' : formatPrice(st?.price || 0)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 pt-4 flex flex-col flex-1">
                    {/* Title */}
                    <h3 className="font-semibold text-gray-900 text-lg leading-snug mb-1">{st?.title || 'Live Meeting'}</h3>
                    {st?.description && (
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{st.description}</p>
                    )}

                    {/* Instructor */}
                    {instructor && (
                      <div className="flex items-center gap-2 mb-4">
                        {instructor.avatar ? (
                          <img src={instructor.avatar} alt={instructor.name} className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-linear-to-br from-[#1E73FF] to-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                            {instructor.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="text-xs text-gray-500">with <span className="font-medium text-gray-700">{instructor.name}</span></span>
                      </div>
                    )}

                    {/* Meta */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-500 mb-4">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-gray-400" />{date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="flex items-center gap-1.5"><Video className="w-3.5 h-3.5 text-gray-400" />{meeting.durationMinutes} min</span>
                    </div>

                    {/* Spots progress */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="flex items-center gap-1 text-gray-500"><Users className="w-3.5 h-3.5" />{meeting.currentParticipants}/{meeting.maxParticipants} joined</span>
                        <span className={`font-semibold ${almostFull ? 'text-amber-600' : spotsLeft === 0 ? 'text-red-500' : 'text-gray-400'}`}>
                          {spotsLeft === 0 ? 'Full' : `${spotsLeft} left`}
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${almostFull ? 'bg-amber-500' : 'bg-[#1E73FF]'}`} style={{ width: `${fillPct}%` }} />
                      </div>
                    </div>

                    {/* Book / Booked */}
                    {myBooking ? (
                      <Link
                        href={`/bookings/${myBooking.id}/success`}
                        className="mt-auto w-full flex items-center justify-center gap-1.5 px-5 py-2.5 border border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold rounded-xl hover:bg-emerald-100 transition-colors text-sm"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {myBooking.status === 'pending_payment' ? 'Finish payment' : 'View details'}
                      </Link>
                    ) : (
                      <button
                        onClick={() => isFree ? handleBook(meeting, 'paypal') : setPayFor(meeting)}
                        disabled={isBooking || spotsLeft === 0}
                        className="mt-auto w-full flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {isBooking ? 'Booking…' : spotsLeft === 0 ? 'Fully booked' : (
                          <>{isFree ? 'Join Free' : 'Book Now'} <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment method modal — shown after "Book Now" for paid sessions */}
      {payFor && (() => {
        const st = typeof payFor.sessionType === 'object' ? payFor.sessionType as SessionType : null;
        const booking = bookingId === payFor._id;
        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !booking && setPayFor(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-900">Choose payment method</h3>
                <button onClick={() => !booking && setPayFor(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <p className="text-sm text-gray-500 mb-5">{st?.title} · <span className="font-semibold text-gray-900">{formatPrice(st?.price || 0)}</span></p>
              <div className="space-y-2.5">
                <button onClick={() => handleBook(payFor, 'paypal')} disabled={booking}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50">
                  {booking ? 'Redirecting…' : 'Pay with PayPal'}
                </button>
                <button onClick={() => handleBook(payFor, 'stripe')} disabled={booking}
                  className="w-full flex items-center justify-center gap-2 py-3 border border-gray-300 hover:border-[#1E73FF] hover:bg-gray-50 text-gray-800 font-semibold rounded-xl transition-colors disabled:opacity-50">
                  <CreditCard className="w-4 h-4" /> Pay with Card
                </button>
              </div>
              <p className="text-[11px] text-gray-400 text-center mt-4">Secure checkout · test mode</p>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
