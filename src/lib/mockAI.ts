import type { AIAnalysis, Category, DetectedError, Severity } from '@/types';

const DOC_LINKS: Record<Category, { label: string; url: string }[]> = {
  CMake: [
    { label: 'CMake Documentation', url: 'https://cmake.org/cmake/help/latest/' },
    { label: 'CMake Toolchain Files', url: 'https://cmake.org/cmake/help/latest/manual/cmake-toolchains.7.html' },
  ],
  Conan: [
    { label: 'Conan Center', url: 'https://conan.io/center' },
    { label: 'Conan Commands Reference', url: 'https://docs.conan.io/2/reference/commands.html' },
  ],
  Compiler: [
    { label: 'GCC Warning Options', url: 'https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html' },
    { label: 'arm-none-eabi-gcc Toolchain', url: 'https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads' },
  ],
  Linker: [
    { label: 'GNU ld Manual', url: 'https://sourceware.org/binutils/docs/ld/' },
    { label: 'GCC Link Options', url: 'https://gcc.gnu.org/onlinedocs/gcc/Link-Options.html' },
  ],
  'Pre/Post Build': [
    { label: 'CMake Build Events', url: 'https://cmake.org/cmake/help/latest/command/add_custom_command.html' },
    { label: 'CMake add_custom_target', url: 'https://cmake.org/cmake/help/latest/command/add_custom_target.html' },
  ],
  'Test Failure': [
    { label: 'CTest Documentation', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
    { label: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
  ],
  'Build System': [
    { label: 'CMake Documentation', url: 'https://cmake.org/cmake/help/latest/' },
    { label: 'Ninja Manual', url: 'https://ninja-build.org/manual.html' },
  ],
};

type Template = {
  severity: Severity;
  category: Category;
  summary: string;
  rootCauses: string[];
  suggestedFixes: string[];
};

function classifyTemplate(severity: Severity, category: Category, message: string): Template {
  const ref = /\b[A-Za-z0-9_./\\-]+\.(?:c|cpp|h|hpp|cmake|py)\b/.exec(message)?.[0] ?? 'the affected source file';
  const fileName = ref.split(/[\\/]/).pop() ?? ref;

  switch (category) {
    case 'CMake':
      return {
        severity,
        category,
        summary: `CMake configuration failed while processing ${fileName}. The build system could not complete the configure/generate step, so no compilation was started.`,
        rootCauses: [
          'find_package() could not locate a required package in the CMAKE_PREFIX_PATH or the Conan-provided toolchain',
          'A target references a library or source file that does not exist in the current CMakeLists.txt',
          'The CMake toolchain file for the arm-none-eabi cross-compiler is missing or contains an invalid path',
          'Incompatible CMake policy or minimum version requirements between the project and installed CMake',
        ],
        suggestedFixes: [
          `Open ${fileName} and verify the referenced package/target exists and is spelled correctly`,
          'Run conan install with the correct profile so the generated toolchain and dependency paths are passed to CMake',
          'Re-run cmake with -DCMAKE_TOOLCHAIN_FILE pointing at a valid arm-none-eabi toolchain file',
          'Delete the build cache directory and reconfigure from scratch to rule out stale cache entries',
        ],
      };
    case 'Conan':
      return {
        severity,
        category,
        summary: `A Conan dependency required by this ECU project could not be resolved. The package manager could not provide a matching recipe or binary, so dependency installation failed before the build started.`,
        rootCauses: [
          'The required package version is not available in the configured Conan remote (e.g. conancenter or an internal company remote)',
          'The Conan profile does not match the package settings (compiler.version, arch, build_type)',
          'The recipe requires a recipe revision that was pruned or is only on an internal artifact repository',
          'The Conan cache on this machine is missing the package and no remote is reachable',
        ],
        suggestedFixes: [
          'Run "conan search <package>/<version>@ -r=all" to confirm which remote hosts a matching version',
          'Verify conanfile.txt / conanfile.py lists the correct requirement, then run "conan install" with the project profile',
          'If the package is internal, confirm the internal remote is configured and reachable from this machine',
          'Consider using "conan lock add" to pin a known-good version for reproducible ECU builds',
        ],
      };
    case 'Compiler':
      return {
        severity,
        category,
        summary: `The arm-none-eabi cross-compiler reported a problem while compiling ${fileName}. The translation unit was rejected and the object file was not produced.`,
        rootCauses: [
          `A function, type, or macro used in ${fileName} is not declared in the included headers`,
          'An AUTOSAR-generated header (e.g. from RTE generation) was not generated before compilation started',
          'Incompatible compiler flags between the toolchain file and the target-specific source flags',
          'A type mismatch or implicit conversion flagged by -Werror (treated as an error in this project)',
        ],
        suggestedFixes: [
          `Inspect ${fileName} at the reported line and check that all required headers are included`,
          'Run the RTE/BSW code generation step before compilation so generated headers are present',
          'Reproduce locally with the same flags: arm-none-eabi-gcc with the project toolchain file settings',
          'If a warning is promoted to an error by -Werror, fix the underlying issue rather than suppressing it',
        ],
      };
    case 'Linker':
      return {
        severity,
        category,
        summary: `The linker failed while producing the final ECU image. One or more symbols could not be resolved or a linker section did not fit, so the ELF binary was not generated.`,
        rootCauses: [
          'A function is declared and called but its implementation (object file or library) is not linked into the target',
          'The corresponding source file is missing from the CMake target_sources / target_link_libraries list',
          'A CAN stack or driver library was not installed by Conan and therefore not passed to the linker',
          'The linker script memory regions do not match the ECU target flash/RAM layout',
        ],
        suggestedFixes: [
          'Search the codebase for the unresolved symbol definition and confirm the file is part of the CMake target',
          'Check target_link_libraries for the target and add the missing library or object archive',
          'Verify the Conan dependency providing the symbol was installed and its generated .cmake config is linked',
          'Review the linker script (.ld) memory regions against the ECU datasheet if a section overflowed',
        ],
      };
    case 'Pre/Post Build':
      return {
        severity,
        category,
        summary: `A pre-build or post-build step failed during the build pipeline. Even if compilation succeeded, this custom step (script or command) returned a non-zero exit code and failed the build.`,
        rootCauses: [
          'The script is not executable on this machine (missing execute permission or wrong interpreter path)',
          'The script references a tool (objcopy, CRC checker, CRC/binutil) that is not on PATH in this environment',
          'The script expects files produced by an earlier step that did not run or ran out of order',
          'A post-build step such as checksum/CRC generation or binary conversion failed on its inputs',
        ],
        suggestedFixes: [
          'Run the failing command manually from the build directory to see the full error output',
          'Ensure the script has execute permission (chmod +x) and a correct shebang line',
          'Add the required tools to PATH or install them via the toolchain setup script for this project',
          'Check the CMake add_custom_command ordering/dependencies so the step runs after its inputs exist',
        ],
      };
    case 'Test Failure':
      return {
        severity,
        category,
        summary: `One or more tests failed during the test phase of the build. The build pipeline halted because test failures block promotion of this ECU software version.`,
        rootCauses: [
          'Recent code changes altered behavior covered by the failing test without updating the test expectation',
          'The test environment (target simulator, mock CAN bus, test fixtures) is not configured correctly',
          'Timing or race conditions in a test that depends on scheduling or mocked peripherals',
          'The test data or golden reference file is outdated compared to the current interface specification',
        ],
        suggestedFixes: [
          'Run the failing test locally via ctest -R <test_name> --output-on-failure for the full log',
          'Compare the actual vs expected values and decide whether code or test needs to change',
          'Check whether the failing test depends on mocked CAN/ECU signals that changed in this branch',
          'If the change is intentional, update the test and reference data, then have it reviewed by the test owner',
        ],
      };
    default:
      return {
        severity,
        category,
        summary: `The build system reported a problem that does not match a specific tool category. Treat it as a build-system-level failure and inspect the surrounding log context.`,
        rootCauses: [
          'A generic build tool (Ninja/Make) reported an error unrelated to a specific source file',
          'A step in the build graph failed and its error surfaced through the parent command',
          'An environment or toolchain path issue reported by the build driver',
          'A transient filesystem or permission problem during output generation',
        ],
        suggestedFixes: [
          'Scroll to the first error above this line in the raw log to find the root failure',
          'Re-run the build with verbose output to capture the exact failing command',
          'Verify the build environment (PATH, toolchain versions) matches the project setup guide',
          'Clean the affected target and rebuild to rule out stale intermediate artifacts',
        ],
      };
  }
}

export function buildAIAnalysis(severity: Severity, category: Category, message: string): AIAnalysis {
  const t = classifyTemplate(severity, category, message);
  return {
    source: 'ai-generated',
    summary: t.summary,
    rootCauses: t.rootCauses,
    suggestedFixes: t.suggestedFixes,
    docLinks: DOC_LINKS[category],
  };
}

export function buildDetectedError(
  id: string,
  lineNumber: number,
  severity: Severity,
  category: Category,
  message: string,
  fileReference: DetectedError['fileReference'],
): DetectedError {
  return {
    id,
    lineNumber,
    severity,
    category,
    message,
    fileReference,
    aiAnalysis: buildAIAnalysis(severity, category, message),
  };
}
