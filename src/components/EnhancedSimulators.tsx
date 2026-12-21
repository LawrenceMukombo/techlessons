import React, { useMemo, useState } from 'react';
import { Mail, Table, Wrench, Keyboard, CheckCircle2, ShieldAlert, ArrowUpDown, Sparkles } from 'lucide-react';

interface Props {
  onEarnBonusXp?: (xp: number, reason: string) => void;
}

interface InboxEmail {
  id: string;
  from: string;
  subject: string;
  preview: string;
  attachment?: { name: string; safe: boolean };
  correctAction: 'reply' | 'reply_all' | 'spam' | 'archive';
  explanation: string;
}

const TRIAGE_EMAILS: InboxEmail[] = [
  {
    id: 'em-1',
    from: 'teacher.banda@lusakaschool.edu.zm',
    subject: 'Group Science Poster — Share Your Draft',
    preview: 'Hi team (Chanda, Thandiwe, Kelvin), please reply so everyone in your group sees your assigned slide.',
    attachment: { name: 'Poster_Rubric.pdf', safe: true },
    correctAction: 'reply_all',
    explanation: 'Use Reply All when the whole group needs to see your update on a shared assignment.',
  },
  {
    id: 'em-2',
    from: 'prizes-winner@free-kwacha-claim.xyz',
    subject: 'URGENT: You Won ZMW 50,000! Open Attachment Now',
    preview: 'Double-click the attached claim tool immediately and enter your mobile money PIN to receive funds.',
    attachment: { name: 'Claim_Prize_Tool.exe', safe: false },
    correctAction: 'spam',
    explanation: 'Never open .exe attachments or trust urgent prize emails asking for a PIN — mark as Spam/Phishing!',
  },
  {
    id: 'em-3',
    from: 'mr.phiri@school.edu.zm',
    subject: 'Individual Feedback on Your Typing Test',
    preview: 'Well done! You reached 35 WPM. Reply to me privately if you would like extra practice sheets.',
    correctAction: 'reply',
    explanation: 'Use private Reply (not Reply All) for one-to-one feedback between you and your teacher.',
  },
  {
    id: 'em-4',
    from: 'library-news@lusakaschool.edu.zm',
    subject: 'Monthly Reading Club Schedule (No Reply Needed)',
    preview: 'Here is next month’s reading calendar for your reference. Enjoy reading!',
    attachment: { name: 'Reading_Calendar.pdf', safe: true },
    correctAction: 'archive',
    explanation: 'Informational newsletters that need no response can be neatly Archived to keep your inbox tidy.',
  },
];

interface SheetRecord {
  id: string;
  item: string;
  category: 'Tech' | 'Books' | 'Lab';
  qty: number;
  unitPrice: number;
}

const INITIAL_SHEET: SheetRecord[] = [
  { id: 'r1', item: 'USB Flash Drives', category: 'Tech', qty: 4, unitPrice: 85 },
  { id: 'r2', item: 'ICT Workbooks', category: 'Books', qty: 10, unitPrice: 35 },
  { id: 'r3', item: 'Headsets w/ Mic', category: 'Lab', qty: 3, unitPrice: 140 },
  { id: 'r4', item: 'Mouse Pads', category: 'Lab', qty: 6, unitPrice: 25 },
  { id: 'r5', item: 'Ethernet Cables', category: 'Tech', qty: 5, unitPrice: 40 },
];

const SHORTCUT_DRILLS = [
  { task: 'Copy the selected text to the clipboard', answer: 'Ctrl + C', options: ['Ctrl + C', 'Ctrl + V', 'Ctrl + Z', 'Ctrl + P'] },
  { task: 'Paste what you copied into your document', answer: 'Ctrl + V', options: ['Ctrl + X', 'Ctrl + V', 'Ctrl + S', 'Ctrl + F'] },
  { task: 'Undo your last mistake immediately', answer: 'Ctrl + Z', options: ['Ctrl + A', 'Ctrl + Z', 'Ctrl + B', 'Ctrl + W'] },
  { task: 'Save your current file so work is not lost', answer: 'Ctrl + S', options: ['Ctrl + S', 'Ctrl + N', 'Ctrl + L', 'Ctrl + K'] },
  { task: 'Find a specific word inside a long document or webpage', answer: 'Ctrl + F', options: ['Ctrl + H', 'Ctrl + F', 'Ctrl + T', 'Ctrl + R'] },
];

export const EnhancedSimulators: React.FC<Props> = ({ onEarnBonusXp }) => {
  const [lab, setLab] = useState<'email' | 'spreadsheet' | 'cleaner' | 'shortcuts'>('email');

  // 1. Email Triage State
  const [emailChoices, setEmailChoices] = useState<Record<string, string>>({});
  const [emailAwarded, setEmailAwarded] = useState(false);

  // 2. Spreadsheet Formula, Sort, Filter & Chart State
  const [sheetRows, setSheetRows] = useState<SheetRecord[]>(INITIAL_SHEET);
  const [catFilter, setCatFilter] = useState<'All' | 'Tech' | 'Books' | 'Lab'>('All');
  const [sortDesc, setSortDesc] = useState(true);
  const [formulaInput, setFormulaInput] = useState('=SUM(E2:E6)');
  const [sheetAwarded, setSheetAwarded] = useState(false);

  // 3. Spreadsheet Data-Cleaning Detective State
  const [fixedBugs, setFixedBugs] = useState<Record<string, boolean>>({});
  const [cleanerAwarded, setCleanerAwarded] = useState(false);

  // 4. Shortcut Trainer State
  const [shortcutIdx, setShortcutIdx] = useState(0);
  const [shortcutScore, setShortcutScore] = useState(0);
  const [shortcutFeedback, setShortcutFeedback] = useState('');

  // Email scoring
  const emailCorrectCount = TRIAGE_EMAILS.filter((e) => emailChoices[e.id] === e.correctAction).length;
  const pickEmailAction = (emailId: string, action: string) => {
    const next = { ...emailChoices, [emailId]: action };
    setEmailChoices(next);
    const allRight = TRIAGE_EMAILS.every((e) => next[e.id] === e.correctAction);
    if (allRight && !emailAwarded) {
      setEmailAwarded(true);
      onEarnBonusXp?.(45, 'Mastered Email Inbox Triage & Attachment Safety!');
    }
  };

  // Spreadsheet computed view
  const visibleSheet = useMemo(() => {
    const filtered = catFilter === 'All' ? sheetRows : sheetRows.filter((r) => r.category === catFilter);
    return [...filtered].sort((a, b) => {
      const ta = a.qty * a.unitPrice;
      const tb = b.qty * b.unitPrice;
      return sortDesc ? tb - ta : ta - tb;
    });
  }, [sheetRows, catFilter, sortDesc]);

  const totals = visibleSheet.map((r) => r.qty * r.unitPrice);
  const maxTotal = Math.max(1, ...totals);

  const formulaResult = useMemo(() => {
    const f = formulaInput.trim().toUpperCase();
    if (f.startsWith('=SUM')) return `ZMW ${totals.reduce((a, b) => a + b, 0)}`;
    if (f.startsWith('=AVG') || f.startsWith('=AVERAGE')) {
      return `ZMW ${totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : 0}`;
    }
    if (f.startsWith('=MAX')) return `ZMW ${totals.length ? Math.max(...totals) : 0}`;
    if (f.startsWith('=MIN')) return `ZMW ${totals.length ? Math.min(...totals) : 0}`;
    if (f.startsWith('=COUNT')) return `${totals.length} rows`;
    if (f.startsWith('=IF')) {
      const sum = totals.reduce((a, b) => a + b, 0);
      return sum > 1000 ? 'Over Budget (Review)' : 'Within Budget (OK)';
    }
    return 'Try =SUM(E2:E6), =AVERAGE(E2:E6), =MAX(E2:E6), =MIN(E2:E6), or =IF(SUM>1000)';
  }, [formulaInput, totals]);

  const triggerSheetMastery = () => {
    if (!sheetAwarded) {
      setSheetAwarded(true);
      onEarnBonusXp?.(45, 'Completed Spreadsheet Formula, Filter & Live Chart Lab!');
    }
  };

  // Data-cleaning bugs
  const bugs = [
    {
      id: 'bug-value',
      cell: 'B3',
      bad: '"fifty" (causes #VALUE!)',
      fixed: '50 (valid number)',
      tip: 'Formulas cannot add text words like "fifty" — always enter pure numbers in numeric columns.',
    },
    {
      id: 'bug-dup',
      cell: 'Row 4',
      bad: 'Duplicate entry: "Books - 40"',
      fixed: 'Duplicate removed',
      tip: 'Duplicate rows inflate totals and distort school or business budgets.',
    },
    {
      id: 'bug-range',
      cell: 'B6',
      bad: '=SUM(B2:B4) (misses Row 5!)',
      fixed: '=SUM(B2:B5)',
      tip: 'Always check that your SUM cell range includes every row in your table.',
    },
    {
      id: 'bug-header',
      cell: 'B1',
      bad: '(Blank column header)',
      fixed: 'Amount (ZMW)',
      tip: 'Clear column headers with units (like ZMW) make spreadsheets understandable to everyone.',
    },
  ];

  const fixBug = (id: string) => {
    const next = { ...fixedBugs, [id]: true };
    setFixedBugs(next);
    if (bugs.every((b) => next[b.id]) && !cleanerAwarded) {
      setCleanerAwarded(true);
      onEarnBonusXp?.(45, 'Repaired all 4 Spreadsheet Data-Cleaning Bugs!');
    }
  };

  const currentShortcut = SHORTCUT_DRILLS[shortcutIdx];
  const answerShortcut = (opt: string) => {
    if (opt === currentShortcut.answer) {
      const nextScore = shortcutScore + 1;
      setShortcutScore(nextScore);
      setShortcutFeedback(`Correct! ${opt} — ${currentShortcut.task}.`);
      if (shortcutIdx + 1 < SHORTCUT_DRILLS.length) {
        setShortcutIdx(shortcutIdx + 1);
      } else {
        onEarnBonusXp?.(35, 'Completed Keyboard Shortcut Speed Trainer!');
        setShortcutIdx(0);
      }
    } else {
      setShortcutFeedback(`Not quite — try another shortcut for: "${currentShortcut.task}".`);
    }
  };

  return (
    <section className="hc-surface rounded-2xl border border-teal-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Sparkles className="h-5 w-5 text-teal-700" /> Advanced Email, Spreadsheet &amp; Productivity Simulators
          </h3>
          <p className="text-xs text-slate-600">
            Hands-on real-world simulations for inbox etiquette, formulas &amp; charts, spreadsheet debugging, and keyboard shortcuts.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'email', label: 'Email Triage', icon: <Mail className="h-3.5 w-3.5" /> },
            { id: 'spreadsheet', label: 'Formulas & Charts', icon: <Table className="h-3.5 w-3.5" /> },
            { id: 'cleaner', label: 'Fix Sheet Bugs', icon: <Wrench className="h-3.5 w-3.5" /> },
            { id: 'shortcuts', label: 'Shortcuts Lab', icon: <Keyboard className="h-3.5 w-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setLab(t.id as typeof lab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                lab === t.id ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Email Inbox Triage Simulator */}
      {lab === 'email' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Choose the best email action for each message below (watch out for unsafe attachments!):</span>
            <span className="font-extrabold text-teal-800">
              {emailCorrectCount} / {TRIAGE_EMAILS.length} Correct
            </span>
          </div>
          <div className="space-y-3">
            {TRIAGE_EMAILS.map((em) => {
              const picked = emailChoices[em.id];
              const isCorrect = picked === em.correctAction;
              return (
                <div key={em.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-slate-900">{em.subject}</div>
                    <span className="font-mono text-[11px] text-slate-500">From: {em.from}</span>
                  </div>
                  <p className="text-xs text-slate-700">{em.preview}</p>
                  {em.attachment && (
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        em.attachment.safe ? 'bg-slate-200 text-slate-800' : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {!em.attachment.safe && <ShieldAlert className="h-3.5 w-3.5" />}
                      Attachment: {em.attachment.name}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      { id: 'reply', label: 'Reply Privately' },
                      { id: 'reply_all', label: 'Reply All (Group)' },
                      { id: 'spam', label: 'Report Phishing / Spam' },
                      { id: 'archive', label: 'Archive Neatly' },
                    ].map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => pickEmailAction(em.id, act.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                          picked === act.id
                            ? isCorrect
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-rose-500 bg-rose-600 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-teal-50'
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                  {picked && (
                    <div
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      {isCorrect ? '✓ Spot on! ' : 'Try again — '}
                      {em.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Spreadsheet Formulas, Sort, Filter & Live Chart Lab */}
      {lab === 'spreadsheet' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-slate-600">Filter Category:</span>
              {(['All', 'Tech', 'Books', 'Lab'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    catFilter === c ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSortDesc((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-700"
            >
              <ArrowUpDown className="h-3.5 w-3.5" /> Sort Total: {sortDesc ? 'Highest First' : 'Lowest First'}
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 text-left font-bold text-slate-700">
                  <tr>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2">Cat</th>
                    <th className="px-3 py-2">Qty</th>
                    <th className="px-3 py-2">Unit (ZMW)</th>
                    <th className="px-3 py-2">Total (=C*D)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visibleSheet.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2 font-semibold">{row.item}</td>
                      <td className="px-3 py-2">{row.category}</td>
                      <td className="px-2 py-1.5">
                        <input
                          type="number"
                          min={0}
                          value={row.qty}
                          onChange={(e) =>
                            setSheetRows((prev) =>
                              prev.map((r) => (r.id === row.id ? { ...r, qty: Math.max(0, Number(e.target.value)) } : r))
                            )
                          }
                          className="w-14 rounded border border-slate-300 px-1.5 py-0.5 font-mono"
                        />
                      </td>
                      <td className="px-3 py-2 font-mono">{row.unitPrice}</td>
                      <td className="px-3 py-2 font-mono font-bold text-teal-800">{row.qty * row.unitPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-600">Interactive Formula Bar</div>
              <div className="flex flex-wrap gap-1.5">
                {['=SUM(E2:E6)', '=AVERAGE(E2:E6)', '=MAX(E2:E6)', '=MIN(E2:E6)', '=IF(SUM>1000)'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setFormulaInput(preset);
                      triggerSheetMastery();
                    }}
                    className="rounded-md border border-teal-200 bg-white px-2 py-1 font-mono text-[11px] font-bold text-teal-800 hover:bg-teal-50"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={formulaInput}
                  onChange={(e) => setFormulaInput(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
                />
                <span className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-extrabold text-white">{formulaResult}</span>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-bold text-slate-500">Live Spend Chart</div>
                {visibleSheet.map((r) => {
                  const t = r.qty * r.unitPrice;
                  return (
                    <div key={r.id} className="space-y-0.5">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span>{r.item}</span>
                        <span>ZMW {t}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-teal-600 to-indigo-600 transition-all"
                          style={{ width: `${Math.round((t / maxTotal) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Spreadsheet Data-Cleaning Detective */}
      {lab === 'cleaner' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Click <strong>Repair Cell</strong> on each broken spreadsheet item to clean the dataset and remove `#VALUE!` errors:
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {bugs.map((b) => {
              const isFixed = Boolean(fixedBugs[b.id]);
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    isFixed ? 'border-emerald-300 bg-emerald-50/70' : 'border-amber-300 bg-amber-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      {b.cell}
                    </span>
                    {isFixed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Fixed!
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fixBug(b.id)}
                        className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        Repair Cell
                      </button>
                    )}
                  </div>
                  <div className="font-mono text-xs font-bold text-slate-900">{isFixed ? b.fixed : b.bad}</div>
                  <div className="text-[11px] text-slate-600">{b.tip}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Keyboard Shortcut Speed Trainer */}
      {lab === 'shortcuts' && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
            <span>
              Challenge {shortcutIdx + 1} of {SHORTCUT_DRILLS.length}
            </span>
            <span>Score: {shortcutScore}</span>
          </div>
          <div className="text-base font-extrabold text-slate-900">{currentShortcut.task}</div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {currentShortcut.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => answerShortcut(opt)}
                className="rounded-xl border-2 border-indigo-200 bg-white px-4 py-3 font-mono text-sm font-extrabold text-indigo-900 shadow-xs hover:border-teal-500 hover:bg-teal-50"
              >
                {opt}
              </button>
            ))}
          </div>
          {shortcutFeedback && (
            <div className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-teal-900">{shortcutFeedback}</div>
          )}
        </div>
      )}
    </section>
  );
};
