import React, { useEffect, useState } from 'react';
import { Sparkles, Send, Bookmark, NotebookPen, Globe, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { AppLocale, LearningPathId, LessonItem } from '../../shared/types';
import { getLocalePack } from '../i18n/translations';
import { RichText } from './RichText';

interface Props {
  lesson: LessonItem;
  learningPath: LearningPathId;
  locale: AppLocale;
  isGuest: boolean;
  isBookmarked: boolean;
  initialNote: string;
  onToggleBookmark: () => void;
  onSaveNote: (content: string) => Promise<void>;
}

interface CoachMessage {
  role: 'learner' | 'coach';
  text: string;
}

export const StudyCoachDrawer: React.FC<Props> = ({
  lesson,
  learningPath,
  locale,
  isGuest,
  isBookmarked,
  initialNote,
  onToggleBookmark,
  onSaveNote,
}) => {
  const [tab, setTab] = useState<'coach' | 'notes' | 'glossary'>('coach');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      role: 'coach',
      text: `Hi! I'm **Sparky**, your Socratic Study Coach for "${lesson.title}". Ask me to explain an idea in simpler words, give a real-life example, or nudge you through a tricky step!`,
    },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>([
    'Explain this lesson in simpler words',
    'Give me a real-life example',
    'Give me a gentle hint for the lab',
  ]);
  const [asking, setAsking] = useState(false);
  const [noteDraft, setNoteDraft] = useState(initialNote);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  useEffect(() => {
    setNoteDraft(initialNote);
  }, [initialNote, lesson.id]);

  const askCoach = async (promptText: string) => {
    const q = promptText.trim();
    if (!q) return;
    setMessages((prev) => [...prev, { role: 'learner', text: q }]);
    setQuestion('');
    setAsking(true);
    try {
      if (isGuest) {
        const cleanExp = (lesson.content.explanation[0] || lesson.summary).replace(/\*\*/g, '');
        setMessages((prev) => [
          ...prev,
          {
            role: 'coach',
            text: `Here's a quick coach tip for **${lesson.title}**: ${cleanExp} Try step 1 of the interactive lab to see it in action!`,
          },
        ]);
      } else {
        const res = await apiRequest<{ reply: string; suggestions: string[] }>('/api/tutor/ask', {
          method: 'POST',
          body: JSON.stringify({ lessonId: lesson.id, question: q, learningPath }),
        });
        setMessages((prev) => [...prev, { role: 'coach', text: res.data.reply }]);
        if (res.data.suggestions?.length) setSuggestions(res.data.suggestions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'coach',
          text: `Offline Coach Tip: Focus on the lesson goal — "${lesson.content.objective}" — and try the interactive simulation step by step.`,
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const handleSaveNote = async () => {
    await onSaveNote(noteDraft);
    setNoteSavedMsg('Saved!');
    setTimeout(() => setNoteSavedMsg(''), 2500);
  };

  const localePack = getLocalePack(locale);

  return (
    <section className="hc-surface rounded-2xl border border-teal-200 bg-white p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('coach')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === 'coach' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" /> Sparky Study Coach
          </button>
          <button
            type="button"
            onClick={() => setTab('notes')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === 'notes' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <NotebookPen className="h-3.5 w-3.5" /> My Study Notes
          </button>
          <button
            type="button"
            onClick={() => setTab('glossary')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === 'glossary' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Globe className="h-3.5 w-3.5" /> {localePack.label} Glossary
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleBookmark}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            isBookmarked
              ? 'border-amber-400 bg-amber-50 text-amber-900'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-600' : ''}`} />
          {isBookmarked ? 'Bookmarked' : 'Bookmark Lesson'}
        </button>
      </div>

      {tab === 'coach' && (
        <div className="space-y-3">
          <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl bg-slate-50 p-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === 'coach'
                    ? 'border border-teal-100 bg-white text-slate-800'
                    : 'ml-8 bg-teal-700 font-semibold text-white'
                }`}
              >
                <RichText text={m.text} />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={asking}
                onClick={() => askCoach(s)}
                className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-900 hover:bg-teal-100"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askCoach(question);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask Sparky for a hint or simpler explanation..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Ask
            </button>
          </form>
        </div>
      )}

      {tab === 'notes' && (
        <div className="space-y-2.5">
          <textarea
            rows={4}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Write your key takeaways, shortcuts, or questions for this lesson..."
            className="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              {isGuest ? 'Sign in to sync your study notes across devices.' : 'Synced securely to your DigiSpark profile.'}
            </span>
            <div className="flex items-center gap-2">
              {noteSavedMsg && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {noteSavedMsg}
                </span>
              )}
              <button
                type="button"
                disabled={isGuest}
                onClick={handleSaveNote}
                className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                Save Study Note
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'glossary' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(localePack.glossaryTerms).map(([term, def]) => (
            <div key={term} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs font-extrabold text-teal-800">{term}</div>
              <div className="mt-0.5 text-xs text-slate-700">{def}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
