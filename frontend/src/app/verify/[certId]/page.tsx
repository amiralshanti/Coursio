'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { CheckCircle, XCircle, Award, BookOpen } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function VerifyCertificatePage() {
  const { certId } = useParams<{ certId: string }>();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/certificates/verify/${certId}`)
      .then(r => { setResult(r.data); setLoading(false); })
      .catch(() => { setResult({ valid: false }); setLoading(false); });
  }, [certId]);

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
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Certificate Verification</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-[#1E73FF] border-t-transparent rounded-full mx-auto" />
              <p className="text-gray-500 mt-4">Verifying certificate...</p>
            </div>
          ) : result?.valid ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-green-700 mb-6">Certificate Valid</h2>

              <div className="bg-gray-50 rounded-xl p-5 text-left space-y-3">
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-yellow-500 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Certificate ID</p>
                    <p className="text-sm font-semibold text-gray-900 font-mono">{certId}</p>
                  </div>
                </div>
                <hr className="border-gray-200" />
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Student Name</p>
                  <p className="text-sm font-semibold text-gray-900">{result.data?.studentName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Course Completed</p>
                  <p className="text-sm font-semibold text-gray-900">{result.data?.courseTitle}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Instructor</p>
                  <p className="text-sm font-semibold text-gray-900">{result.data?.instructorName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Issue Date</p>
                  <p className="text-sm font-semibold text-gray-900">{result.data?.issuedAt ? formatDate(result.data.issuedAt) : 'N/A'}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-xl font-bold text-red-600 mb-2">Certificate Not Found</h2>
              <p className="text-gray-500 text-sm">The certificate ID <span className="font-mono font-semibold">{certId}</span> could not be verified. It may be invalid or expired.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
