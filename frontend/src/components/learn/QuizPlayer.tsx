'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { X, Clock, CheckCircle, XCircle, Award, Loader2 } from 'lucide-react';

interface QuizPlayerProps {
  quizId: string;
  onClose: () => void;
  onComplete?: (result: { percentage: number; passed: boolean }) => void;
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60); const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function QuizPlayer({ quizId, onClose, onComplete }: QuizPlayerProps) {
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const startRef = useRef<number>(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    api.get(`/quizzes/${quizId}`)
      .then(r => {
        const q = r.data.data;
        setQuiz({ ...q, attemptsLeft: r.data.attemptsLeft });
        if (q.timeLimit) setTimeLeft(q.timeLimit * 60);
        startRef.current = Date.now();
      })
      .catch(e => setError(e.response?.data?.error || 'Could not load quiz'))
      .finally(() => setLoading(false));
  }, [quizId]);

  const submit = useCallback(async () => {
    if (submittedRef.current || !quiz) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const ordered = quiz.questions.map((_: any, i: number) => ({ selectedOption: answers[i] ?? -1 }));
      const timeTaken = Math.round((Date.now() - startRef.current) / 1000);
      const { data } = await api.post(`/quizzes/${quizId}/submit`, { answers: ordered, timeTaken });
      setResult(data.data);
      onComplete?.({ percentage: data.data.attempt.percentage, passed: data.data.attempt.passed });
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to submit');
      submittedRef.current = false;
    } finally { setSubmitting(false); }
  }, [quiz, answers, quizId]);

  // Countdown timer → auto-submit at 0
  useEffect(() => {
    if (timeLeft === null || result) return;
    if (timeLeft <= 0) { submit(); return; }
    const t = setTimeout(() => setTimeLeft(v => (v === null ? v : v - 1)), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, result, submit]);

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="min-w-0">
            <h2 className="font-semibold text-gray-900 truncate">{quiz?.title || 'Quiz'}</h2>
            {quiz && !result && <p className="text-xs text-gray-500">{quiz.questions?.length} questions · pass {quiz.passingScore}%</p>}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {timeLeft !== null && !result && (
              <span className={`flex items-center gap-1 text-sm font-semibold ${timeLeft < 30 ? 'text-red-600' : 'text-gray-700'}`}>
                <Clock className="w-4 h-4" /> {fmt(timeLeft)}
              </span>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="py-16 text-center"><Loader2 className="w-8 h-8 animate-spin text-[#1E73FF] mx-auto" /></div>
          ) : error ? (
            <div className="py-16 text-center text-gray-500">{error}</div>
          ) : result ? (
            /* ── Results ── */
            <div>
              <div className="text-center mb-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${result.attempt.passed ? 'bg-emerald-100' : 'bg-red-100'}`}>
                  {result.attempt.passed ? <Award className="w-8 h-8 text-emerald-600" /> : <XCircle className="w-8 h-8 text-red-600" />}
                </div>
                <h3 className={`text-2xl font-bold ${result.attempt.passed ? 'text-emerald-700' : 'text-red-600'}`}>
                  {result.attempt.percentage}%
                </h3>
                <p className="text-gray-600 mt-1">{result.attempt.passed ? 'Passed — well done!' : 'Not passed. Review and try again.'}</p>
              </div>
              <div className="space-y-3">
                {result.questions.map((q: any, i: number) => (
                  <div key={i} className={`rounded-xl border p-4 ${q.isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50'}`}>
                    <div className="flex items-start gap-2">
                      {q.isCorrect ? <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900">{q.question}</p>
                        <p className="text-xs text-gray-600 mt-1">Correct answer: <span className="font-medium">{q.options[q.correctAnswer]}</span></p>
                        {!q.isCorrect && q.yourAnswer >= 0 && q.options[q.yourAnswer] && (
                          <p className="text-xs text-red-600">Your answer: {q.options[q.yourAnswer]}</p>
                        )}
                        {q.explanation && <p className="text-xs text-gray-500 mt-1 italic">{q.explanation}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* ── Questions ── */
            <div className="space-y-6">
              {quiz.attemptsLeft != null && (
                <p className="text-xs text-gray-400">{quiz.attemptsLeft} attempt{quiz.attemptsLeft !== 1 ? 's' : ''} left</p>
              )}
              {quiz.questions.map((q: any, qi: number) => (
                <div key={qi}>
                  <p className="text-sm font-medium text-gray-900 mb-2">{qi + 1}. {q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt: string, oi: number) => (
                      <label key={oi} className={`flex items-center gap-2.5 border rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${answers[qi] === oi ? 'border-[#1E73FF] bg-[#1E73FF]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" name={`q-${qi}`} checked={answers[qi] === oi} onChange={() => setAnswers(a => ({ ...a, [qi]: oi }))} className="accent-[#1E73FF]" />
                        <span className="text-sm text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 shrink-0">
          {result ? (
            <button onClick={onClose} className="w-full py-2.5 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-xl transition-colors">Done</button>
          ) : !loading && !error ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-gray-500">{answeredCount}/{quiz.questions.length} answered</span>
              <button onClick={submit} disabled={submitting}
                className="px-6 py-2.5 bg-[#1E73FF] hover:bg-[#1A65E0] text-white font-semibold rounded-xl transition-colors disabled:opacity-50">
                {submitting ? 'Submitting…' : 'Submit quiz'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
