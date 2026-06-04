'use client';
import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, X, HelpCircle, Clock, CheckCircle } from 'lucide-react';

interface LessonLite { _id: string; title: string; section?: string; }
interface QuizManagerProps { courseId: string; lessons: LessonLite[]; }

type QField = { question: string; options: string[]; correctAnswer: number; explanation: string };

const emptyQuestion = (): QField => ({ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' });

export default function QuizManager({ courseId, lessons }: QuizManagerProps) {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // form state
  const [title, setTitle] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [timeLimit, setTimeLimit] = useState<number | ''>('');
  const [passingScore, setPassingScore] = useState(70);
  const [questions, setQuestions] = useState<QField[]>([emptyQuestion()]);

  const load = () => {
    api.get(`/quizzes/course/${courseId}`)
      .then(r => setQuizzes(r.data.data || []))
      .catch(() => setQuizzes([]));
  };
  useEffect(() => { if (courseId) load(); }, [courseId]);

  const lessonTitle = (id: string) => lessons.find(l => l._id === id)?.title || 'Standalone';

  const updateQuestion = (i: number, patch: Partial<QField>) =>
    setQuestions(qs => qs.map((q, idx) => idx === i ? { ...q, ...patch } : q));
  const updateOption = (qi: number, oi: number, val: string) =>
    setQuestions(qs => qs.map((q, idx) => idx === qi ? { ...q, options: q.options.map((o, j) => j === oi ? val : o) } : q));

  const reset = () => {
    setTitle(''); setLessonId(''); setTimeLimit(''); setPassingScore(70); setQuestions([emptyQuestion()]); setShowForm(false);
  };

  const save = async () => {
    if (!title.trim()) { toast.error('Quiz title is required'); return; }
    const clean = questions
      .filter(q => q.question.trim() && q.options.filter(o => o.trim()).length >= 2)
      .map(q => ({
        question: q.question.trim(),
        options: q.options.map(o => o.trim()).filter(Boolean),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation.trim(),
        points: 1,
      }));
    if (clean.length === 0) { toast.error('Add at least one question with 2+ options'); return; }
    // make sure correctAnswer index is valid after filtering empty options
    for (const q of clean) { if (q.correctAnswer >= q.options.length) q.correctAnswer = 0; }

    setSaving(true);
    try {
      await api.post(`/quizzes/course/${courseId}`, {
        title: title.trim(),
        lesson: lessonId || undefined,
        timeLimit: timeLimit === '' ? undefined : Number(timeLimit),
        passingScore: Number(passingScore),
        questions: clean,
      });
      toast.success('Quiz created');
      reset();
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to create quiz');
    } finally { setSaving(false); }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/quizzes/${id}`);
      setQuizzes(prev => prev.filter(q => q._id !== id));
      toast.success('Quiz deleted');
    } catch (e: any) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2"><HelpCircle className="w-5 h-5 text-[#1E73FF]" /> Quizzes ({quizzes.length})</h2>
          <p className="text-xs text-gray-500 mt-0.5">Add a quiz and choose which lesson it appears after.</p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 text-sm font-medium text-white bg-[#1E73FF] hover:bg-[#1A65E0] px-3 py-2 rounded-lg transition-colors">
            <Plus className="w-4 h-4" /> Add Quiz
          </button>
        )}
      </div>

      {/* Existing quizzes */}
      {quizzes.length > 0 && (
        <div className="space-y-2 mb-4">
          {quizzes.map(q => (
            <div key={q._id} className="flex items-center gap-3 border border-gray-100 rounded-lg px-4 py-3 bg-gray-50">
              <HelpCircle className="w-4 h-4 text-[#1E73FF] shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{q.title}</p>
                <p className="text-xs text-gray-500">
                  After: <span className="font-medium">{lessonTitle(q.lesson)}</span> · {q.questions?.length || 0} questions
                  {q.timeLimit ? ` · ${q.timeLimit} min` : ''} · pass {q.passingScore}%
                </p>
              </div>
              <button onClick={() => remove(q._id)} className="text-gray-400 hover:text-red-500 shrink-0"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}

      {/* Builder form */}
      {showForm && (
        <div className="border border-gray-200 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">New quiz</h3>
            <button onClick={reset} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">Quiz title</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Module 1 Check"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Show after lesson</label>
              <select value={lessonId} onChange={e => setLessonId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF] bg-white">
                <option value="">— End of course / standalone —</option>
                {lessons.map(l => <option key={l._id} value={l._id}>{l.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Time limit (min)</label>
                <input type="number" min={0} value={timeLimit} onChange={e => setTimeLimit(e.target.value === '' ? '' : Number(e.target.value))} placeholder="None"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Pass %</label>
                <input type="number" min={0} max={100} value={passingScore} onChange={e => setPassingScore(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            {questions.map((q, qi) => (
              <div key={qi} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500">Question {qi + 1}</span>
                  {questions.length > 1 && (
                    <button onClick={() => setQuestions(qs => qs.filter((_, i) => i !== qi))} className="text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  )}
                </div>
                <input value={q.question} onChange={e => updateQuestion(qi, { question: e.target.value })} placeholder="Question text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-[#1E73FF]" />
                <p className="text-xs text-gray-500 mb-1.5">Options (select the correct one)</p>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => (
                    <label key={oi} className="flex items-center gap-2">
                      <input type="radio" name={`correct-${qi}`} checked={q.correctAnswer === oi} onChange={() => updateQuestion(qi, { correctAnswer: oi })}
                        className="accent-[#1E73FF]" />
                      <input value={opt} onChange={e => updateOption(qi, oi, e.target.value)} placeholder={`Option ${oi + 1}`}
                        className={`flex-1 border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E73FF] ${q.correctAnswer === oi ? 'border-emerald-400 bg-emerald-50' : 'border-gray-300'}`} />
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={() => setQuestions(qs => [...qs, emptyQuestion()])}
              className="flex items-center gap-1.5 text-sm font-medium text-[#1E73FF] hover:text-[#1A65E0]">
              <Plus className="w-4 h-4" /> Add question
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button onClick={reset} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button onClick={save} disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1E73FF] hover:bg-[#1A65E0] rounded-lg disabled:opacity-50">
              <CheckCircle className="w-4 h-4" /> {saving ? 'Saving…' : 'Save quiz'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
