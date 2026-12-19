import type { AnalysisSummary, Category, DetectedError, Severity } from '@/types';
import { emptySummary } from '@/types';
import { buildDetectedError } from './mockAI';

const FILE_REF_RE = /(\S+\.(?:c|cpp|h|hpp|cmake|py)):([\d]+)/;

function detectSeverity(line: string): Severity | null {
  if (/CRITICAL|fatal error/i.test(line)) return 'Critical';
  if (/\berror\b|error:/.test(line) && (/\berror:/.test(line) || /\bError\b/.test(line))) return 'Error';
  if (/\bwarning:|\bWarning\b/.test(line)) return 'Warning';
  if (/\bnote:|\binfo:/.test(line)) return 'Info';
  return null;
}

function detectCategory(line: string): Category {
  if (/CMake Error|CMakeLists|\.cmake|-- Could NOT find|target_link_libraries|find_package/i.test(line)) return 'CMake';
  if (/conan|ConanException|\[Conan\]|conanfile|package not found|ERROR: Package/i.test(line)) return 'Conan';
  if (/undefined reference|multiple definition|collect2|ld:|cannot find -l|linker|\bld\b|region .*overflowed|\.elf|\.map/i.test(line)) return 'Linker';
  if (/pre-build|post-build|objcopy|script failed|command not found|permission denied|shell/i.test(line)) return 'Pre/Post Build';
  if (/\[  FAILED  \]|ctest|gtest|assertion|FAILED/i.test(line)) return 'Test Failure';
  if (/\S+\.(?:c|cpp|h|hpp):\d+:\d+:/.test(line) || /arm-none-eabi-(gcc|g\+\+)|clang|\bgcc\b|\bg\+\+/.test(line)) return 'Compiler';
  return 'Build System';
}

export function analyzeLog(rawLog: string) {
  const lines = rawLog.split('\n');
  const summary = emptySummary();
  const errors: DetectedError[] = [];

  lines.forEach((line, idx) => {
    const severity = detectSeverity(line);
    if (!severity) return;
    const category = detectCategory(line);
    const refMatch = FILE_REF_RE.exec(line);
    const fileReference = refMatch
      ? { file: refMatch[1].split(/[\\/]/).pop() ?? refMatch[1], line: parseInt(refMatch[2], 10) }
      : null;

    errors.push(
      buildDetectedError(
        crypto.randomUUID(),
        idx + 1,
        severity,
        category,
        line,
        fileReference,
      ),
    );

    if (severity === 'Critical' || severity === 'Error') summary.totalErrors += 1;
    if (severity === 'Warning') summary.totalWarnings += 1;
    if (severity === 'Critical') summary.totalCritical += 1;
    if (severity === 'Info') summary.totalInfo += 1;
    summary.byCategory[category] += 1;
    summary.bySeverity[severity] += 1;
  });

  return { errors, summary };
}
