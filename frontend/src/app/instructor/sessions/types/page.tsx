'use client';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useMySessionTypes } from '@/hooks/useSessionTypes';
import { SessionType } from '@/types';
import { formatPrice } from '@/lib/utils';
import { Plus, Edit, Trash2, X, Clock, Users, Video, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type FormData = {
  title: string;
  description: string;
  mode: 'one_on_one' | 'group';
  durationMinutes: number;
  price: number;
  maxParticipants: number;
};

const emptyForm: FormData = { title: '', description: '', mode: 'one_on_one', durationMinutes: 60, price: 0, maxParticipants: 1 };

export default function SessionTypesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { types, loading, create, update, remove } = useMySessionTypes();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && (!user || (user.role !== 'instructor' && user.role !== 'admin'))) {
    router.push('/');
    return null;
  }

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (st: SessionType) => {
    setEditingId(st._id);
    setForm({
      title: st.title,
      description: st.description || '',
      mode: st.mode,
      durationMinutes: st.durationMinutes,
      price: st.price,
      maxParticipants: st.maxParticipants || 1,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSubmitting(true);
    try {
      if (editingId) {
        await update(editingId, form);
        toast.success('Meeting type updated');
      } else {
        await create(form);
        toast.success('Meeting type created');
      }
      setShowModal(false);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Something went wrong';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this session type?')) return;
    try {
      await remove(id);
      toast.success('Meeting type removed');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to delete';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Meeting Types</h1>
            <p className="text-sm text-gray-500 mt-1">Manage the types of meetings you offer</p>
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors">
            <Plus className="w-4 h-4" /> New Type
          </button>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : types.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <Video className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No session types yet</p>
            <button onClick={openCreate} className="px-5 py-2.5 bg-[#1E73FF] text-white font-semibold rounded-xl hover:bg-[#1A65E0] transition-colors">
              Create Your First Meeting Type
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {types.map(st => (
              <div key={st._id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900 text-lg">{st.title}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${st.mode === 'one_on_one' ? 'bg-blue-50 text-[#1E73FF]' : 'bg-purple-50 text-purple-600'}`}>
                        {st.mode === 'one_on_one' ? '1-on-1' : 'Group'}
                      </span>
                      {!st.isActive && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Inactive</span>}
                    </div>
                    {st.description && <p className="text-sm text-gray-500 mb-3">{st.description}</p>}
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-gray-400" /> {st.durationMinutes} min
                      </span>
                      <span className="flex items-center gap-1.5">
                        {st.mode === 'group' && <><Users className="w-4 h-4 text-gray-400" /> Up to {st.maxParticipants}</>}
                      </span>
                      <span className="font-semibold text-[#1E73FF]">
                        {st.price === 0 ? 'Free' : formatPrice(st.price)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button onClick={() => openEdit(st)} className="p-2 text-gray-400 hover:text-[#1E73FF] transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(st._id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="h-1.5 bg-linear-to-r from-[#1E73FF] to-[#1656BF]" />
            <form onSubmit={handleSubmit} className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-900">{editingId ? 'Edit' : 'New'} Meeting Type</h2>
                <button type="button" onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mode</label>
                    <select value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value as 'one_on_one' | 'group', maxParticipants: e.target.value === 'one_on_one' ? 1 : f.maxParticipants }))} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]">
                      <option value="one_on_one">1-on-1</option>
                      <option value="group">Group</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                    <input type="number" min={15} step={15} value={form.durationMinutes} onChange={e => setForm(f => ({ ...f, durationMinutes: +e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                    <input type="number" min={0} step={0.01} value={form.price} onChange={e => setForm(f => ({ ...f, price: +e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]" />
                  </div>
                  {form.mode === 'group' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                      <input type="number" min={2} max={100} value={form.maxParticipants} onChange={e => setForm(f => ({ ...f, maxParticipants: +e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]" />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E73FF] rounded-xl hover:bg-[#1A65E0] transition-colors disabled:opacity-50 flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
