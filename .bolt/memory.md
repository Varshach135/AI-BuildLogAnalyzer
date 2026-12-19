# Project memory

## Product intent & audience

- **AutoBuild AI**: web app for parsing and analyzing automotive embedded software build logs (`.log`/`.txt`), classifying errors, and providing AI-suggested (mock, demo-mode) fixes.
- Target users: automotive embedded developers (ECU targets, AUTOSAR, CAN stack, cross-compilation with `arm-none-eabi-gcc`).
- Client-only MVP: all persistence via **localStorage**; no backend. Pre-seeded sample analysis (CAN gateway ECU build failure) ensures no empty states on first load; "Clear All History" persists until browser storage is wiped.
- Five pages: Dashboard (metrics, category bar chart, severity pie chart, recent analyses), Upload Build Logs, AI Error Analysis, Analysis History, Reports (JSON download with disclaimer).
- Sidebar shows pulsing "AI Backend: Demo Mode" indicator — placeholder for future backend integration.

## Brand personality & voice

- Technical, precise, trust-focused tooling product.
- AI output must always be clearly distinguished from detected data: 🤖 icon + muted "AI-Generated — Not Verified" label; disclaimers in analysis panel and exported reports ("not verified fixes; review before applying to production").
- Never fabricate log content — only render lines extracted from the uploaded file.

## Visual design & UX direction

- Electric blue as primary accent (prominent "Analyze Log" button); Tailwind CSS, lucide-react icons (per `.bolt/prompt` conventions — JSX, hooks, no extra UI packages).
- Dark monospace panel for raw log preview with line numbers.
- Drag-and-drop upload zone: dashed border, upload icon, accept only `.log`/`.txt` with clear rejection message for other formats.
- Severity badge colors: Critical red, Error orange, Warning yellow, Info blue.
- Recharts for bar (errors by category: CMake, Build System, Conan, Compiler, Linker, Pre/Post Build, Test Failures) and pie (severity) charts on Dashboard.
- Interactive patterns: filterable/sortable analysis table with multi-select category/severity filters, text search, clear-filters button; row click highlights error and loads its AI analysis; toast notifications for uploads, analysis completion, downloads, history clearing; confirmation dialogs for destructive actions.

## Decisions, constraints & rationale

- localStorage persistence chosen explicitly (self-contained MVP, no backend); data stays on the user's machine.
- Client-side line-by-line log parser with ordered category classification: CMake → Conan → Compiler → Linker → Pre/Post Build → Test Failure → Build System fallback; severity via keyword matching (`fatal error`/`CRITICAL` → Critical, `error:` → Error, `warning:` → Warning, `note:`/`info:` → Info).
- Source file extraction regex: `(\S+\.(c|cpp|h|hpp|cmake|py)):([\d]+)`; store 1-indexed line number and full raw log line.
- Data model: analysis objects with `id`, `filename`, `uploadDate`, `rawLog`, `errors[]` (severity, category, message, fileReference, aiAnalysis with `source: "ai-generated"`, summary, rootCauses, suggestedFixes, docLinks), and computed `summary` (counts by category/severity).
- Mock AI responses are automotive-specific (Conan packages like `libcanstack/2.3.1`, CMake toolchain files, arm-none-eabi-gcc, CAN driver sources, linker `.elf` issues, post-build scripts) until a real backend is connected.
- Sample log seeded in localStorage includes Conan missing dependency, CMake toolchain error, compiler errors in `can_driver.c`, undefined reference linker error, post-build script failure, and 2+ warnings.
- Report export: structured JSON (metadata, summary breakdown, full error list, AI results marked AI-generated, disclaimer included).

## Open questions & assumptions

- Real AI backend is not yet integrated; all analysis is mock/demo. Backend contract (API shape, auth) undefined.
- Assumption: localStorage capacity is sufficient for raw logs + analyses; large log files may need truncation or limits (untested).
- No authentication/user accounts in MVP — single-user, per-browser data.
- Report format is JSON-only; PDF/HTML export may be requested later.
- Parser edge cases (multi-line errors, unusual toolchain formats) may need refinement with real-world logs.