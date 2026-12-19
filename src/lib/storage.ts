import type { AnalysisRecord, AnalysisSummary } from '@/types';
import { analyzeLog } from './parser';
import { SAMPLE_LOG } from './sampleLog';

const STORAGE_KEY = 'autobuild-ai:analyses';
const TOOL_VERSION = '1.0.0';

export function loadAnalyses(): AnalysisRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = [createAnalysisRecord('build_output.log', new Date(Date.now() - 3600_000).toISOString(), SAMPLE_LOG)];
      saveAnalyses(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAnalyses(records: AnalysisRecord[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function createAnalysisRecord(filename: string, uploadDate: string, rawLog: string): AnalysisRecord {
  const { errors, summary } = analyzeLog(rawLog);
  return {
    id: crypto.randomUUID(),
    filename,
    uploadDate,
    rawLog,
    errors,
    summary,
  };
}

export function downloadReport(record: AnalysisRecord): void {
  const report = buildReport(record);
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `report_${record.filename.replace(/\.(log|txt)$/i, '')}_${record.id.slice(0, 8)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildReport(record: AnalysisRecord) {
  const s: AnalysisSummary = record.summary;
  return {
    metadata: {
      toolName: 'AutoBuild AI',
      toolVersion: TOOL_VERSION,
      filename: record.filename,
      analysisDate: record.uploadDate,
      generatedAt: new Date().toISOString(),
    },
    disclaimer:
      'AI-generated suggestions are not verified fixes. Review all recommendations before applying to production code.',
    summary: {
      totalErrors: s.totalErrors,
      totalWarnings: s.totalWarnings,
      bySeverity: s.bySeverity,
      byCategory: s.byCategory,
    },
    errors: record.errors.map((e) => ({
      ...e,
      source: 'detected' as const,
      aiAnalysis: {
        ...e.aiAnalysis,
        aiGenerated: true,
        label: 'AI-Generated — Not Verified',
      },
    })),
  };
}
