import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Bot, ExternalLink, Filter, Search, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { AILabel, CategoryBadge, SeverityBadge } from '@/components/Shared';
import { CATEGORIES, SEVERITIES, type DetectedError, type Severity } from '@/types';

type SortKey = 'lineNumber' | 'severity' | 'category';
const severityRank: Record<Severity, number> = { Critical: 0, Error: 1, Warning: 2, Info: 3 };

function MultiSelect({ label, options, selected, onToggle }: {
  label: string;
  options: readonly string[];
  selected: Set<string>;
  onToggle: (v: string) => void;
}) {
  return (
    <div className="rounded-lg border border-slate-700/60 bg-navy-900 px-3 py-2">
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = selected.has(opt);
          return (
            <button
              key={opt}
              onClick={() => onToggle(opt)}
              className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                active
                  ? 'border-electric-500 bg-electric-500/20 text-electric-500'
                  : 'border-slate-600 text-slate-400 hover:border-slate-500 hover:text-slate-300'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ErrorAnalysis() {
  const { analyses, currentAnalysisId, setCurrentAnalysisId, setPage } = useApp();
  const record = useMemo(() => {
    if (currentAnalysisId) {
      const found = analyses.find((a) => a.id === currentAnalysisId);
      if (found) return found;
    }
    return [...analyses].sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate))[0] ?? null;
  }, [analyses, currentAnalysisId]);

  const [categoryFilter, setCategoryFilter] = useState<Set<string>>(new Set());
  const [severityFilter, setSeverityFilter] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('lineNumber');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedId && !filtered.some((e) => e.id === selectedId)) setSelectedId(null);
  });

  if (!record) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-slate-400">No analysis available yet.</p>
        <button onClick={() => setPage('upload')} className="rounded-lg bg-electric-500 px-5 py-2 text-sm font-medium text-navy-950 hover:bg-electric-600">
          Upload a Build Log
        </button>
      </div>
    );
  }

  const filtered = record.errors
    .filter((e) => (categoryFilter.size === 0 || categoryFilter.has(e.category)))
    .filter((e) => (severityFilter.size === 0 || severityFilter.has(e.severity)))
    .filter((e) => (query === '' || e.message.toLowerCase().includes(query.toLowerCase())));

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'lineNumber') cmp = a.lineNumber - b.lineNumber;
    else if (sortKey === 'severity') cmp = severityRank[a.severity] - severityRank[b.severity];
    else cmp = a.category.localeCompare(b.category);
    return sortAsc ? cmp : -cmp;
  });

  const selected: DetectedError | null = record.errors.find((e) => e.id === selectedId) ?? null;

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const clearFilters = () => {
    setCategoryFilter(new Set());
    setSeverityFilter(new Set());
    setQuery('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">AI Error Analysis</h1>
        <p className="mt-1 text-sm text-slate-400">
          Detected issues in <span className="text-slate-200">{record.filename}</span> — analyzed {new Date(record.uploadDate).toLocaleString()}
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-slate-700/60 bg-navy-900 p-5">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-electric-500" />
          <h2 className="text-sm font-medium text-slate-300">Detected Errors &amp; Warnings ({sorted.length})</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <MultiSelect
            label="Category"
            options={CATEGORIES}
            selected={categoryFilter}
            onToggle={(v) => setCategoryFilter((s) => { const n = new Set(s); n.has(v) ? n.delete(v) : n.add(v); return n; })}
          />
          <MultiSelect
            label="Severity"
            options={SEVERITIES}
            selected={severityFilter}
            onToggle={(v) => setSeverityFilter((s) => { const n = new Set(s); n.has(v) ? n.delete(v) : n.add(v); return n; })}
          />
          <div className="flex items-end gap-2">
            <div className="relative w-full">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search messages…"
                className="w-full rounded-lg border border-slate-700/60 bg-navy-800 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>
            <button
              onClick={clearFilters}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            >
              <XCircle size={14} /> Clear Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-navy-800/60">
              <tr className="text-xs uppercase tracking-wider text-slate-500">
                <th className="cursor-pointer px-4 py-3 font-medium" onClick={() => toggleSort('lineNumber')}>
                  <span className="inline-flex items-center gap-1">Line # <ArrowUpDown size={12} /></span>
                </th>
                <th className="cursor-pointer px-4 py-3 font-medium" onClick={() => toggleSort('severity')}>
                  <span className="inline-flex items-center gap-1">Severity <ArrowUpDown size={12} /></span>
                </th>
                <th className="cursor-pointer px-4 py-3 font-medium" onClick={() => toggleSort('category')}>
                  <span className="inline-flex items-center gap-1">Category <ArrowUpDown size={12} /></span>
                </th>
                <th className="px-4 py-3 font-medium">Error Message</th>
                <th className="px-4 py-3 font-medium">File Reference</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((e) => (
                <tr
                  key={e.id}
                  onClick={() => setSelectedId(e.id)}
                  className={`cursor-pointer border-t border-slate-800 transition-colors ${
                    selectedId === e.id ? 'bg-electric-500/10 ring-1 ring-inset ring-electric-500/40' : 'hover:bg-navy-800/60'
                  }`}
                >
                  <td className="px-4 py-2.5 font-mono text-slate-400">{e.lineNumber}</td>
                  <td className="px-4 py-2.5"><SeverityBadge severity={e.severity} /></td>
                  <td className="px-4 py-2.5"><CategoryBadge category={e.category} /></td>
                  <td className="max-w-[360px] truncate px-4 py-2.5 font-mono text-xs text-slate-300" title={e.message}>{e.message}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-electric-500">
                    {e.fileReference ? `${e.fileReference.file}:${e.fileReference.line}` : '—'}
                  </td>
                </tr>
              ))}
              {sorted.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No entries match the current filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">Click a row to load its AI-assisted analysis below.</p>
      </section>

      <section className="space-y-4 rounded-xl border border-amber-400/30 bg-navy-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Bot size={18} className="text-amber-300" /> AI-Assisted Analysis
          </h2>
          <AILabel />
        </div>
        <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs text-amber-200">
          The following analysis is AI-generated based on detected patterns. Suggested fixes are not verified. Always validate in your build environment.
        </p>

        {!selected ? (
          <p className="py-6 text-center text-sm text-slate-500">Select an error in the table above to view its analysis.</p>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border border-slate-700/60 bg-navy-800/60 p-4">
              <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-emerald-300">
                <ShieldCheck size={13} /> Detected — extracted from the log file
              </p>
              <p className="font-mono text-xs text-slate-300">Line {selected.lineNumber} · {selected.category} · {selected.severity}</p>
              <p className="mt-2 break-all font-mono text-xs text-slate-200" title={selected.message}>{selected.message}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-200">Error Summary</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{selected.aiAnalysis.summary}</p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-700/60 p-4">
                <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200"><Bot size={14} className="text-amber-300" /> Possible Root Causes</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                  {selected.aiAnalysis.rootCauses.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
              <div className="rounded-lg border border-slate-700/60 p-4">
                <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200"><Bot size={14} className="text-amber-300" /> Suggested Fixes</h3>
                <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-300">
                  {selected.aiAnalysis.suggestedFixes.map((f, i) => <li key={i}>{f}</li>)}
                </ol>
              </div>
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200"><Bot size={14} className="text-amber-300" /> Relevant Documentation</h3>
              <div className="flex flex-wrap gap-2">
                {selected.aiAnalysis.docLinks.map((d) => (
                  <a
                    key={d.url}
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-electric-700/60 bg-electric-500/10 px-3 py-1.5 text-xs text-electric-500 transition-colors hover:bg-electric-500/20"
                  >
                    {d.label} <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
