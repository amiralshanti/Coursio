'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Search, BookOpen } from 'lucide-react';

export default function VerifyLookupPage() {
  const router = useRouter();
  const [code, setCode] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim();
    if (c) router.push(`/verify/${encodeURIComponent(c)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-[#1E73FF] rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Coursio</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-[#1E73FF]/10 flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-7 h-7 text-[#1E73FF]" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Verify a Certificate</h1>
            <p className="text-gray-500 mt-2 text-sm">
              Enter the certificate code printed on the certificate to confirm it&apos;s authentic.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Certificate code</label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. A1B2C3D4E5F6"
                  className="w-full pl-10 pr-4 py-3 text-sm font-mono tracking-wider border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/30 focus:border-[#1E73FF]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={!code.trim()}
              className="w-full py-3 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Verify Certificate
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-5">
            You can find the code at the bottom of any Coursio certificate, or scan its QR code.
          </p>
        </div>
      </div>
    </div>
  );
}
