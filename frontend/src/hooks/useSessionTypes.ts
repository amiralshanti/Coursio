import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { SessionType } from '@/types';

export function useSessionTypes(instructorId?: string) {
  const [types, setTypes] = useState<SessionType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!instructorId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data } = await api.get(`/session-types/instructor/${instructorId}`);
      setTypes(data.data || []);
    } catch {
      setTypes([]);
    } finally {
      setLoading(false);
    }
  }, [instructorId]);

  useEffect(() => { fetch(); }, [fetch]);
  return { types, loading, refresh: fetch };
}

export function useMySessionTypes() {
  const [types, setTypes] = useState<SessionType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/session-types/me');
      setTypes(data.data || []);
    } catch {
      setTypes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (body: Partial<SessionType>) => {
    const { data } = await api.post('/session-types', body);
    await fetch();
    return data.data;
  };

  const update = async (id: string, body: Partial<SessionType>) => {
    const { data } = await api.patch(`/session-types/${id}`, body);
    await fetch();
    return data.data;
  };

  const remove = async (id: string) => {
    await api.delete(`/session-types/${id}`);
    await fetch();
  };

  return { types, loading, create, update, remove, refresh: fetch };
}
