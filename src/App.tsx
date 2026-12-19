import Sidebar from '@/components/Sidebar';
import { ToastContainer } from '@/components/Shared';
import { AppProvider, useApp } from '@/context/AppContext';
import Dashboard from '@/pages/Dashboard';
import UploadLogs from '@/pages/UploadLogs';
import ErrorAnalysis from '@/pages/ErrorAnalysis';
import History from '@/pages/History';
import Reports from '@/pages/Reports';

function Content() {
  const { page } = useApp();
  return (
    <main className="ml-64 min-h-screen bg-navy-950 px-8 py-8 text-slate-200">
      <div className="mx-auto max-w-6xl">
        {page === 'dashboard' && <Dashboard />}
        {page === 'upload' && <UploadLogs />}
        {page === 'analysis' && <ErrorAnalysis />}
        {page === 'history' && <History />}
        {page === 'reports' && <Reports />}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-navy-950">
        <Sidebar />
        <Content />
        <ToastContainer />
      </div>
    </AppProvider>
  );
}
