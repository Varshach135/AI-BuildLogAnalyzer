import { useState } from 'react';
import { Download, Eye, FileSearch, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { downloadReport } from '@/lib/storage';
import { CategoryBadge } from '@/components/Shared';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function History() {
  const { analyses, deleteAnalysis, clearAll, setCurrentAnalysisId, setPage, pushToast } = useApp();
  const [confirming, setConfirming] = useState(false);

  const view = (id: string) => {
    setCurrentAnalysisId(id);
    setPage('analysis');
  };

  const remove = (id: string) => {
    deleteAnalysis(id);
    pushToast('Analysis deleted', 'success');
  };

  if (analyses.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full border border-slate-700 bg-navy-900 p-6">
          <FileSearch size={40} className="text-slate-600" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-white">No Analysis History</h1>
          <p className="mt-1 text-sm text-slate-400">Upload and analyze a build log to see it here.</p>
        </div>
        <button
          onClick={() => setPage('upload')}
          className="rounded-lg bg-electric-500 px-5 py-2 text-sm font-medium text-navy-950 hover:bg-electric-600"
        >
          Upload a Build Log
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Analysis History</h1>
          <p className="mt-1 text-sm text-slate-400">{analyses.length} stored analysis{analyses.length === 1 ? '' : 'es'} (saved locally in your browser).</p>
        </div>
        <button
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/20"
        >
          <Trash2 size={15} /> Clear All History
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700/60 bg-navy-900">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-navy-800/60">
            <tr className="text-xs uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-5 py-3 font-medium">Filename</th>
              <th className="px-5 py-3 font-medium">Date/Time</th>
              <th className="px-5 py-3 font-medium">Errors</th>
              <th className="px-5 py-3 font-medium">Warnings</th>
              <th className="px-5 py-3 font-medium">Categories Found</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {[...analyses].sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate)).map((a) => {
              const cats = (Object.entries(a.summary.byCategory) as [string, number][])
                .filter(([, n]) => n > 0)
                .map(([c]) => c);
              return (
                <tr key={a.id} className="border-t border-slate-800 text-slate-300">
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{a.id.slice(0, 8)}</td>
                  <td className="px-5 py-3 font-medium text-slate-100">{a.filename}</td>
                  <td className="px-5 py-3">{formatDate(a.uploadDate)}</td>
                  <td className="px-5 py-3 text-orange-400">{a.summary.totalErrors}</td>
                  <td className="px-5 py-3 text-amber-300">{a.summary.totalWarnings}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {cats.length > 0 ? cats.map((c) => <CategoryBadge key={c} category={c as never} />) : <span className="text-slate-500">—</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => view(a.id)} title="View analysis" className="rounded-md p-1.5 text-electric-500 hover:bg-electric-500/10">
                        <Eye size={16} />
                      </button>
                      <button onClick={() => { downloadReport(a); pushToast('Report downloaded', 'success'); }} title="Download report" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-700/50 hover:text-slate-200">
                        <Download size={16} />
                      </button>
                      <button onClick={() => remove(a.id)} title="Delete" className="rounded-md p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4" onClick={() => setConfirming(false)}>
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-navy-800 p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white">Clear All History?</h2>
            <p className="mt-2 text-sm text-slate-400">
              This permanently deletes all {analyses.length} stored analysis record{analyses.length === 1 ? '' : 's'} from your browser, including their reports. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setConfirming(false)} className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:border-slate-500">
                Cancel
              </button>
              <button
                onClick={() => { clearAll(); setConfirming(false); pushToast('History cleared', 'success'); }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
              >
                Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
