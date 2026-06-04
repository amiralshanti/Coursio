'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { MailWarning } from 'lucide-react';

// Auth/verification pages render standalone — no site header/footer, full-screen.
const BARE_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];

function VerifyEmailBanner() {
  return (
    <div className="bg-amber-50 border-b border-amber-200">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-2 text-sm text-amber-800">
        <MailWarning className="w-4 h-4 shrink-0" />
        <span>Please verify your email to secure your account.</span>
        <Link href="/verify-email" className="font-semibold underline hover:text-amber-900">Verify now</Link>
      </div>
    </div>
  );
}

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const { user } = useAuth();
  const bare = BARE_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'));

  if (bare) {
    return <main className="min-h-screen">{children}</main>;
  }

  const needsVerify = !!user && (user as any).emailVerified === false;

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-16">
        {needsVerify && <VerifyEmailBanner />}
        {children}
      </main>
      <Footer />
    </>
  );
}
