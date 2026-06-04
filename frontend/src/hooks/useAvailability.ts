import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { AvailabilitySlot, AvailabilityWindow, AvailabilityExceptionData } from '@/types';

export function useAvailableSlots(instructorId: string, date: string, sessionTypeId: string) {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!instructorId || !date || !sessionTypeId) { setSlots([]); return; }
    setLoading(true);
    try {
      const { data } = await api.get('/availability/slots', {
        params: { instructorId, date, sessionTypeId },
      });
      setSlots(data.data || []);
    } catch {
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, [instructorId, date, sessionTypeId]);

  useEffect(() => { fetch(); }, [fetch]);
  return { slots, loading, refresh: fetch };
}

export function useMyAvailability() {
  const [schedule, setSchedule] = useState<AvailabilityWindow[]>([]);
  const [exceptions, setExceptions] = useState<AvailabilityExceptionData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [schedRes, excRes] = await Promise.all([
        api.get('/availability/me'),
        api.get('/availability/me/exceptions'),
      ]);
      setSchedule(schedRes.data.data || []);
      setExceptions(excRes.data.data || []);
    } catch {
      setSchedule([]);
      setExceptions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const saveSchedule = async (items: Omit<AvailabilityWindow, '_id'>[]) => {
    const { data } = await api.put('/availability/me', { schedule: items });
    setSchedule(data.data || []);
    return data.data;
  };

  const addException = async (exc: Omit<AvailabilityExceptionData, '_id'>) => {
    const { data } = await api.post('/availability/me/exceptions', exc);
    await fetchAll();
    return data.data;
  };

  const deleteException = async (id: string) => {
    await api.delete(`/availability/me/exceptions/${id}`);
    setExceptions(prev => prev.filter(e => e._id !== id));
  };

  return { schedule, exceptions, loading, saveSchedule, addException, deleteException, refresh: fetchAll };
}
