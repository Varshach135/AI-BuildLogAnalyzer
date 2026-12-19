import { CircuitBoard, LayoutDashboard, UploadCloud, Bot, History, FileBarChart, Cpu } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Build Logs', icon: UploadCloud },
  { id: 'analysis', label: 'AI Error Analysis', icon: Bot },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
];

export default function Sidebar() {
  const { page, setPage } = useApp();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-800 bg-navy-950">
      <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
        <span className="relative rounded-lg border border-electric-700/60 bg-electric-500/10 p-2">
          <CircuitBoard size={22} className="text-electric-500" />
        </span>
        <div>
          <p className="font-semibold leading-tight text-white">AutoBuild AI</p>
          <p className="text-xs text-slate-500">Build Log Intelligence</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'border border-electric-500/40 bg-electric-500/15 text-electric-500'
                  : 'text-slate-400 hover:bg-navy-800 hover:text-slate-200'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
          </span>
          <div className="leading-tight">
            <p className="text-xs font-medium text-amber-300">AI Backend: Demo Mode</p>
            <p className="text-[10px] text-amber-200/60">Using mock responses</p>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-600">
          <Cpu size={11} /> AutoBuild AI v1.0.0
        </p>
      </div>
    </aside>
  );
}
