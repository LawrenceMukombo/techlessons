import React, { useState } from 'react';
import { BarChart3, ChevronRight, Download, Search, ShieldCheck, X } from 'lucide-react';
import { apiRequest } from '../lib/api';

type MetricKey =
  | 'published_lessons'
  | 'learners'
  | 'completions'
  | 'masteries'
  | 'scores'
  | 'pending_consent'
  | 'privacy_requests'
  | 'safety_reports';

interface Props {
  overview: Record<string, number>;
  onDataChanged: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdminMetricsDrilldown: React.FC<Props> = ({ overview, onDataChanged, onToast }) => {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey | null>(null);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');

  const cards: Array<{ key: MetricKey; label: string; value: string | number; subtitle: string }> = [
    { key: 'published_lessons', label: 'Published Lessons', value: overview.totalPublishedLessons, subtitle: 'View live lessons & authors' },
    { key: 'learners', label: 'Total Learners', value: overview.totalLearners, subtitle: 'View learner roster & stats' },
    { key: 'completions', label: 'Lesson Completions', value: overview.totalCompletions, subtitle: 'Inspect completed records' },
    { key: 'masteries', label: 'Lessons Mastered', value: overview.totalMasteries, subtitle: 'Inspect 80%+ & sim records' },
    { key: 'scores', label: 'Average Best Score', value: `${overview.averageScorePercent}%`, subtitle: 'Inspect all learner scores' },
    { key: 'pending_consent', label: 'Pending Minor Consent', value: overview.pendingConsentCount, subtitle: 'Review & activate minors' },
    { key: 'privacy_requests', label: 'Open Privacy Requests', value: overview.openPrivacyRequests, subtitle: 'Inspect open requests' },
    { key: 'safety_reports', label: 'Open Safety Reports', value: overview.openIncidents, subtitle: 'Inspect open incidents' },
  ];

  const loadDrilldown = async (key: MetricKey) => {
    setSelectedMetric(key);
    setFilter('');
    setLoading(true);
    try {
      const res = await apiRequest<{ metric: string; rows: Array<Record<string, unknown>> }>(`/api/admin/metrics/${key}`);
      setRows(res.data.rows);
    } finally {
      setLoading(false);
    }
  };

  const filteredRows = rows.filter((r) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q));
  });

  const exportCsv = () => {
    if (!selectedMetric || filteredRows.length === 0) return;
    const cols = Object.keys(filteredRows[0]);
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...filteredRows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ict-metric-${selectedMetric}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeCard = cards.find((c) => c.key === selectedMetric);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((stat) => {
          const isSelected = selectedMetric === stat.key;
          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => (isSelected ? setSelectedMetric(null) : loadDrilldown(stat.key))}
              aria-expanded={isSelected}
              className={`hc-surface group rounded-2xl border-2 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                isSelected
                  ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-200'
                  : 'border-slate-200 bg-white hover:border-teal-400'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{stat.label}</span>
                <ChevronRight
                  className={`h-4 w-4 transition ${
                    isSelected ? 'rotate-90 text-teal-700' : 'text-slate-400 group-hover:translate-x-0.5 group-hover:text-teal-700'
                  }`}
                />
              </div>
              <div className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-teal-900">
                <BarChart3 className="h-5 w-5 text-teal-600" /> {stat.value}
              </div>
              <div className="mt-1 text-[11px] font-medium text-teal-700">{stat.subtitle}</div>
            </button>
          );
        })}
      </div>

      {selectedMetric && activeCard && (
        <div className="hc-surface rounded-2xl border-2 border-teal-200 bg-white p-5 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Drill-Down: {activeCard.label} ({filteredRows.length} records)
              </h3>
              <p className="text-xs text-slate-600">Live records directly from the database backing this metric.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  aria-label="Filter drill-down records"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter rows..."
                  className="rounded-lg border border-slate-300 py-1.5 pl-8 pr-2.5 text-xs"
                />
              </div>
              {filteredRows.length > 0 && (
                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              )}
              <button
                type="button"
                aria-label="Close drill-down"
                onClick={() => setSelectedMetric(null)}
                className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm font-semibold text-teal-800">Loading real records...</p>
          ) : filteredRows.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No records match this metric right now.</p>
          ) : (
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                  {selectedMetric === 'published_lessons' && (
                    <tr>
                      <th className="px-3 py-2">Lesson Title</th>
                      <th className="px-3 py-2">Module</th>
                      <th className="px-3 py-2">Version</th>
                      <th className="px-3 py-2">Author</th>
                      <th className="px-3 py-2">Duration</th>
                    </tr>
                  )}
                  {selectedMetric === 'learners' && (
                    <tr>
                      <th className="px-3 py-2">Learner</th>
                      <th className="px-3 py-2">Path</th>
                      <th className="px-3 py-2">School</th>
                      <th className="px-3 py-2">Consent</th>
                      <th className="px-3 py-2">Completed</th>
                      <th className="px-3 py-2">Mastered</th>
                      <th className="px-3 py-2">Avg Score</th>
                    </tr>
                  )}
                  {(selectedMetric === 'completions' || selectedMetric === 'masteries' || selectedMetric === 'scores') && (
                    <tr>
                      <th className="px-3 py-2">Learner</th>
                      <th className="px-3 py-2">Lesson</th>
                      <th className="px-3 py-2">Module</th>
                      <th className="px-3 py-2">Best Score</th>
                      <th className="px-3 py-2">Attempts</th>
                      <th className="px-3 py-2">Simulation</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  )}
                  {selectedMetric === 'pending_consent' && (
                    <tr>
                      <th className="px-3 py-2">Minor Learner</th>
                      <th className="px-3 py-2">DOB</th>
                      <th className="px-3 py-2">Notice Version</th>
                      <th className="px-3 py-2">Guardian Reference</th>
                      <th className="px-3 py-2">Action</th>
                    </tr>
                  )}
                  {selectedMetric === 'privacy_requests' && (
                    <tr>
                      <th className="px-3 py-2">Learner</th>
                      <th className="px-3 py-2">Request Type</th>
                      <th className="px-3 py-2">Details</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Submitted</th>
                    </tr>
                  )}
                  {selectedMetric === 'safety_reports' && (
                    <tr>
                      <th className="px-3 py-2">Reporter</th>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Description</th>
                      <th className="px-3 py-2">Action</th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.map((r, idx) => (
                    <tr key={String(r.id || idx)} className="hover:bg-slate-50">
                      {selectedMetric === 'published_lessons' && (
                        <>
                          <td className="px-3 py-2 font-bold text-slate-900">{String(r.title)}</td>
                          <td className="px-3 py-2">{String(r.module_title)}</td>
                          <td className="px-3 py-2 font-mono font-bold text-teal-800">{String(r.version)}</td>
                          <td className="px-3 py-2">{String(r.author_name)}</td>
                          <td className="px-3 py-2">{String(r.duration_minutes)} min</td>
                        </>
                      )}
                      {selectedMetric === 'learners' && (
                        <>
                          <td className="px-3 py-2">
                            <div className="font-bold text-slate-900">{String(r.display_name)}</div>
                            <div className="text-[11px] text-slate-500">@{String(r.username)}</div>
                          </td>
                          <td className="px-3 py-2 capitalize">{String(r.learning_path)}</td>
                          <td className="px-3 py-2">{String(r.school_name)}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                r.consent_status === 'pending_consent' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                              }`}
                            >
                              {String(r.consent_status).replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-bold">{String(r.completed_count)}</td>
                          <td className="px-3 py-2 font-bold text-teal-800">{String(r.mastered_count)}</td>
                          <td className="px-3 py-2 font-bold">{String(r.avg_score)}%</td>
                        </>
                      )}
                      {(selectedMetric === 'completions' || selectedMetric === 'masteries' || selectedMetric === 'scores') && (
                        <>
                          <td className="px-3 py-2">
                            <div className="font-bold text-slate-900">{String(r.learner_name)}</div>
                            <div className="text-[11px] text-slate-500">@{String(r.learner_username)}</div>
                          </td>
                          <td className="px-3 py-2 font-semibold text-slate-800">{String(r.lesson_title)}</td>
                          <td className="px-3 py-2 text-slate-600">{String(r.module_title)}</td>
                          <td className="px-3 py-2 font-extrabold text-teal-900">{String(r.best_score)}%</td>
                          <td className="px-3 py-2">{String(r.attempts)}</td>
                          <td className="px-3 py-2">{r.simulation_completed ? '✓ Done' : 'Pending'}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                r.mastered ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {r.mastered ? 'Mastered' : 'Completed'}
                            </span>
                          </td>
                        </>
                      )}
                      {selectedMetric === 'pending_consent' && (
                        <>
                          <td className="px-3 py-2">
                            <div className="font-bold text-slate-900">{String(r.display_name)}</div>
                            <div className="text-[11px] text-slate-500">@{String(r.username)}</div>
                          </td>
                          <td className="px-3 py-2 font-mono">{String(r.date_of_birth || '—')}</td>
                          <td className="px-3 py-2">{String(r.consent_notice_version || '—')}</td>
                          <td className="px-3 py-2">{String(r.guardian_hint)}</td>
                          <td className="px-3 py-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await apiRequest(`/api/admin/users/${String(r.id)}/verify-consent`, {
                                  method: 'POST',
                                  body: JSON.stringify({ status: 'verified', method: 'school_signed_form_checked' }),
                                });
                                onToast(`Verified consent for ${String(r.display_name)}!`);
                                await onDataChanged();
                                await loadDrilldown('pending_consent');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" /> Verify & Activate
                            </button>
                          </td>
                        </>
                      )}
                      {selectedMetric === 'privacy_requests' && (
                        <>
                          <td className="px-3 py-2 font-bold">{String(r.learner_name)}</td>
                          <td className="px-3 py-2 uppercase font-bold text-teal-800">{String(r.request_type)}</td>
                          <td className="px-3 py-2">{String(r.details || '—')}</td>
                          <td className="px-3 py-2 capitalize">{String(r.status)}</td>
                          <td className="px-3 py-2">{new Date(String(r.created_at)).toLocaleDateString()}</td>
                        </>
                      )}
                      {selectedMetric === 'safety_reports' && (
                        <>
                          <td className="px-3 py-2 font-bold">{String(r.reporter_name)}</td>
                          <td className="px-3 py-2 uppercase font-bold text-rose-800">{String(r.category).replace('_', ' ')}</td>
                          <td className="px-3 py-2">{String(r.description)}</td>
                          <td className="px-3 py-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await apiRequest(`/api/admin/incidents/${String(r.id)}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'resolved' }),
                                });
                                onToast('Incident marked resolved.');
                                await onDataChanged();
                                await loadDrilldown('safety_reports');
                              }}
                              className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                            >
                              Mark Resolved
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
