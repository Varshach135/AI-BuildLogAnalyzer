import { AlertTriangle, Bot, Download, FileText } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { downloadReport } from '@/lib/storage';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function Reports() {
  const { analyses, pushToast } = useApp();
  const records = [...analyses].sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Reports</h1>
        <p className="mt-1 text-sm text-slate-400">Structured JSON reports generated from your stored analyses.</p>
      </div>

      {records.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
          <div className="rounded-full border border-slate-700 bg-navy-900 p-6">
            <FileText size={40} className="text-slate-600" />
          </div>
          <p className="text-slate-400">No reports available. Analyze a build log first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {records.map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-700/60 bg-navy-900 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-lg border border-electric-700/50 bg-electric-500/10 p-2 text-electric-500">
                    <FileText size={20} />
                  </span>
                  <div>
                    <p className="font-medium text-white">{a.filename}</p>
                    <p className="text-xs text-slate-500">{formatDate(a.uploadDate)}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border border-slate-800 bg-navy-800/60 py-2">
                  <p className="text-lg font-semibold text-orange-400">{a.summary.totalErrors}</p>
                  <p className="text-xs text-slate-500">Errors</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-navy-800/60 py-2">
                  <p className="text-lg font-semibold text-amber-300">{a.summary.totalWarnings}</p>
                  <p className="text-xs text-slate-500">Warnings</p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-navy-800/60 py-2">
                  <p className="text-lg font-semibold text-electric-500">{a.errors.length}</p>
                  <p className="text-xs text-slate-500">Entries</p>
                </div>
              </div>

              <p className="mt-4 flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                AI-generated suggestions are not verified fixes. Review all recommendations before applying to production code.
              </p>

              <button
                onClick={() => { downloadReport(a); pushToast('Report downloaded', 'success'); }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-electric-500 px-4 py-2 text-sm font-medium text-navy-950 transition-colors hover:bg-electric-600"
              >
                <Download size={16} /> Download Report
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Bot size={14} className="text-amber-300" />
        Every report marks AI analysis results explicitly as AI-generated and unverified.
      </p>
    </div>
  );
}
