import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { SessionBooking, GroupSession } from '@/types';

export function useInstructorBookings() {
  const [bookings, setBookings] = useState<SessionBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/session-bookings/me/instructor');
      setBookings(data.data || []);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const addNotes = async (bookingId: string, notes: string) => {
    try {
      await api.patch(`/session-bookings/${bookingId}/notes`, { notes });
      await fetch();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to save notes';
      toast.error(msg);
    }
  };

  return { bookings, loading, addNotes, refresh: fetch };
}

export function useInstructorGroupSessions() {
  const [sessions, setSessions] = useState<GroupSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/group-sessions/me');
      setSessions(data.data || []);
    } catch {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (body: { sessionTypeId: string; scheduledAt: string }) => {
    try {
      const { data } = await api.post('/group-sessions', body);
      toast.success('Group session created');
      await fetch();
      return data.data;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create session';
      toast.error(msg);
      return null;
    }
  };

  const cancel = async (id: string) => {
    try {
      await api.delete(`/group-sessions/${id}`);
      toast.success('Group session cancelled');
      await fetch();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to cancel session';
      toast.error(msg);
    }
  };

  return { sessions, loading, create, cancel, refresh: fetch };
}
