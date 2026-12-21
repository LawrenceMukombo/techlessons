import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Table, Code2, Save, Send, CheckCircle2, Play, Award } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { ProjectSubmissionRecord, UserProfile } from '../../shared/types';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
}

function evalMiniFormula(raw: string, nums: number[]): number {
  const s = raw.trim().toUpperCase();
  if (s === '=SUM(B1:B4)' || s === '=SUM()') return nums.reduce((a, b) => a + b, 0);
  if (s === '=AVG(B1:B4)' || s === '=AVERAGE(B1:B4)') return nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 0;
  if (s === '=MAX(B1:B4)') return Math.max(0, ...nums);
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function runMiniCode(code: string): string[] {
  const out: string[] = [];
  const vars: Record<string, string | number> = {};
  const lines = code.split('\n').slice(0, 40);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const assignMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
    if (assignMatch) {
      const [, name, valRaw] = assignMatch;
      const trimmed = valRaw.trim();
      if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        vars[name] = trimmed.slice(1, -1);
      } else if (!Number.isNaN(Number(trimmed))) {
        vars[name] = Number(trimmed);
      } else {
        const parts = trimmed.split('+').map((p) => p.trim());
        const numSum = parts.every((p) => !Number.isNaN(Number(vars[p] ?? p)));
        vars[name] = numSum
          ? parts.reduce((acc, p) => acc + Number(vars[p] ?? p), 0)
          : parts.map((p) => String(vars[p] ?? p.replace(/^["']|["']$/g, ''))).join('');
      }
      continue;
    }
    const printMatch = line.match(/^print\((.+)\)$/);
    if (printMatch) {
      const arg = printMatch[1].trim();
      if ((arg.startsWith('"') && arg.endsWith('"')) || (arg.startsWith("'") && arg.endsWith("'"))) {
        out.push(arg.slice(1, -1));
      } else if (arg in vars) {
        out.push(String(vars[arg]));
      } else {
        out.push(arg);
      }
      continue;
    }
    out.push(`[Tip] Line skipped: "${line}" — try: name = "DigiSpark" or print(name)`);
  }
  return out.length ? out : ['(No print output yet — add print("Hello DigiSpark!") to see results)'];
}

export const ProjectSandbox: React.FC<Props> = ({ user, isGuest }) => {
  const [studio, setStudio] = useState<'document' | 'spreadsheet' | 'code'>('document');
  const [title, setTitle] = useState('My Community Digital Poster');
  const [docBody, setDocBody] = useState(
    'Title: Staying Safe Online\n\n1. Never share your password or mobile-money PIN.\n2. Check links carefully before tapping.\n3. Ask a trusted adult if a message feels suspicious.'
  );
  const [sheetRows, setSheetRows] = useState([
    { item: 'Exercise Books', cost: 45 },
    { item: 'Pens & Pencils', cost: 20 },
    { item: 'USB Flash Drive', cost: 95 },
    { item: 'Data Bundle', cost: 30 },
  ]);
  const [formula, setFormula] = useState('=SUM(B1:B4)');
  const [codeText, setCodeText] = useState(
    '# Safe Python-style Logic Playground\nlearner = "DigiSpark Builder"\nscore = 80 + 15\nprint("Welcome to DigiSpark!")\nprint(learner)\nprint(score)'
  );
  const [consoleOut, setConsoleOut] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectSubmissionRecord[]>([]);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState('');

  // Teacher rubric state
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [clarity, setClarity] = useState(5);
  const [accuracy, setAccuracy] = useState(5);
  const [creativity, setCreativity] = useState(4);
  const [feedback, setFeedback] = useState('Great structure and clear digital thinking!');

  const isStaff = user?.role === 'teacher' || user?.role === 'admin';

  const loadProjects = async () => {
    if (isGuest || !user) return;
    try {
      const res = await apiRequest<{ projects: ProjectSubmissionRecord[] }>('/api/projects');
      setProjects(res.data.projects);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadProjects();
  }, [user, isGuest]);

  const sheetResult = useMemo(
    () => evalMiniFormula(formula, sheetRows.map((r) => Number(r.cost) || 0)),
    [formula, sheetRows]
  );
  const maxCost = useMemo(() => Math.max(1, ...sheetRows.map((r) => Number(r.cost) || 0)), [sheetRows]);

  const saveProject = async (status: 'draft' | 'submitted') => {
    if (isGuest || !user) {
      setToast('Sign in to save or submit your sandbox project.');
      return;
    }
    const payload =
      studio === 'document'
        ? { docBody }
        : studio === 'spreadsheet'
          ? { sheetRows, formula, sheetResult }
          : { codeText, consoleOut: runMiniCode(codeText) };
    try {
      const res = await apiRequest<{ id: string }>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ id: activeId, projectType: studio, title, payload, status }),
      });
      setActiveId(res.data.id);
      setToast(status === 'submitted' ? 'Project submitted for teacher rubric grading (+40 XP)!' : 'Draft saved!');
      await loadProjects();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to save project.');
    }
  };

  const submitGrade = async (projectId: string) => {
    try {
      await apiRequest(`/api/teacher/projects/${projectId}/grade`, {
        method: 'PATCH',
        body: JSON.stringify({
          rubricClarity: clarity,
          rubricAccuracy: accuracy,
          rubricCreativity: creativity,
          teacherFeedback: feedback,
        }),
      });
      setGradingId(null);
      setToast('Rubric grade saved and learner notified!');
      await loadProjects();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to save grade.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">DigiSpark Project Sandbox</h1>
            <p className="text-xs text-slate-600">
              Build real documents, budget spreadsheets, and safe Python-style programs—then submit to your teacher for rubric feedback.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setStudio('document');
                setActiveId(undefined);
                setTitle('My Community Digital Poster');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                studio === 'document' ? 'bg-teal-700 text-white' : 'text-slate-700'
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> Document
            </button>
            <button
              type="button"
              onClick={() => {
                setStudio('spreadsheet');
                setActiveId(undefined);
                setTitle('My School Budget Sheet');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                studio === 'spreadsheet' ? 'bg-teal-700 text-white' : 'text-slate-700'
              }`}
            >
              <Table className="h-3.5 w-3.5" /> Spreadsheet
            </button>
            <button
              type="button"
              onClick={() => {
                setStudio('code');
                setActiveId(undefined);
                setTitle('My First DigiSpark Script');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                studio === 'code' ? 'bg-teal-700 text-white' : 'text-slate-700'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" /> Code Lab
            </button>
          </div>
        </div>

        {toast && <div className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900">{toast}</div>}

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title"
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
          />
          <button
            type="button"
            onClick={() => saveProject('draft')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => saveProject('submitted')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Send className="h-3.5 w-3.5" /> Submit for Rubric (+40 XP)
          </button>
        </div>

        {/* Studio 1: Document Writer */}
        {studio === 'document' && (
          <div className="space-y-2">
            <textarea
              rows={8}
              value={docBody}
              onChange={(e) => setDocBody(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-4 font-sans text-sm leading-relaxed"
            />
            <div className="text-right text-xs text-slate-500">
              Words: <strong>{docBody.trim() ? docBody.trim().split(/\s+/).length : 0}</strong> • Characters:{' '}
              <strong>{docBody.length}</strong>
            </div>
          </div>
        )}

        {/* Studio 2: Mini Spreadsheet + Live Bar Chart */}
        {studio === 'spreadsheet' && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <table className="w-full overflow-hidden rounded-xl border border-slate-200 text-xs">
                <thead className="bg-slate-100 text-left font-bold text-slate-700">
                  <tr>
                    <th className="px-3 py-2">A: Item</th>
                    <th className="px-3 py-2">B: Amount (ZMW)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sheetRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="p-2">
                        <input
                          value={row.item}
                          onChange={(e) =>
                            setSheetRows((prev) => prev.map((r, i) => (i === idx ? { ...r, item: e.target.value } : r)))
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={row.cost}
                          onChange={(e) =>
                            setSheetRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, cost: Number(e.target.value) } : r))
                            )
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 font-mono"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center gap-2 rounded-xl bg-teal-50 p-3 text-xs">
                <span className="font-bold text-teal-900">Formula (B5):</span>
                <input
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                  className="flex-1 rounded border border-teal-300 bg-white px-2 py-1 font-mono"
                />
                <span className="rounded-lg bg-teal-700 px-3 py-1 font-extrabold text-white">= {sheetResult}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-600">Live Visual Bar Chart</div>
              {sheetRows.map((row, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{row.item || `Row ${idx + 1}`}</span>
                    <span>{row.cost}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-indigo-600 transition-all"
                      style={{ width: `${Math.round(((Number(row.cost) || 0) / maxCost) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Studio 3: Safe Python-style Code Playground */}
        {studio === 'code' && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <textarea
                rows={9}
                value={codeText}
                onChange={(e) => setCodeText(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-xs text-emerald-300"
              />
              <button
                type="button"
                onClick={() => setConsoleOut(runMiniCode(codeText))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Play className="h-3.5 w-3.5" /> Run Program
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-slate-100 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-400">Console Output</div>
              {(consoleOut.length ? consoleOut : ['Click "Run Program" to test your code safely!']).map((line, i) => (
                <div key={i}>&gt; {line}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Saved / Submitted Projects & Teacher Rubric Grading */}
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <Award className="h-5 w-5 text-teal-700" />
          {isStaff ? 'Class Project Submissions & Rubric Grading' : 'My Saved & Graded Projects'} ({projects.length})
        </h2>
        {projects.length === 0 ? (
          <p className="text-xs text-slate-500">No projects saved yet. Create and submit your first project above!</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {projects.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{p.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {p.authorName ? `By ${p.authorName} • ` : ''}
                      {p.projectType.toUpperCase()} • Updated {new Date(p.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      p.status === 'graded'
                        ? 'bg-emerald-100 text-emerald-900'
                        : p.status === 'submitted'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                {p.status === 'graded' && (
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-950 space-y-1">
                    <div className="inline-flex items-center gap-1 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Rubric: Clarity {p.rubricClarity}/5 •
                      Accuracy {p.rubricAccuracy}/5 • Creativity {p.rubricCreativity}/5
                    </div>
                    {p.teacherFeedback && <div className="text-[11px]">Feedback: "{p.teacherFeedback}"</div>}
                  </div>
                )}

                {isStaff && p.status !== 'draft' && (
                  <div className="pt-1">
                    {gradingId === p.id ? (
                      <div className="space-y-2 rounded-lg border border-teal-200 bg-white p-3 text-xs">
                        <div className="grid grid-cols-3 gap-2">
                          <label className="space-y-1">
                            <span className="font-bold">Clarity (1-5)</span>
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={clarity}
                              onChange={(e) => setClarity(Number(e.target.value))}
                              className="w-full rounded border px-2 py-1"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold">Accuracy (1-5)</span>
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={accuracy}
                              onChange={(e) => setAccuracy(Number(e.target.value))}
                              className="w-full rounded border px-2 py-1"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold">Creativity (1-5)</span>
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={creativity}
                              onChange={(e) => setCreativity(Number(e.target.value))}
                              className="w-full rounded border px-2 py-1"
                            />
                          </label>
                        </div>
                        <input
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          placeholder="Constructive teacher feedback..."
                          className="w-full rounded border px-2 py-1.5"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => submitGrade(p.id)}
                            className="rounded-lg bg-teal-700 px-3 py-1.5 font-bold text-white"
                          >
                            Save Rubric Grade
                          </button>
                          <button
                            type="button"
                            onClick={() => setGradingId(null)}
                            className="rounded-lg border px-3 py-1.5 font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setGradingId(p.id)}
                        className="rounded-lg border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100"
                      >
                        {p.status === 'graded' ? 'Update Rubric Grade' : 'Grade with Rubric'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
