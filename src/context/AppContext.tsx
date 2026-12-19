import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AnalysisRecord, Toast } from '@/types';
import { loadAnalyses, saveAnalyses } from '@/lib/storage';

interface AppContextValue {
  analyses: AnalysisRecord[];
  currentAnalysisId: string | null;
  page: string;
  toasts: Toast[];
  setPage: (p: string) => void;
  setCurrentAnalysisId: (id: string | null) => void;
  addAnalysis: (record: AnalysisRecord) => void;
  deleteAnalysis: (id: string) => void;
  clearAll: () => void;
  pushToast: (message: string, kind?: Toast['kind']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>(() => loadAnalyses());
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [page, setPage] = useState('dashboard');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = useCallback((message: string, kind: Toast['kind'] = 'success') => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const persist = useCallback((records: AnalysisRecord[]) => {
    const ok = saveAnalyses(records);
    if (!ok) pushToast('Could not save to local storage — storage is full', 'error');
    return ok;
  }, [pushToast]);

  const addAnalysis = useCallback((record: AnalysisRecord) => {
    setAnalyses((prev) => {
      const next = [record, ...prev];
      persist(next);
      return next;
    });
  }, [persist]);

  const deleteAnalysis = useCallback((id: string) => {
    setAnalyses((prev) => {
      const next = prev.filter((r) => r.id !== id);
      persist(next);
      return next;
    });
  }, [persist]);

  const clearAll = useCallback(() => {
    setAnalyses([]);
    persist([]);
  }, [persist]);

  const value = useMemo(
    () => ({
      analyses,
      currentAnalysisId,
      page,
      toasts,
      setPage,
      setCurrentAnalysisId,
      addAnalysis,
      deleteAnalysis,
      clearAll,
      pushToast,
      dismissToast,
    }),
    [analyses, currentAnalysisId, page, toasts, addAnalysis, deleteAnalysis, clearAll, pushToast, dismissToast],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
