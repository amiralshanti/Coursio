import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { SessionBooking } from '@/types';

export function useBookings() {
  const [bookings, setBookings] = useState<SessionBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/session-bookings/me');
      setBookings(data.data || []);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const createBooking = async (body: {
    sessionTypeId: string;
    scheduledAt?: string;
    groupSessionId?: string;
    notes?: string;
  }): Promise<{ bookingId: string; approvalUrl?: string; meetLink?: string } | null> => {
    try {
      const { data } = await api.post('/session-bookings', body);
      if (data.data.approvalUrl) {
        // Paid — redirect to PayPal
        return { bookingId: data.data.bookingId, approvalUrl: data.data.approvalUrl };
      }
      // Free — already confirmed
      toast.success('Session booked!');
      await fetch();
      return { bookingId: data.data._id, meetLink: data.data.meetLink };
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Booking failed';
      toast.error(msg);
      return null;
    }
  };

  const capturePayment = async (bookingId: string, orderId: string): Promise<SessionBooking | null> => {
    try {
      const { data } = await api.post(`/session-bookings/${bookingId}/capture`, { orderId });
      toast.success('Payment confirmed! Session booked.');
      await fetch();
      return data.data;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Payment capture failed';
      toast.error(msg);
      return null;
    }
  };

  const cancelBooking = async (bookingId: string, reason?: string) => {
    try {
      const { data } = await api.patch(`/session-bookings/${bookingId}/cancel`, { reason });
      toast.success('Booking cancelled');
      await fetch();
      return data.data;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Cancellation failed';
      toast.error(msg);
      return null;
    }
  };

  return { bookings, loading, createBooking, capturePayment, cancelBooking, refresh: fetch };
}
