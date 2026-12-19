export type Severity = 'Critical' | 'Error' | 'Warning' | 'Info';

export type Category =
  | 'CMake'
  | 'Build System'
  | 'Conan'
  | 'Compiler'
  | 'Linker'
  | 'Pre/Post Build'
  | 'Test Failure';

export interface FileReference {
  file: string;
  line: number;
}

export interface DocLink {
  label: string;
  url: string;
}

export interface AIAnalysis {
  source: 'ai-generated';
  summary: string;
  rootCauses: string[];
  suggestedFixes: string[];
  docLinks: DocLink[];
}

export interface DetectedError {
  id: string;
  lineNumber: number;
  severity: Severity;
  category: Category;
  message: string;
  fileReference: FileReference | null;
  aiAnalysis: AIAnalysis;
}

export interface AnalysisSummary {
  totalErrors: number;
  totalWarnings: number;
  totalCritical: number;
  totalInfo: number;
  byCategory: Record<Category, number>;
  bySeverity: Record<Severity, number>;
}

export interface AnalysisRecord {
  id: string;
  filename: string;
  uploadDate: string;
  rawLog: string;
  errors: DetectedError[];
  summary: AnalysisSummary;
}

export interface Toast {
  id: string;
  message: string;
  kind: 'success' | 'error' | 'info';
}

export const CATEGORIES: Category[] = [
  'CMake',
  'Build System',
  'Conan',
  'Compiler',
  'Linker',
  'Pre/Post Build',
  'Test Failure',
];

export const SEVERITIES: Severity[] = ['Critical', 'Error', 'Warning', 'Info'];

export function emptySummary(): AnalysisSummary {
  return {
    totalErrors: 0,
    totalWarnings: 0,
    totalCritical: 0,
    totalInfo: 0,
    byCategory: {
      CMake: 0,
      'Build System': 0,
      Conan: 0,
      Compiler: 0,
      Linker: 0,
      'Pre/Post Build': 0,
      'Test Failure': 0,
    },
    bySeverity: { Critical: 0, Error: 0, Warning: 0, Info: 0 },
  };
}
