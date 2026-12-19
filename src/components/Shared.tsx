import { Bot, X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import type { Category, Severity, Toast } from '@/types';
import { useApp } from '@/context/AppContext';

const severityStyles: Record<Severity, string> = {
  Critical: 'bg-red-500/15 text-red-300 border-red-500/40',
  Error: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  Warning: 'bg-amber-400/15 text-amber-300 border-amber-400/40',
  Info: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
};

const severityDot: Record<Severity, string> = {
  Critical: 'bg-red-500',
  Error: 'bg-orange-500',
  Warning: 'bg-amber-400',
  Info: 'bg-sky-400',
};

const categoryStyles: Record<Category, string> = {
  CMake: 'bg-teal-500/15 text-teal-300 border-teal-500/40',
  'Build System': 'bg-slate-500/15 text-slate-300 border-slate-500/40',
  Conan: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
  Compiler: 'bg-electric-500/15 text-electric-500 border-electric-500/40',
  Linker: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  'Pre/Post Build': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'Test Failure': 'bg-pink-500/15 text-pink-300 border-pink-500/40',
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${severityStyles[severity]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${severityDot[severity]}`} />
      {severity}
    </span>
  );
}

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${categoryStyles[category]}`}>
      {category}
    </span>
  );
}

export function AILabel() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
      <Bot size={13} />
      AI-Generated — Not Verified
    </span>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  const icons = {
    success: <CheckCircle2 size={18} className="text-emerald-400" />,
    error: <AlertCircle size={18} className="text-red-400" />,
    info: <Info size={18} className="text-electric-500" />,
  };
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((t: Toast) => (
        <div
          key={t.id}
          className="flex items-center gap-3 rounded-lg border border-slate-700 bg-navy-800 px-4 py-3 shadow-lg shadow-black/40"
          role="status"
        >
          {icons[t.kind]}
          <span className="text-sm text-slate-100">{t.message}</span>
          <button onClick={() => dismissToast(t.id)} className="text-slate-500 hover:text-slate-300" aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
