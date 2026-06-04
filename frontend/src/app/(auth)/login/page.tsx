'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  // Once authenticated (after login, or if an already-logged-in user lands here),
  // leave the login page — go to where they were headed, otherwise the home page.
  useEffect(() => {
    if (loading || !user) return;
    const redirect = typeof window !== 'undefined' ? localStorage.getItem('redirectAfterLogin') : null;
    if (redirect) localStorage.removeItem('redirectAfterLogin');
    router.replace(redirect || '/');
  }, [user, loading, router]);

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      toast.success('Welcome back!');
      // Redirect is handled by the effect above once auth state updates.
    } catch (err: any) {
      const resData = err.response?.data;
      const msg = resData?.error || resData?.errors?.[0]?.msg || 'Invalid email or password';
      toast.error(msg);
    }
  };

  // Don't flash the form to an already-authenticated user while redirecting
  if (!loading && user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-5">
            <span className="text-3xl font-bold text-gray-900">Coursio</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 mt-1.5">Sign in to continue learning</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="Email address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Password</label>
                <Link href="/forgot-password" className="text-xs text-[#1E73FF] hover:text-[#1A65E0]">Forgot password?</Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Your password"
                  {...register('password')}
                  className={`w-full px-4 py-2.5 border rounded-full focus:outline-none focus:ring-2 focus:ring-[#1E73FF] pr-10 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>Sign in</Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-[#1E73FF] hover:text-[#1A65E0] font-medium">Create one free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
