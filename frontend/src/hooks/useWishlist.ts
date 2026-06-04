'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { WishlistItem } from '@/types';
import { useAuth } from '@/context/AuthContext';

export function useWishlist() {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = useCallback(async () => {
    if (!user) { setItems([]); setLoading(false); return; }
    try {
      const { data } = await api.get('/wishlist/my');
      setItems(data.data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const toggle = useCallback(async (courseId: string) => {
    if (!user) return false;
    try {
      const { data } = await api.post(`/wishlist/${courseId}`);
      await fetchWishlist();
      return data.data.wishlisted;
    } catch {
      return false;
    }
  }, [user, fetchWishlist]);

  const remove = useCallback(async (courseId: string) => {
    if (!user) return;
    try {
      await api.delete(`/wishlist/${courseId}`);
      setItems(prev => prev.filter(i => i.course._id !== courseId));
    } catch {
      // silently ignore — item remains in list
    }
  }, [user]);

  const isWishlisted = useCallback((courseId: string) => {
    return items.some(i => i.course._id === courseId);
  }, [items]);

  return { items, loading, toggle, remove, isWishlisted, refresh: fetchWishlist };
}

export function useWishlistStatus(courseId: string) {
  const { user } = useAuth();
  const [wishlisted, setWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !courseId) return;
    api.get(`/wishlist/${courseId}`)
      .then(({ data }) => setWishlisted(data.data.wishlisted))
      .catch(() => {});
  }, [user, courseId]);

  const toggle = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.post(`/wishlist/${courseId}`);
      setWishlisted(data.data.wishlisted);
    } catch {
      // revert optimistic state on error
    } finally {
      setLoading(false);
    }
  }, [user, courseId]);

  return { wishlisted, loading, toggle };
}
