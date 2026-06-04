'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

// Module-level cache so all CourseCards share a single /enrollments/my fetch per session.
let cache: Set<string> | null = null;
let inflight: Promise<Set<string>> | null = null;

function fetchIds(): Promise<Set<string>> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = api.get('/enrollments/my')
      .then(({ data }) => {
        const ids = (data.data || [])
          .map((e: any) => (typeof e.course === 'object' ? e.course?._id : e.course))
          .filter(Boolean);
        cache = new Set<string>(ids);
        return cache;
      })
      .catch(() => new Set<string>())
      .finally(() => { inflight = null; });
  }
  return inflight;
}

// Call after enrolling/purchasing so cards refresh their state.
export function clearEnrolledCache() { cache = null; }

export function useEnrolledCourseIds(): Set<string> {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<string>>(cache || new Set());

  useEffect(() => {
    let active = true;
    if (!user) { cache = null; setIds(new Set()); return; }
    fetchIds().then(s => { if (active) setIds(s); });
    return () => { active = false; };
  }, [user]);

  return ids;
}
