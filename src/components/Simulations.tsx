import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Folder, FileText, ShieldAlert, Lock, Sparkles, Mail } from 'lucide-react';
import type { SimulationConfig } from '../../shared/types';
import { SpreadsheetLabSim, EmailComposerSim, CodeDebuggerSim, DesktopSandboxSim } from './AdvancedSimulators';
import { EscapeRoomSim, BossBattleSim } from './GameSimulators';

interface Props {
  config: SimulationConfig;
  completed: boolean;
  onComplete: () => void;
}

export const SimulationRunner: React.FC<Props> = ({ config, completed, onComplete }) => {
  return (
    <div className="hc-surface rounded-2xl border-2 border-teal-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
            <Sparkles className="h-3.5 w-3.5" /> Interactive Simulation
          </span>
          <h3 className="mt-1 text-lg font-bold text-slate-900">{config.title}</h3>
          <p className="text-sm text-slate-600">{config.instructions}</p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4" /> Simulation Complete
          </span>
        )}
      </div>

      {config.type === 'device-sorter' && <DeviceSorterSim data={config.data} onComplete={onComplete} />}
      {config.type === 'file-organizer' && <FileOrganizerSim data={config.data} onComplete={onComplete} />}
      {config.type === 'typing-practice' && <TypingPracticeSim data={config.data} onComplete={onComplete} />}
      {config.type === 'browser-inspector' && <BrowserInspectorSim data={config.data} onComplete={onComplete} />}
      {config.type === 'password-lab' && <PasswordLabSim data={config.data} onComplete={onComplete} />}
      {config.type === 'phishing-inspector' && <PhishingInspectorSim data={config.data} onComplete={onComplete} />}
      {config.type === 'document-editor' && <DocumentEditorSim data={config.data} onComplete={onComplete} />}
      {config.type === 'slide-builder' && <SlideBuilderSim data={config.data} onComplete={onComplete} />}
      {config.type === 'spreadsheet-lab' && <SpreadsheetLabSim data={config.data} onComplete={onComplete} />}
      {config.type === 'email-composer' && <EmailComposerSim data={config.data} onComplete={onComplete} />}
      {config.type === 'code-debugger' && <CodeDebuggerSim data={config.data} onComplete={onComplete} />}
      {config.type === 'desktop-sandbox' && <DesktopSandboxSim data={config.data} onComplete={onComplete} />}
      {config.type === 'escape-room' && <EscapeRoomSim data={config.data} onComplete={onComplete} />}
      {config.type === 'boss-battle' && <BossBattleSim data={config.data} onComplete={onComplete} />}
    </div>
  );
};

/* 1. DEVICE / CONCEPT SORTER */
const DeviceSorterSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const categories = (data.categories as string[]) || ['Category A', 'Category B'];
  const items = (data.items as Array<{ id: string; label: string; answer: string; feedback?: string; explanation?: string; reason?: string }>) || [];
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const correctCount = items.filter((it) => answers[it.id] === it.answer).length;
  const allCorrect = items.length > 0 && correctCount === items.length;

  const choose = (itemId: string, cat: string) => {
    const next = { ...answers, [itemId]: cat };
    setAnswers(next);
    if (items.length > 0 && items.every((it) => next[it.id] === it.answer)) {
      onComplete();
    }
  };

  return (
    <div className="space-y-3">
      {items.map((it) => {
        const picked = answers[it.id];
        const isCorrect = picked === it.answer;
        return (
          <div key={it.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold text-slate-900">{it.label}</span>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => choose(it.id, cat)}
                    aria-pressed={picked === cat}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      picked === cat
                        ? isCorrect
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-amber-600 bg-amber-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:bg-teal-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            {picked && (() => {
              const detail = it.feedback || it.explanation || it.reason || '';
              return (
                <p className={`mt-2 text-xs font-medium ${isCorrect ? 'text-emerald-800' : 'text-amber-800'}`}>
                  {isCorrect
                    ? detail
                      ? `Correct! ${detail}`
                      : `Correct! "${it.label}" belongs in ${it.answer}.`
                    : detail
                    ? `Not quite yet — try another option! Hint: ${detail}`
                    : 'Not quite yet — try another category!'}
                </p>
              );
            })()}
          </div>
        );
      })}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>
          Progress: <strong>{correctCount}</strong> / {items.length} matched correctly
        </span>
        <button
          type="button"
          onClick={() => setAnswers({})}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-600 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>
      {allCorrect && (
        <div className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          Great job! You sorted every item accurately.
        </div>
      )}
    </div>
  );
};

/* 2. INTERACTIVE FOLDER ORGANIZER */
const FileOrganizerSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const folders = (data.folders as Array<{ id: string; name: string }>) || [];
  const files = (data.files as Array<{ id: string; name: string; correctFolder: string }>) || [];
  const [selectedFileId, setSelectedFileId] = useState<string | null>(files[0]?.id || null);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('Select a file on the left, then click or tap its matching folder on the right.');

  const unplaced = files.filter((f) => !placements[f.id]);

  const placeInFolder = (folderId: string) => {
    if (!selectedFileId) return;
    const file = files.find((f) => f.id === selectedFileId);
    if (!file) return;
    if (file.correctFolder === folderId) {
      const next = { ...placements, [file.id]: folderId };
      setPlacements(next);
      const remaining = files.filter((f) => !next[f.id]);
      setSelectedFileId(remaining[0]?.id || null);
      const folderName = folders.find((fl) => fl.id === folderId)?.name || folderId;
      setFeedback(`Nice! Moved "${file.name}" into ${folderName}.`);
      if (remaining.length === 0) {
        onComplete();
      }
    } else {
      setFeedback(`Try again: look closely at "${file.name}" and its extension — another folder fits better!`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-900">{feedback}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Messy Desktop ({unplaced.length} left)</h4>
          <div className="space-y-2">
            {unplaced.length === 0 ? (
              <p className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                Desktop is spotless! Every file is neatly organized.
              </p>
            ) : (
              unplaced.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFileId(f.id)}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${
                    selectedFileId === f.id
                      ? 'border-teal-600 bg-teal-700 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-teal-400'
                  }`}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="break-all">{f.name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">Target Folders (Click/Tap to Move)</h4>
          {folders.map((folder) => {
            const inside = files.filter((f) => placements[f.id] === folder.id);
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => placeInFolder(folder.id)}
                disabled={!selectedFileId}
                className="flex w-full flex-col rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/60 p-3 text-left transition hover:border-amber-500 hover:bg-amber-50 disabled:opacity-60"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-bold text-amber-950">
                    <Folder className="h-4 w-4 text-amber-600" /> {folder.name}
                  </span>
                  <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold text-amber-950">
                    {inside.length} files
                  </span>
                </div>
                {inside.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {inside.map((f) => (
                      <li key={f.id}>✓ {f.name}</li>
                    ))}
                  </ul>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* 3. TYPING PRACTICE SIMULATOR */
const TypingPracticeSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const promptText = String(data.promptText || 'sad lad ask dad fall all');
  const targetAccuracy = Number(data.targetAccuracy || 80);
  const showKeys = Boolean(data.showOnScreenKeys);
  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);

  const stats = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === promptText[i]) correct++;
    }
    const accuracy = typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100);
    const elapsedMin = startTime ? Math.max(0.05, (Date.now() - startTime) / 60000) : 0.05;
    const wpm = typed.length > 0 ? Math.round(typed.length / 5 / elapsedMin) : 0;
    return { accuracy, wpm, done: typed.length >= promptText.length };
  }, [typed, promptText, startTime]);

  const handleChange = (val: string) => {
    if (!startTime && val.length > 0) setStartTime(Date.now());
    setTyped(val);
    if (val.length >= promptText.length) {
      let correct = 0;
      for (let i = 0; i < promptText.length; i++) {
        if (val[i] === promptText[i]) correct++;
      }
      const acc = Math.round((correct / promptText.length) * 100);
      if (acc >= targetAccuracy) onComplete();
    }
  };

  const homeKeys = ['a', 's', 'd', 'f', 'j', 'k', 'l', ' '];

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-lg tracking-wide text-slate-200">
        {promptText.split('').map((ch, idx) => {
          let cls = 'text-slate-400';
          if (idx < typed.length) {
            cls = typed[idx] === ch ? 'text-emerald-400 font-bold' : 'bg-rose-600/80 text-white rounded';
          } else if (idx === typed.length) {
            cls = 'underline decoration-amber-400 decoration-2 text-white';
          }
          return (
            <span key={idx} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      <input
        type="text"
        aria-label="Typing practice input"
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Start typing the line above..."
        className="w-full rounded-xl border-2 border-teal-300 px-4 py-3 font-mono text-base focus:border-teal-600 focus:outline-none"
      />

      {showKeys && (
        <div className="flex flex-wrap gap-1.5" aria-label="On-screen touch keyboard helper">
          {homeKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleChange(typed + k)}
              className="rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 font-mono text-sm font-bold text-slate-800 hover:bg-teal-100"
            >
              {k === ' ' ? 'SPACE' : k.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleChange(typed.slice(0, -1))}
            className="rounded-lg border border-slate-300 bg-amber-100 px-3 py-2 text-xs font-bold text-amber-950"
          >
            Backspace
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex gap-4">
          <span>
            Accuracy: <strong>{stats.accuracy}%</strong> (target {targetAccuracy}%+)
          </span>
          <span>
            Pace: <strong>{stats.wpm} WPM</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setTyped('');
            setStartTime(null);
          }}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-600 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Try Again
        </button>
      </div>
    </div>
  );
};

/* 4. BROWSER URL INSPECTOR */
const BrowserInspectorSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const urls = (data.urls as Array<{ id: string; url: string; verdict: 'safe' | 'suspicious'; reason: string }>) || [];
  const [picks, setPicks] = useState<Record<string, 'safe' | 'suspicious'>>({});

  const pick = (id: string, val: 'safe' | 'suspicious') => {
    const next = { ...picks, [id]: val };
    setPicks(next);
    if (urls.length > 0 && urls.every((u) => next[u.id] === u.verdict)) {
      onComplete();
    }
  };

  return (
    <div className="space-y-3">
      {urls.map((u) => {
        const chosen = picks[u.id];
        const ok = chosen === u.verdict;
        return (
          <div key={u.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="mb-2 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-800 break-all">
              <Lock className={`h-3.5 w-3.5 shrink-0 ${u.url.startsWith('https://') ? 'text-emerald-600' : 'text-rose-600'}`} />
              <span>{u.url}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => pick(u.id, 'safe')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  chosen === 'safe' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Official / Safe URL
              </button>
              <button
                type="button"
                onClick={() => pick(u.id, 'suspicious')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  chosen === 'suspicious' ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Suspicious Lookalike
              </button>
            </div>
            {chosen && (() => {
              const info =
                (u as { reason?: string; clue?: string; explanation?: string }).reason ||
                (u as { clue?: string }).clue ||
                (u as { explanation?: string }).explanation ||
                (u.verdict === 'safe'
                  ? 'This link uses a legitimate domain and safe structure.'
                  : 'Watch out for look-alike domains or unsafe link permissions.');
              return (
                <p className={`mt-2 text-xs font-medium ${ok ? 'text-emerald-800' : 'text-amber-800'}`}>
                  {ok ? `Spot on! ${info}` : `Look closer: ${info}`}
                </p>
              );
            })()}
          </div>
        );
      })}
    </div>
  );
};

/* 5. PASSPHRASE STRENGTH LAB */
const PasswordLabSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const [val, setVal] = useState('');
  const checks = {
    length: val.length >= 12,
    upper: /[A-Z]/.test(val),
    lower: /[a-z]/.test(val),
    number: /\d/.test(val),
    symbol: /[^A-Za-z0-9]/.test(val),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const label = score <= 2 ? 'Weak' : score <= 4 ? 'Getting Stronger' : 'Strong Passphrase!';

  const update = (next: string) => {
    setVal(next);
    const isStrong =
      next.length >= 12 && /[A-Z]/.test(next) && /[a-z]/.test(next) && /\d/.test(next) && /[^A-Za-z0-9]/.test(next);
    if (isStrong) onComplete();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => update(String(data.sampleWeak || 'chanda123'))}
          className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          Test Weak Example
        </button>
        <button
          type="button"
          onClick={() => update(String(data.sampleStrong || 'Baobab!River48Star'))}
          className="rounded-lg border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900 hover:bg-teal-100"
        >
          Test Strong Passphrase
        </button>
      </div>
      <input
        type="text"
        aria-label="Practice passphrase input (do not enter your real password)"
        value={val}
        onChange={(e) => update(e.target.value)}
        placeholder="Type a practice passphrase (never your real password)..."
        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm"
      />
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full transition-all ${
            score <= 2 ? 'bg-rose-500' : score <= 4 ? 'bg-amber-500' : 'bg-emerald-600'
          }`}
          style={{ width: `${(score / 5) * 100}%` }}
        />
      </div>
      <p className="text-sm font-bold text-slate-800">Rating: {label}</p>
      <ul className="grid gap-1 text-xs sm:grid-cols-2">
        <li className={checks.length ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
          {checks.length ? '✓' : '○'} 12 or more characters
        </li>
        <li className={checks.upper ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
          {checks.upper ? '✓' : '○'} Uppercase letter (A–Z)
        </li>
        <li className={checks.lower ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
          {checks.lower ? '✓' : '○'} Lowercase letter (a–z)
        </li>
        <li className={checks.number ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
          {checks.number ? '✓' : '○'} Number (0–9)
        </li>
        <li className={checks.symbol ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
          {checks.symbol ? '✓' : '○'} Symbol (!, @, #, -)
        </li>
      </ul>
    </div>
  );
};

/* 6. PHISHING INBOX INSPECTOR */
const PhishingInspectorSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const messages =
    (data.messages as Array<{
      id: string;
      sender: string;
      subject: string;
      body: string;
      verdict: 'safe' | 'phishing';
      reason: string;
    }>) || [];
  const [picks, setPicks] = useState<Record<string, 'safe' | 'phishing'>>({});

  const pick = (id: string, val: 'safe' | 'phishing') => {
    const next = { ...picks, [id]: val };
    setPicks(next);
    if (messages.length > 0 && messages.every((m) => next[m.id] === m.verdict)) {
      onComplete();
    }
  };

  return (
    <div className="space-y-3">
      {messages.map((m) => {
        const chosen = picks[m.id];
        const ok = chosen === m.verdict;
        return (
          <div key={m.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-1 flex items-center gap-2 text-xs text-slate-600">
              <Mail className="h-3.5 w-3.5" />
              <span className="font-mono font-semibold text-slate-800">{m.sender}</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{m.subject}</div>
            <p className="mt-1 text-xs text-slate-700">{m.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => pick(m.id, 'safe')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  chosen === 'safe' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Safe Message
              </button>
              <button
                type="button"
                onClick={() => pick(m.id, 'phishing')}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  chosen === 'phishing' ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" /> Phishing / Scam
              </button>
            </div>
            {chosen && (() => {
              const info =
                (m as { reason?: string; clue?: string; explanation?: string }).reason ||
                (m as { clue?: string }).clue ||
                (m as { explanation?: string }).explanation ||
                (m.verdict === 'safe'
                  ? 'This message comes from a trustworthy source with no scam red flags.'
                  : 'Watch out for urgency, misleading claims, or suspicious requests.');
              return (
                <p className={`mt-2 text-xs font-medium ${ok ? 'text-emerald-800' : 'text-amber-800'}`}>
                  {ok ? `Correct! ${info}` : `Check the red flags: ${info}`}
                </p>
              );
            })()}
          </div>
        );
      })}
    </div>
  );
};

/* 7. MINI DOCUMENT EDITOR */
const DocumentEditorSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const [title, setTitle] = useState(String(data.starterTitle || 'Community Clean-Up Day Notice'));
  const [body, setBody] = useState(String(data.starterBody || 'Join us this Saturday at 08:30 outside the community hall.'));
  const [bold, setBold] = useState(false);
  const [heading, setHeading] = useState(false);
  const [align, setAlign] = useState<'left' | 'center'>('left');

  const checkDone = (b: boolean, h: boolean) => {
    if (b && h && title.trim().length > 2 && body.trim().length > 5) {
      onComplete();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={heading}
          onClick={() => {
            const next = !heading;
            setHeading(next);
            checkDone(bold, next);
          }}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
            heading ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          Apply Large Heading
        </button>
        <button
          type="button"
          aria-pressed={bold}
          onClick={() => {
            const next = !bold;
            setBold(next);
            checkDone(next, heading);
          }}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
            bold ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          Bold Key Text
        </button>
        <button
          type="button"
          onClick={() => setAlign(align === 'left' ? 'center' : 'left')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
        >
          Align: {align === 'left' ? 'Left' : 'Center'}
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <input
            type="text"
            aria-label="Document title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
          />
          <textarea
            rows={4}
            aria-label="Document body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div
          className={`rounded-xl border border-slate-300 bg-white p-5 shadow-inner ${
            align === 'center' ? 'text-center' : 'text-left'
          }`}
        >
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Live Document Preview</div>
          <div className={`${heading ? 'text-xl font-extrabold text-teal-900' : 'text-sm text-slate-700'}`}>{title}</div>
          <p className={`mt-2 text-sm text-slate-800 ${bold ? 'font-bold' : 'font-normal'}`}>{body}</p>
        </div>
      </div>
    </div>
  );
};

/* 8. INTERACTIVE SLIDE BUILDER */
const SlideBuilderSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const starterBullets = (data.starterBullets as string[]) || ['Point 1', 'Point 2', 'Point 3'];
  const [title, setTitle] = useState(String(data.starterTitle || 'My Slide Title'));
  const [bulletsText, setBulletsText] = useState(starterBullets.join('\n'));
  const [theme, setTheme] = useState<'clean' | 'navy' | 'low-contrast'>('clean');

  const bullets = bulletsText
    .split('\n')
    .map((b) => b.trim())
    .filter(Boolean);

  const passesTitle = title.trim().length >= 3 && title.trim().split(/\s+/).length <= 8;
  const passesBullets = bullets.length >= 3 && bullets.length <= 5;
  const passesContrast = theme !== 'low-contrast';

  const handleConfirm = () => {
    if (passesTitle && passesBullets && passesContrast) {
      onComplete();
    }
  };

  const slideThemeClass =
    theme === 'navy'
      ? 'bg-slate-900 text-white border-slate-700'
      : theme === 'low-contrast'
      ? 'bg-yellow-50 text-yellow-300 border-yellow-200'
      : 'bg-white text-slate-900 border-slate-300';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">Slide Title (3–8 words)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="block text-xs font-bold text-slate-700">Bullet Points (one per line, aim for 3–5)</label>
          <textarea
            rows={4}
            value={bulletsText}
            onChange={(e) => setBulletsText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTheme('clean')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                theme === 'clean' ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white'
              }`}
            >
              Clean Light (High Contrast)
            </button>
            <button
              type="button"
              onClick={() => setTheme('navy')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                theme === 'navy' ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white'
              }`}
            >
              Deep Navy (High Contrast)
            </button>
            <button
              type="button"
              onClick={() => setTheme('low-contrast')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                theme === 'low-contrast' ? 'border-amber-600 bg-amber-600 text-white' : 'border-slate-300 bg-white'
              }`}
            >
              Test Low Contrast (Hard to Read)
            </button>
          </div>
        </div>

        <div className={`flex flex-col justify-center rounded-xl border-2 p-6 shadow-md ${slideThemeClass}`}>
          <h4 className="text-xl font-extrabold">{title || 'Slide Title'}</h4>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 text-xs">
        <div className="flex flex-wrap gap-3">
          <span className={passesTitle ? 'font-bold text-emerald-700' : 'text-amber-700'}>
            {passesTitle ? '✓' : '○'} Short Title
          </span>
          <span className={passesBullets ? 'font-bold text-emerald-700' : 'text-amber-700'}>
            {passesBullets ? '✓' : '○'} 3–5 Bullets
          </span>
          <span className={passesContrast ? 'font-bold text-emerald-700' : 'text-rose-700'}>
            {passesContrast ? '✓' : '✗'} High Contrast
          </span>
        </div>
        <button
          type="button"
          disabled={!(passesTitle && passesBullets && passesContrast)}
          onClick={handleConfirm}
          className="rounded-lg bg-teal-700 px-3.5 py-1.5 font-bold text-white hover:bg-teal-800 disabled:opacity-40"
        >
          Verify Slide Design
        </button>
      </div>
    </div>
  );
};
