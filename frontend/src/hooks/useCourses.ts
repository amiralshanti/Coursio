import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Course, ApiResponse } from '@/types';

interface CourseFilters {
  category?: string;
  level?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  q?: string;
}

export function useCourses(filters: CourseFilters = {}) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 });

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => { if (v !== undefined && v !== '') params.set(k, String(v)); });
        const endpoint = filters.q ? `/courses/search?${params}` : `/courses?${params}`;
        const { data } = await api.get<ApiResponse<Course[]>>(endpoint);
        setCourses(data.data);
        if (data.pagination) setPagination(data.pagination);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  // Use primitive values as deps — avoids JSON.stringify on every render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.level, filters.minPrice, filters.maxPrice, filters.sort, filters.page, filters.limit, filters.q]);

  return { courses, loading, error, pagination };
}

export function useFeaturedCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/courses/featured')
      .then(({ data }) => { setCourses(data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return { courses, loading };
}

export function useCourse(slug: string) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    api.get(`/courses/${slug}`)
      .then(({ data }) => { setCourse(data.data); setLoading(false); })
      .catch(err => { setError(err.response?.data?.error || 'Not found'); setLoading(false); });
  }, [slug]);

  return { course, loading, error };
}
