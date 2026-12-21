import React, { useEffect, useState } from 'react';
import { Radio, Users, Play, SkipForward, Square, CheckCircle2, Sparkles } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { LessonItem, LiveSessionRecord, UserProfile } from '../../shared/types';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
  lessons: LessonItem[];
}

export const LiveClassroomMode: React.FC<Props> = ({ user, isGuest, lessons }) => {
  const [sessions, setSessions] = useState<LiveSessionRecord[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [lessonId, setLessonId] = useState(lessons[0]?.id || '');
  const [title, setTitle] = useState('Live Digital Skills Sprint');
  const [answerFeedback, setAnswerFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [toast, setToast] = useState('');

  const isStaff = user?.role === 'teacher' || user?.role === 'admin';

  const loadSessions = async () => {
    if (isGuest || !user) return;
    try {
      const res = await apiRequest<{ sessions: LiveSessionRecord[] }>('/api/live-sessions/active');
      setSessions(res.data.sessions);
      if (!activeSessionId && res.data.sessions[0]) {
        setActiveSessionId(res.data.sessions[0].id);
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadSessions();
    const id = window.setInterval(loadSessions, 8000);
    return () => window.clearInterval(id);
  }, [user, isGuest]);

  useEffect(() => {
    if (!lessonId && lessons[0]) setLessonId(lessons[0].id);
  }, [lessons, lessonId]);

  if (isGuest || !user) {
    return (
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
        Sign in to join or host a <strong>Live Classroom Mode</strong> session with real-time quiz pacing.
      </div>
    );
  }

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0] || null;
  const activeLesson = activeSession ? lessons.find((l) => l.id === activeSession.lessonId) : null;
  const currentQuestion = activeLesson?.content.quiz?.[activeSession?.currentQuestionIndex || 0];

  const launchSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ id: string; joinCode: string }>('/api/live-sessions', {
        method: 'POST',
        body: JSON.stringify({ lessonId, title }),
      });
      setActiveSessionId(res.data.id);
      setToast(`Live session launched! Share join code ${res.data.joinCode} with your class.`);
      await loadSessions();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to launch live session.');
    }
  };

  const advanceSession = async (nextIdx: number, status?: 'active' | 'ended') => {
    if (!activeSession) return;
    try {
      await apiRequest(`/api/live-sessions/${activeSession.id}/advance`, {
        method: 'PATCH',
        body: JSON.stringify({ currentQuestionIndex: nextIdx, status }),
      });
      setAnswerFeedback(null);
      await loadSessions();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to update session.');
    }
  };

  const submitAnswer = async (selectedIndex: number) => {
    if (!activeSession) return;
    try {
      const res = await apiRequest<{ isCorrect: boolean; explanation: string }>(
        `/api/live-sessions/${activeSession.id}/respond`,
        {
          method: 'POST',
          body: JSON.stringify({
            questionIndex: activeSession.currentQuestionIndex,
            selectedIndex,
          }),
        }
      );
      setAnswerFeedback({ correct: res.data.isCorrect, explanation: res.data.explanation });
      await loadSessions();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to submit answer.');
    }
  };

  return (
    <div className="space-y-6">
      {toast && <div className="rounded-xl bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-900">{toast}</div>}

      {/* Teacher Launch Panel */}
      {isStaff && (
        <form
          onSubmit={launchSession}
          className="hc-surface rounded-2xl border border-teal-200 bg-white p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Radio className="h-5 w-5 text-rose-600" /> Host a Live Classroom Session
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Session title"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            />
            <select
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Play className="h-4 w-4" /> Launch Live Session
            </button>
          </div>
        </form>
      )}

      {/* Active Live Session Stage */}
      {activeSession ? (
        <div className="hc-surface rounded-2xl border-2 border-indigo-200 bg-white p-6 shadow-md space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-0.5 text-[11px] font-extrabold text-rose-800">
                <Radio className="h-3.5 w-3.5 animate-pulse" /> LIVE NOW • Code: {activeSession.joinCode}
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">{activeSession.title}</h2>
              <p className="text-xs text-slate-500">
                Hosted by {activeSession.teacherName} • Lesson: {activeSession.lessonTitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="rounded-xl bg-indigo-50 px-3 py-2 text-center font-bold text-indigo-900">
                <Users className="mx-auto h-4 w-4" /> {activeSession.participantCount} Joined
              </div>
              <div className="rounded-xl bg-emerald-50 px-3 py-2 text-center font-bold text-emerald-900">
                <Sparkles className="mx-auto h-4 w-4" />{' '}
                {activeSession.totalResponses
                  ? Math.round((activeSession.correctCount / activeSession.totalResponses) * 100)
                  : 0}
                % Class Accuracy
              </div>
            </div>
          </div>

          {currentQuestion ? (
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                Live Question {activeSession.currentQuestionIndex + 1} of {activeLesson?.content.quiz.length}
              </div>
              <div className="text-lg font-extrabold text-slate-900">{currentQuestion.prompt}</div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => submitAnswer(idx)}
                    className="rounded-xl border-2 border-slate-200 bg-slate-50 p-4 text-left text-sm font-bold text-slate-800 transition hover:border-teal-500 hover:bg-teal-50"
                  >
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-700 text-xs text-white">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
              {answerFeedback && (
                <div
                  className={`rounded-xl p-3 text-xs font-semibold ${
                    answerFeedback.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  <CheckCircle2 className="mr-1 inline h-4 w-4" />
                  {answerFeedback.correct ? 'Spot on (+25 XP)! ' : 'Good try! '}
                  {answerFeedback.explanation}
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-slate-600">Waiting for teacher to advance to the next question...</div>
          )}

          {isStaff && (
            <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() =>
                  advanceSession(
                    Math.min(
                      (activeLesson?.content.quiz.length || 1) - 1,
                      activeSession.currentQuestionIndex + 1
                    )
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
              >
                <SkipForward className="h-4 w-4" /> Next Question
              </button>
              <button
                type="button"
                onClick={() => advanceSession(activeSession.currentQuestionIndex, 'ended')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                <Square className="h-3.5 w-3.5" /> End Live Session
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <Radio className="mx-auto h-8 w-8 text-slate-400" />
          <div className="text-sm font-bold text-slate-800">No Active Live Classroom Session Right Now</div>
          <p className="text-xs text-slate-500">
            When your teacher starts a live quiz or synchronized lab, it will appear here automatically.
          </p>
        </div>
      )}
    </div>
  );
};
