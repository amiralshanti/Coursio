'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Certificate } from '@/types';
import { Award, Download, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import Card from '@/components/ui/Card';

export default function CertificatesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!user) return;
    api.get('/certificates/my').then(r => { setCertificates(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, [user, authLoading]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Certificates</h1>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-40 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : certificates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map(cert => (
              <Card key={cert._id} padding>
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center shrink-0">
                    <Award className="w-7 h-7 text-yellow-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{cert.courseTitle}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">Issued {formatDate(cert.issuedAt)}</p>
                    <p className="text-xs text-gray-400 font-mono mt-1">ID: {cert.certificateId}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  {cert.pdfUrl && (
                    <a href={cert.pdfUrl} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm font-medium text-[#1E73FF] hover:text-[#1A65E0] bg-[#1E73FF]/5 hover:bg-[#1E73FF]/10 px-3 py-2 rounded-lg transition-colors flex-1 justify-center">
                      <Download className="w-4 h-4" /> Download
                    </a>
                  )}
                  {cert.verificationUrl && (
                    <a href={cert.verificationUrl} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors flex-1 justify-center">
                      <ExternalLink className="w-4 h-4" /> Verify
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No certificates yet</h3>
            <p className="text-gray-500">Complete a course to earn your first certificate</p>
          </div>
        )}
      </div>
    </div>
  );
}
