"""Log line classifiers: severity + category detection."""

import re

FILE_REF_RE = re.compile(r"(\S+\.(?:c|cpp|h|hpp|cmake|py)):(\d+)")

_CMAKE_PAT = re.compile(
    r"CMake Error|CMakeLists|\.cmake|-- Could NOT find|target_link_libraries|find_package", re.I
)
_CONAN_PAT = re.compile(r"conan|ConanException|\[Conan\]|conanfile|package not found|ERROR: Package", re.I)
_LINKER_PAT = re.compile(
    r"undefined reference|multiple definition|collect2|ld:|cannot find -l|linker|\bld\b|region .*overflowed|\.elf|\.map", re.I
)
_PRE_POST_PAT = re.compile(r"pre-build|post-build|objcopy|script failed|command not found|permission denied|shell", re.I)
_TEST_PAT = re.compile(r"\[  FAILED  \]|ctest|gtest|assertion|FAILED", re.I)
_COMPILER_PAT = re.compile(
    r"\S+\.(?:c|cpp|h|hpp):\d+:\d+:|arm-none-eabi-(?:gcc|g\+\+)|clang|\bgcc\b|\bg\+\+", re.I
)
_NINJA_PAT = re.compile(r"\bninja\b|ninja: build stopped|ninja: error", re.I)


def detect_severity(line: str) -> str | None:
    if re.search(r"CRITICAL|fatal error", line, re.I):
        return "Critical"
    if re.search(r"\berror\b", line) or re.search(r"error:", line) or re.search(r"\bError\b", line) or re.search(r"\bERROR\b", line):
        return "Error"
    if re.search(r"\bFAILED\b|\bfailure\b", line):
        return "Error"
    if re.search(r"\bwarning:|\bWarning\b", line):
        return "Warning"
    if re.search(r"\bnote:|\binfo:", line, re.I):
        return "Info"
    if re.search(r"\bfail(ed|ure)\b", line, re.I):
        return "Error"
    return None


def detect_category(line: str) -> str:
    # Ninja is checked before the generic Build System fallback so it gets its own
    # category when requested, but keeps the ordering compatible with CMake/Conan/etc.
    if _CMAKE_PAT.search(line):
        return "CMake"
    if _CONAN_PAT.search(line):
        return "Conan"
    if _NINJA_PAT.search(line):
        return "Ninja"
    if _LINKER_PAT.search(line):
        return "Linker"
    if _PRE_POST_PAT.search(line):
        return "Pre/Post Build"
    if _TEST_PAT.search(line):
        return "Test Failure"
    if _COMPILER_PAT.search(line):
        return "Compiler"
    return "Build System"


def extract_file_reference(line: str) -> dict | None:
    m = FILE_REF_RE.search(line)
    if not m:
        return None
    path = m.group(1)
    return {"file": path.split("/")[-1].split("\\")[-1], "line": int(m.group(2))}


def analyze_log(raw_log: str) -> dict:
    """Parse a raw build log and return errors + summary in the shared JSON shape."""
    summary = {
        "totalErrors": 0,
        "totalWarnings": 0,
        "totalCritical": 0,
        "totalInfo": 0,
        "byCategory": {
            "CMake": 0,
            "Build System": 0,
            "Conan": 0,
            "Compiler": 0,
            "Linker": 0,
            "Pre/Post Build": 0,
            "Test Failure": 0,
            "Ninja": 0,
        },
        "bySeverity": {"Critical": 0, "Error": 0, "Warning": 0, "Info": 0},
    }
    errors = []

    for idx, line in enumerate(raw_log.split("\n"), start=1):
        severity = detect_severity(line)
        if not severity:
            continue
        category = detect_category(line)
        entry = {
            "lineNumber": idx,
            "severity": severity,
            "category": category,
            "message": line,
            "fileReference": extract_file_reference(line),
            "aiAnalysis": None,
        }
        errors.append(entry)

        if severity in ("Critical", "Error"):
            summary["totalErrors"] += 1
        if severity == "Warning":
            summary["totalWarnings"] += 1
        if severity == "Critical":
            summary["totalCritical"] += 1
        if severity == "Info":
            summary["totalInfo"] += 1
        if category in summary["byCategory"]:
            summary["byCategory"][category] += 1
        summary["bySeverity"][severity] += 1

    return {"errors": errors, "summary": summary}
