import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Bookmark, BookOpen, Clock, Sparkles } from 'lucide-react';
import type { LessonItem, ModuleItem } from '../../shared/types';

interface Props {
  open: boolean;
  onClose: () => void;
  lessons: LessonItem[];
  modules: ModuleItem[];
  bookmarkedIds: Set<string>;
  onSelectLesson: (lesson: LessonItem) => void;
  placeholder?: string;
}

export const GlobalSearchModal: React.FC<Props> = ({
  open,
  onClose,
  lessons,
  modules,
  bookmarkedIds,
  onSelectLesson,
  placeholder = 'Search 51 lessons, skills, or glossary terms...',
}) => {
  const [query, setQuery] = useState('');
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const moduleById = useMemo(() => new Map(modules.map((m) => [m.id, m])), [modules]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lessons
      .filter((l) => {
        if (onlyBookmarks && !bookmarkedIds.has(l.id)) return false;
        if (!q) return true;
        const modTitle = moduleById.get(l.moduleId)?.title.toLowerCase() || '';
        const glossaryText = (l.content.glossary || []).map((g) => `${g.term} ${g.definition}`).join(' ').toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          modTitle.includes(q) ||
          l.skills.some((s) => s.toLowerCase().includes(q)) ||
          glossaryText.includes(q)
        );
      })
      .slice(0, 18);
  }, [lessons, query, onlyBookmarks, bookmarkedIds, moduleById]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global lesson search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-16 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="hc-surface w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-5 w-5 text-teal-700" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-slate-900 outline-none"
          />
          <button
            type="button"
            onClick={() => setOnlyBookmarks((b) => !b)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
              onlyBookmarks
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" /> Saved ({bookmarkedIds.size})
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching lessons found. Try searching for "phishing", "spreadsheet", "AI", or "keyboard".
            </div>
          ) : (
            results.map((lesson) => {
              const mod = moduleById.get(lesson.moduleId);
              const isSaved = bookmarkedIds.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    onSelectLesson(lesson);
                    onClose();
                  }}
                  className="flex w-full items-start justify-between gap-3 rounded-xl border border-transparent p-3 text-left transition hover:border-teal-200 hover:bg-teal-50/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 shrink-0 text-teal-700" />
                      <span className="truncate text-sm font-bold text-slate-900">{lesson.title}</span>
                      {isSaved && <Bookmark className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" />}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">{lesson.summary}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-semibold">
                        <Sparkles className="h-3 w-3 text-teal-600" /> {mod?.title || 'Module'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {lesson.durationMinutes} min
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>Tip: Press Ctrl + K anytime to jump to a lesson</span>
          <span>{results.length} shown</span>
        </div>
      </div>
    </div>
  );
};
