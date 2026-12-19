import { useRef, useState } from 'react';
import { UploadCloud, FileText, Loader2, ScanSearch } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { createAnalysisRecord } from '@/lib/storage';

interface FileInfo {
  name: string;
  size: number;
  lastModified: number;
  content: string;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadLogs() {
  const { addAnalysis, setPage, setCurrentAnalysisId, pushToast } = useApp();
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    if (!/\.(log|txt)$/i.test(file.name)) {
      setFileInfo(null);
      setError('Unsupported file format. Please upload a .log or .txt build log file.');
      pushToast('Unsupported file format', 'error');
      return;
    }
    file.text().then((content) => {
      setFileInfo({ name: file.name, size: file.size, lastModified: file.lastModified, content });
      pushToast('File loaded successfully', 'success');
    });
  };

  const runAnalysis = () => {
    if (!fileInfo || analyzing) return;
    setAnalyzing(true);
    setTimeout(() => {
      const record = createAnalysisRecord(fileInfo.name, new Date().toISOString(), fileInfo.content);
      addAnalysis(record);
      setCurrentAnalysisId(record.id);
      setAnalyzing(false);
      pushToast('Analysis complete', 'success');
      setPage('analysis');
    }, 1400);
  };

  const lines = fileInfo ? fileInfo.content.split('\n') : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Upload Build Logs</h1>
        <p className="mt-1 text-sm text-slate-400">Upload a compiler or build system log to run error detection and AI-assisted analysis.</p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragOver ? 'border-electric-500 bg-electric-500/10' : 'border-slate-600 bg-navy-900 hover:border-electric-700'
        }`}
      >
        <UploadCloud size={44} className="text-electric-500" />
        <p className="text-slate-300">Drag &amp; drop your .log or .txt build log file here, or click to browse</p>
        <p className="text-xs text-slate-500">Accepted formats: .log, .txt</p>
        <input
          ref={inputRef}
          type="file"
          accept=".log,.txt"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      {fileInfo && (
        <div className="space-y-4 rounded-xl border border-slate-700/60 bg-navy-900 p-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
            <span className="flex items-center gap-2 font-medium text-slate-100"><FileText size={16} className="text-electric-500" />{fileInfo.name}</span>
            <span className="text-slate-400">Size: {formatSize(fileInfo.size)}</span>
            <span className="text-slate-400">Last modified: {new Date(fileInfo.lastModified).toLocaleString()}</span>
            <span className="text-slate-400">Lines: {lines.length.toLocaleString()}</span>
          </div>

          <div className="max-h-96 overflow-auto rounded-lg border border-slate-700/60 bg-[#070B14] p-4 font-mono text-xs leading-relaxed">
            {lines.map((line, i) => (
              <div key={i} className="flex gap-4">
                <span className="w-12 shrink-0 select-none text-right text-slate-600">{i + 1}</span>
                <span className="whitespace-pre-wrap break-all text-slate-300">{line || ' '}</span>
              </div>
            ))}
          </div>

          <button
            onClick={runAnalysis}
            disabled={analyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-6 py-2.5 font-medium text-navy-950 transition-colors hover:bg-electric-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {analyzing ? <Loader2 size={18} className="animate-spin" /> : <ScanSearch size={18} />}
            {analyzing ? 'Analyzing log…' : 'Analyze Log'}
          </button>
        </div>
      )}
    </div>
  );
}
