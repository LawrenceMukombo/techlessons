import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Play,
  Paperclip,
  Send,
  Search,
  Trash2,
  Minimize2,
  Maximize2,
  CheckCircle2,
  RotateCcw,
  FileText,
} from 'lucide-react';

/* 9. INTERACTIVE SPREADSHEET FORMULA LAB */
export const SpreadsheetLabSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const title = String(data.title || 'Everyday Budget Sheet');
  const initialRows = (data.rows as Array<{ item: string; amount: number }>) || [
    { item: 'Books', amount: 45 },
    { item: 'Pens', amount: 25 },
    { item: 'Transport', amount: 80 },
    { item: 'Lunch', amount: 50 },
  ];
  const targetFormula = String(data.targetFormula || '=SUM(B2:B5)').toUpperCase();
  const [rows, setRows] = useState(initialRows);
  const [formula, setFormula] = useState('');
  const [feedback, setFeedback] = useState(`Type ${targetFormula} in cell B6 (or tap Quick Formula) to calculate live!`);

  const computed = useMemo(() => {
    const clean = formula.trim().toUpperCase().replace(/\s+/g, '');
    const nums = rows.map((r) => Number(r.amount) || 0);
    if (clean === '=SUM(B2:B5)') return { ok: true, value: nums.reduce((a, b) => a + b, 0) };
    if (clean === '=AVERAGE(B2:B5)') return { ok: true, value: Math.round((nums.reduce((a, b) => a + b, 0) / Math.max(1, nums.length)) * 10) / 10 };
    if (clean === '=MAX(B2:B5)') return { ok: true, value: Math.max(...nums) };
    if (clean === '=MIN(B2:B5)') return { ok: true, value: Math.min(...nums) };
    return { ok: false, value: null };
  }, [formula, rows]);

  const applyFormula = (val: string) => {
    setFormula(val);
    const clean = val.trim().toUpperCase().replace(/\s+/g, '');
    if (clean === targetFormula.replace(/\s+/g, '')) {
      setFeedback(`Spot on! ${targetFormula} calculated automatically — try editing any number above to see it update live!`);
      onComplete();
    } else if (clean.startsWith('=')) {
      setFeedback(`Good start with "=" — aim for ${targetFormula} in cell B6.`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-700">{title}</span>
        <button
          type="button"
          onClick={() => applyFormula(targetFormula)}
          className="rounded-lg border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100"
        >
          Insert Quick Formula: {targetFormula}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="w-10 border-b border-r border-slate-300 px-2 py-1.5 text-center">#</th>
              <th className="border-b border-r border-slate-300 px-3 py-1.5">A (Item)</th>
              <th className="border-b border-slate-300 px-3 py-1.5">B (Value)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-teal-50/70 font-bold text-teal-950">
              <td className="border-b border-r border-slate-300 px-2 py-1.5 text-center">1</td>
              <td className="border-b border-r border-slate-300 px-3 py-1.5">Description</td>
              <td className="border-b border-slate-300 px-3 py-1.5">Amount / Score</td>
            </tr>
            {rows.map((r, idx) => (
              <tr key={idx}>
                <td className="border-b border-r border-slate-200 bg-slate-50 px-2 py-1.5 text-center text-slate-500">
                  {idx + 2}
                </td>
                <td className="border-b border-r border-slate-200 px-3 py-1.5 font-sans font-medium text-slate-800">{r.item}</td>
                <td className="border-b border-slate-200 px-2 py-1">
                  <input
                    type="number"
                    aria-label={`Cell B${idx + 2} for ${r.item}`}
                    value={r.amount}
                    onChange={(e) => {
                      const next = rows.map((row, i) => (i === idx ? { ...row, amount: Number(e.target.value) } : row));
                      setRows(next);
                    }}
                    className="w-28 rounded border border-slate-300 px-2 py-1 text-xs font-bold text-slate-900"
                  />
                </td>
              </tr>
            ))}
            <tr className="bg-amber-50/80">
              <td className="border-r border-slate-300 px-2 py-2 text-center font-bold text-amber-900">6</td>
              <td className="border-r border-slate-300 px-3 py-2 font-sans font-extrabold text-amber-950">Result (Cell B6)</td>
              <td className="px-2 py-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    aria-label="Formula input for cell B6"
                    value={formula}
                    onChange={(e) => applyFormula(e.target.value)}
                    placeholder={targetFormula}
                    className="w-44 rounded border-2 border-teal-500 bg-white px-2.5 py-1 text-xs font-bold text-teal-950"
                  />
                  {computed.ok && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-sans text-xs font-extrabold text-emerald-900">
                      = {computed.value}
                    </span>
                  )}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs font-medium text-teal-900">{feedback}</p>
    </div>
  );
};

/* 10. INTERACTIVE POLITE EMAIL & ATTACHMENT COMPOSER */
export const EmailComposerSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const defaultTo = String(data.defaultTo || 'teacher@school.edu.zm');
  const attachments = (data.attachments as Array<{ id: string; name: string; safe: boolean }>) || [
    { id: 'a1', name: 'Homework.pdf', safe: true },
    { id: 'a2', name: 'mystery_installer.exe', safe: false },
  ];
  const [to, setTo] = useState(defaultTo);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('Dear Ms. Banda,\n\nPlease find my ICT assignment attached as a PDF.\n\nKind regards,');
  const [attachedId, setAttachedId] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = attachments.find((a) => a.id === attachedId);
    if (!to.includes('@')) {
      setStatus('Please enter a valid email address containing "@".');
      return;
    }
    if (subject.trim().length < 6) {
      setStatus('Write a clear Subject line (at least 6 characters, e.g. "Grade 7 ICT Essay").');
      return;
    }
    if (!chosen) {
      setStatus('Please choose the safe attachment to include.');
      return;
    }
    if (!chosen.safe) {
      setStatus(`Warning! "${chosen.name}" is a risky executable file. Remove it and pick the safe .pdf instead.`);
      return;
    }
    setStatus(`✓ Polite email sent cleanly with safe attachment "${chosen.name}"!`);
    onComplete();
  };

  return (
    <form onSubmit={handleSend} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">To:</label>
          <input
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">Subject (Clear & Specific):</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Grade 7 ICT Essay — Chanda"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-slate-700">Message Body:</label>
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
          <Paperclip className="h-3.5 w-3.5" /> Choose Safe Attachment:
        </div>
        <div className="flex flex-wrap gap-2">
          {attachments.map((att) => (
            <button
              key={att.id}
              type="button"
              onClick={() => setAttachedId(att.id)}
              aria-pressed={attachedId === att.id}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                attachedId === att.id
                  ? att.safe
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-rose-600 bg-rose-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-teal-400'
              }`}
            >
              📎 {att.name}
            </button>
          ))}
        </div>
      </div>

      {status && (
        <p className={`text-xs font-bold ${status.startsWith('✓') ? 'text-emerald-800' : 'text-amber-900'}`}>{status}</p>
      )}

      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
      >
        <Send className="h-3.5 w-3.5" /> Send Practice Email
      </button>
    </form>
  );
};

/* 11. VISUAL COMPUTATIONAL THINKING & CODE DEBUGGER LAB */
export const CodeDebuggerSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const scenario = String(data.scenario || 'Put the algorithm blocks in the exact right order:');
  const initialOrder = (data.initialOrder as Array<{ id: string; text: string }>) || [];
  const correctOrderIds = (data.correctOrderIds as string[]) || [];
  const [blocks, setBlocks] = useState(initialOrder);
  const [runLog, setRunLog] = useState<string>('');

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setBlocks(copy);
  };

  const runAlgorithm = () => {
    const currentIds = blocks.map((b) => b.id);
    const isExact = currentIds.length === correctOrderIds.length && currentIds.every((id, i) => id === correctOrderIds[i]);
    if (isExact) {
      setRunLog('✓ Algorithm executed cleanly with 0 bugs! Every step ran in the right logical sequence.');
      onComplete();
    } else {
      const firstMismatch = currentIds.findIndex((id, i) => id !== correctOrderIds[i]);
      setRunLog(`⚠ Bug detected around Step ${firstMismatch + 1}! Check which action must happen earlier.`);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs font-bold text-slate-700">{scenario}</p>
      <div className="space-y-2">
        {blocks.map((b, idx) => (
          <div
            key={b.id}
            className="flex items-center justify-between gap-2 rounded-xl border-2 border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-700 font-mono text-white">
                {idx + 1}
              </span>
              <span>{b.text}</span>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label={`Move "${b.text}" up`}
                disabled={idx === 0}
                onClick={() => move(idx, -1)}
                className="rounded border border-indigo-300 bg-white p-1.5 text-indigo-800 hover:bg-indigo-100 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Move "${b.text}" down`}
                disabled={idx === blocks.length - 1}
                onClick={() => move(idx, 1)}
                className="rounded border border-indigo-300 bg-white p-1.5 text-indigo-800 hover:bg-indigo-100 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={runAlgorithm}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
        >
          <Play className="h-3.5 w-3.5" /> Run Algorithm
        </button>
        <button
          type="button"
          onClick={() => {
            setBlocks(initialOrder);
            setRunLog('');
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Blocks
        </button>
      </div>
      {runLog && (
        <div
          className={`rounded-lg p-3 text-xs font-bold ${
            runLog.startsWith('✓') ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
          }`}
        >
          {runLog}
        </div>
      )}
    </div>
  );
};

/* 12. INTERACTIVE MINI DESKTOP SANDBOX */
export const DesktopSandboxSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const deletedFile = String(data.deletedFile || 'Grade8_Essay_Final.docx');
  const searchTarget = String(data.searchTarget || 'Timetable').toLowerCase();

  const [notesState, setNotesState] = useState<'open' | 'minimized' | 'maximized'>('open');
  const [didMinimize, setDidMinimize] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [didSearch, setDidSearch] = useState(false);
  const [trashOpen, setTrashOpen] = useState(false);
  const [restored, setRestored] = useState(false);

  const checkAll = (m: boolean, s: boolean, r: boolean) => {
    if (m && s && r) onComplete();
  };

  return (
    <div className="space-y-3">
      {/* Task checklist */}
      <div className="flex flex-wrap gap-2 text-xs font-bold">
        <span className={`rounded-full px-2.5 py-1 ${didMinimize ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-600'}`}>
          {didMinimize ? '✓' : '1.'} Minimize Notes Window
        </span>
        <span className={`rounded-full px-2.5 py-1 ${didSearch ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-600'}`}>
          {didSearch ? '✓' : '2.'} Search "{String(data.searchTarget || 'Timetable')}"
        </span>
        <span className={`rounded-full px-2.5 py-1 ${restored ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-600'}`}>
          {restored ? '✓' : '3.'} Restore File from Trash
        </span>
      </div>

      {/* Virtual Desktop Surface */}
      <div className="overflow-hidden rounded-xl border-2 border-slate-700 bg-gradient-to-br from-teal-900 to-slate-900 text-white shadow-lg">
        <div className="grid min-h-[210px] gap-3 p-4 md:grid-cols-12">
          {/* Desktop Icons */}
          <div className="flex flex-row gap-2 md:col-span-3 md:flex-col">
            <button
              type="button"
              onClick={() => setNotesState('open')}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20"
            >
              <FileText className="h-4 w-4 text-amber-300" /> Notes App
            </button>
            <button
              type="button"
              onClick={() => setTrashOpen((v) => !v)}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20"
            >
              <Trash2 className="h-4 w-4 text-rose-300" /> Recycle Bin ({restored ? 0 : 1})
            </button>
          </div>

          {/* Open Windows */}
          <div className="space-y-3 md:col-span-9">
            {notesState !== 'minimized' && (
              <div className="rounded-lg border border-slate-300 bg-white text-slate-900 shadow">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold">
                  <span>Notes — School Summary</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label="Minimize Notes window"
                      onClick={() => {
                        setNotesState('minimized');
                        setDidMinimize(true);
                        checkAll(true, didSearch, restored);
                      }}
                      className="rounded bg-amber-200 p-1 text-amber-950 hover:bg-amber-300"
                    >
                      <Minimize2 className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Maximize Notes window"
                      onClick={() => setNotesState(notesState === 'maximized' ? 'open' : 'maximized')}
                      className="rounded bg-slate-200 p-1 text-slate-800"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="p-3 text-xs text-slate-700">
                  Tip: Click the yellow Minimize icon (—) to tuck this window onto the taskbar without closing it!
                </div>
              </div>
            )}

            {trashOpen && (
              <div className="rounded-lg border border-rose-300 bg-white p-3 text-slate-900 shadow">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-rose-900">
                  <span>Recycle Bin / Trash</span>
                  <button type="button" onClick={() => setTrashOpen(false)} className="text-[11px] underline">
                    Close
                  </button>
                </div>
                {restored ? (
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Restored {deletedFile} safely to Documents!
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-rose-50 p-2 text-xs">
                    <span className="font-mono font-semibold">{deletedFile}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setRestored(true);
                        checkAll(didMinimize, didSearch, true);
                      }}
                      className="rounded bg-emerald-700 px-3 py-1 font-bold text-white hover:bg-emerald-800"
                    >
                      Restore File
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Taskbar with Search */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 bg-slate-950 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                aria-label="Desktop search bar"
                value={searchText}
                onChange={(e) => {
                  const v = e.target.value;
                  setSearchText(v);
                  if (v.trim().toLowerCase().includes(searchTarget)) {
                    setDidSearch(true);
                    checkAll(didMinimize, true, restored);
                  }
                }}
                placeholder="Search files (try Timetable)..."
                className="w-48 rounded bg-slate-800 py-1 pl-7 pr-2 text-xs text-white placeholder:text-slate-400"
              />
            </div>
            {searchText.trim().toLowerCase().includes(searchTarget) && (
              <span className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold">
                Found: 2026_School_Timetable.pdf
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setNotesState('open')}
            className="rounded bg-teal-700 px-2.5 py-1 text-[11px] font-bold text-white"
          >
            Notes ({notesState === 'minimized' ? 'Minimized — Click to Open' : 'Active'})
          </button>
        </div>
      </div>
    </div>
  );
};
