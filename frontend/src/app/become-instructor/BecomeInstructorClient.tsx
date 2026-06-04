'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { GraduationCap, UploadCloud, Clock, CheckCircle, XCircle, FileText } from 'lucide-react';

export default function BecomeInstructorPage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState<string>('none');
  const [appData, setAppData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api.get('/users/instructor-application')
      .then(r => {
        setAppData(r.data.data.application);
        setStatus(r.data.data.role === 'instructor' ? 'instructor' : (r.data.data.application?.status || 'none'));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (user) load();
  }, [user, authLoading]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { toast.error('Please attach a proof document'); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('proof', file);
      fd.append('message', message);
      await api.post('/users/instructor-application', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Application submitted! Our team will review it shortly.');
      setFile(null); setMessage('');
      load();
      refreshUser?.();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to submit application');
    } finally { setSubmitting(false); }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E73FF]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#1E73FF]/10 flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-7 h-7 text-[#1E73FF]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Become an Instructor</h1>
          <p className="text-gray-500 mt-2">Upload proof of your expertise. Our team reviews every application before granting instructor access.</p>
        </div>

        {/* Already an instructor */}
        {status === 'instructor' && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-900 mb-1">You&apos;re an instructor!</h2>
            <p className="text-gray-500 mb-5">Your application was approved. You can now create and manage courses.</p>
            <Link href="/instructor"><Button>Go to Instructor Dashboard</Button></Link>
          </div>
        )}

        {/* Pending */}
        {status === 'pending' && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <Clock className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Application under review</h2>
            <p className="text-gray-500 mb-2">We received your application{appData?.appliedAt ? ` on ${new Date(appData.appliedAt).toLocaleDateString()}` : ''}. You&apos;ll be notified once it&apos;s reviewed.</p>
            {appData?.proofUrl && (
              <a href={appData.proofUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-[#1E73FF] hover:underline mt-2">
                <FileText className="w-4 h-4" /> View submitted document
              </a>
            )}
          </div>
        )}

        {/* Rejected or none → show form */}
        {(status === 'none' || status === 'rejected') && (
          <form onSubmit={submit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
            {status === 'rejected' && (
              <div className="flex items-start gap-2 bg-red-50 text-red-700 rounded-xl p-3 text-sm">
                <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">Your previous application was not approved.</p>
                  {appData?.reviewNote && <p className="text-red-600/80 mt-0.5">{appData.reviewNote}</p>}
                  <p className="mt-1">You can submit a new application below.</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proof of expertise <span className="text-red-500">*</span></label>
              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:border-[#1E73FF] hover:bg-[#1E73FF]/5 transition-colors">
                <UploadCloud className="w-7 h-7 text-gray-400" />
                <span className="text-sm text-gray-600">{file ? file.name : 'Click to upload ID, certificate, CV or portfolio'}</span>
                <span className="text-xs text-gray-400">Image or PDF</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={e => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tell us about your background</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={4}
                placeholder="What do you teach? Share your experience, credentials, or links."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF] resize-none"
              />
            </div>

            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              Submit Application
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
