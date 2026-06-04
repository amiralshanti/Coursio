'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Eye, EyeOff, GraduationCap, BookMarked } from 'lucide-react';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name cannot exceed 50 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/\d/, 'Must contain a number'),
  role: z.enum(['student', 'instructor']),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'student' },
  });
  const selectedRole = watch('role');

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authRegister(data.name, data.email, data.password, data.role);
      if (res?.wantsInstructor) {
        toast.success('Account created! Complete your instructor application.');
        router.push('/become-instructor');
      } else {
        toast.success('Account created! Please verify your email.');
        router.push('/verify-email');
      }
    } catch (err: any) {
      const resData = err.response?.data;
      const msg = resData?.error || resData?.errors?.[0]?.msg || 'Registration failed. Please try again.';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <span className="text-2xl font-bold text-gray-900 font-[var(--font-poppins)]">Coursio</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 mt-1">Start your learning journey today</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { value: 'student', label: 'Student', icon: GraduationCap, desc: 'I want to learn' },
              { value: 'instructor', label: 'Instructor', icon: BookMarked, desc: 'I want to teach' },
            ].map(({ value, label, icon: Icon, desc }) => (
              <button key={value} type="button" onClick={() => setValue('role', value as any)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${selectedRole === value ? 'border-[#1E73FF] bg-[#1E73FF]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                <Icon className={`w-5 h-5 mb-1 ${selectedRole === value ? 'text-[#1E73FF]' : 'text-gray-400'}`} />
                <p className="text-sm font-semibold text-gray-900">{label}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full name" placeholder="John Doe" error={errors.name?.message} {...register('name')} />
            <Input label="Email address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters" {...register('password')}
                  className={`w-full px-4 py-2.5 border rounded-full focus:outline-none focus:ring-2 focus:ring-[#1E73FF] pr-10 ${errors.password ? 'border-red-500' : 'border-gray-300'}`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>Create Account</Button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-4">
            By creating an account, you agree to our{' '}
            <Link href="#" className="text-[#1E73FF]">Terms</Link> and{' '}
            <Link href="#" className="text-[#1E73FF]">Privacy Policy</Link>
          </p>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link href="/login" className="text-[#1E73FF] hover:text-[#1A65E0] font-medium">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
