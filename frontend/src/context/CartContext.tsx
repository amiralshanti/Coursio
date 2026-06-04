'use client';
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Course } from '@/types';

const STORAGE_KEY = 'coursio_cart';

interface CartContextType {
  cart: Course[];
  addToCart: (course: Course) => void;
  removeFromCart: (courseId: string) => void;
  clearCart: () => void;
  isInCart: (courseId: string) => boolean;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Course[]>([]);
  const isHydrated = useRef(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Corrupted data — ignore
    }
    isHydrated.current = true;
  }, []);

  // Persist cart to localStorage on every change (after initial hydration)
  useEffect(() => {
    if (!isHydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Storage full or unavailable — ignore
    }
  }, [cart]);

  const addToCart = useCallback((course: Course) => {
    setCart(prev => prev.find(c => c._id === course._id) ? prev : [...prev, course]);
  }, []);

  const removeFromCart = useCallback((courseId: string) => {
    setCart(prev => prev.filter(c => c._id !== courseId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const isInCart = useCallback((courseId: string) => cart.some(c => c._id === courseId), [cart]);
  const total = cart.reduce((sum, c) => sum + (c.discountPrice || c.price), 0);
  const itemCount = cart.length;

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, isInCart, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
