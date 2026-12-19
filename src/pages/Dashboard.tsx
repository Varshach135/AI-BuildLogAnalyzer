import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { FileSearch, AlertTriangle, TriangleAlert, Tag, LayoutList } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { MetricCard } from '@/components/MetricCard';
import { SeverityBadge } from '@/components/Shared';
import { CATEGORIES, type AnalysisRecord } from '@/types';

const SEVERITY_COLORS: Record<string, string> = {
  Critical: '#EF4444',
  Error: '#F97316',
  Warning: '#FBBF24',
  Info: '#38BDF8',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function Dashboard() {
  const { analyses, setPage, setCurrentAnalysisId } = useApp();

  const totals = useMemo(() => {
    let errors = 0, warnings = 0;
    const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<string, number>;
    const bySeverity: Record<string, number> = { Critical: 0, Error: 0, Warning: 0, Info: 0 };
    for (const a of analyses) {
      errors += a.summary.totalErrors;
      warnings += a.summary.totalWarnings;
      for (const [cat, n] of Object.entries(a.summary.byCategory)) byCategory[cat] = (byCategory[cat] ?? 0) + n;
      for (const [sev, n] of Object.entries(a.summary.bySeverity)) bySeverity[sev] = (bySeverity[sev] ?? 0) + n;
    }
    return { errors, warnings, byCategory, bySeverity };
  }, [analyses]);

  const categoryData = CATEGORIES.map((c) => ({ category: c, count: totals.byCategory[c] ?? 0 }));
  const severityData = Object.entries(totals.bySeverity)
    .map(([name, value]) => ({ name, value }))
    .filter((d) => d.value > 0);

  const mostCommon = useMemo(() => {
    const sorted = [...categoryData].sort((a, b) => b.count - a.count);
    return sorted[0]?.count > 0 ? sorted[0].category : '—';
  }, [categoryData]);

  const recent = useMemo(
    () => [...analyses].sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate)).slice(0, 5),
    [analyses],
  );

  const openAnalysis = (a: AnalysisRecord) => {
    setCurrentAnalysisId(a.id);
    setPage('analysis');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">Overview of build log analyses across your projects.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Analyses Run" value={analyses.length} icon={<FileSearch size={20} />} />
        <MetricCard title="Total Errors Found" value={totals.errors} icon={<TriangleAlert size={20} />} accent="text-orange-400" />
        <MetricCard title="Total Warnings Found" value={totals.warnings} icon={<AlertTriangle size={20} />} accent="text-amber-300" />
        <MetricCard title="Most Common Category" value={<span className="text-lg">{mostCommon}</span>} icon={<Tag size={20} />} accent="text-teal-300" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-700/60 bg-navy-900 p-5 lg:col-span-3">
          <h2 className="text-sm font-medium text-slate-300">Errors by Category</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 5, right: 10, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="category" angle={-32} textAnchor="end" height={60} tick={{ fill: '#94A3B8', fontSize: 11 }} interval={0} />
                <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#12233B', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9' }}
                  labelStyle={{ color: '#F1F5F9' }}
                />
                <Bar dataKey="count" name="Count" fill="#00A8FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-700/60 bg-navy-900 p-5 lg:col-span-2">
          <h2 className="text-sm font-medium text-slate-300">Severity Distribution</h2>
          <div className="mt-4 h-72">
            {severityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={severityData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
                    {severityData.map((d) => (
                      <Cell key={d.name} fill={SEVERITY_COLORS[d.name] ?? '#64748B'} stroke="#0D1B2A" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#12233B', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9' }}
                  />
                  <Legend wrapperStyle={{ color: '#CBD5E1', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">No data yet</div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-700/60 bg-navy-900">
        <div className="flex items-center gap-2 border-b border-slate-700/60 px-5 py-4">
          <LayoutList size={16} className="text-electric-500" />
          <h2 className="text-sm font-medium text-slate-300">Recent Analyses</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700/60 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3 font-medium">Filename</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Errors</th>
                <th className="px-5 py-3 font-medium">Warnings</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((a) => {
                const status = a.summary.totalErrors > 0 ? 'Failed' : 'Passed';
                return (
                  <tr
                    key={a.id}
                    onClick={() => openAnalysis(a)}
                    className="cursor-pointer border-b border-slate-800/60 text-slate-300 transition-colors last:border-0 hover:bg-navy-800/60"
                  >
                    <td className="px-5 py-3 font-medium text-slate-100">{a.filename}</td>
                    <td className="px-5 py-3">{formatDate(a.uploadDate)}</td>
                    <td className="px-5 py-3 text-orange-400">{a.summary.totalErrors}</td>
                    <td className="px-5 py-3 text-amber-300">{a.summary.totalWarnings}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        status === 'Failed'
                          ? 'border-orange-500/40 bg-orange-500/15 text-orange-300'
                          : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${status === 'Failed' ? 'bg-orange-400' : 'bg-emerald-400'}`} />
                        Build {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">No analyses yet. Upload a build log to get started.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
