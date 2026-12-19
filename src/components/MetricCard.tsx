import type { ReactNode } from 'react';

export function MetricCard({ title, value, icon, accent = 'text-electric-500' }: {
  title: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-navy-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <span className={accent}>{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
