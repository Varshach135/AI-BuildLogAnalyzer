# AI BuildLogAnalyzer

**Build-log analysis and troubleshooting for software engineering workflows**

AI BuildLogAnalyzer is a web application for uploading, inspecting, and classifying software build logs. It combines a **React + TypeScript** user interface with a **Python + FastAPI** backend to help developers investigate build failures across CMake, Conan, Ninja, compiler, and linker workflows.

> **Project status:** Working prototype under active development. Log-upload and analysis workflows have been tested with synthetic logs. Advanced LLM, RAG, Agentic AI, and direct Azure DevOps integrations are planned enhancements, not claimed as completed features.

## Features

- Upload and analyze `.log` and `.txt` build output.
- Detect common build errors and warnings.
- Classify CMake, Conan, Ninja, compiler, and linker messages.
- Display analysis results in a React dashboard.
- Use a Python FastAPI service for backend log processing.
- Test the backend independently using FastAPI's interactive API documentation.

Detection is pattern-based and may identify multiple messages arising from the same underlying failure. Results should be reviewed before treating them as confirmed root causes.

## Architecture at a Glance

![AI BuildLogAnalyzer architecture: upload, React dashboard, FastAPI, detectors, JSON results, charts](./architecture.png)

The diagram illustrates the intended local frontend-to-backend flow. Verify the browser Network tab to confirm your current frontend actually calls FastAPI.

**Visual in this file was generated with Microsoft Copilot.**

## Analysis Workflow

```mermaid
flowchart TD
    A[Select .log or .txt file] --> B[Upload in React dashboard]
    B --> C[FastAPI endpoint]
    C --> D[Python error detectors]
    D --> E{Detected issues?}
    E -->|Yes| F[Categorize errors and warnings]
    E -->|No| G[Report no detected issues]
    F --> H[Return JSON response]
    G --> H
    H --> I[Display dashboard results]
```

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Charts and UI | Recharts, Lucide React |
| Backend | Python, FastAPI, Uvicorn |
| Log detection | Python parsing and error-detection rules |
| Development | Bolt.new, Git, GitHub |

The repository may also include Supabase dependencies; their presence alone does not establish an active database integration.

## Project Structure

```text
AI-BuildLogAnalyzer/
├── backend/
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       └── detectors.py
├── src/
├── package.json
└── README.md
```

Other configuration files may be present depending on the current branch.

## Getting Started

### Prerequisites

- Git
- Node.js and npm compatible with the project's Vite version
- Python 3.10 or newer (subject to the backend's dependencies)

### 1. Clone the repository

```bash
git clone https://github.com/Varshach135/AI-BuildLogAnalyzer.git
cd AI-BuildLogAnalyzer
```

If your Python backend is only on the `feature/buildlog-enhancements` branch, switch to that branch first:

```bash
git fetch origin
git switch feature/buildlog-enhancements
```

### 2. Start the Python backend

Open a terminal in the repository:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**

```powershell
.venv\Scripts\Activate.ps1
```

**macOS/Linux**

```bash
source .venv/bin/activate
```

If `backend/requirements.txt` exists:

```bash
python -m pip install -r requirements.txt
```

Otherwise, for the basic FastAPI upload service:

```bash
python -m pip install fastapi uvicorn python-multipart
```

Run from the **backend** directory:

```bash
python -m uvicorn app.main:app --reload
```

The backend should be available at `http://127.0.0.1:8000`.

Open **http://127.0.0.1:8000/docs** to inspect and test the actual API endpoints. A `404` response at `/` does not necessarily mean the API failed to start.

### 3. Start the React frontend

Open a **second terminal** in the repository root:

```bash
npm install
npm run dev
```

Open the local URL displayed by Vite, commonly **http://localhost:5173**.

### 4. Configure frontend-to-backend communication

If the frontend is implemented to use `VITE_API_BASE_URL`, create a `.env.local` file in the repository root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Restart Vite after changing environment variables. This variable works only if the frontend API client actually reads it. The backend must allow the frontend origin through its CORS configuration.

## Testing

### Backend test using Swagger UI

1. Keep the Python backend running.
2. Open `http://127.0.0.1:8000/docs`.
3. Expand the file-upload/analysis endpoint defined in `backend/app/main.py`.
4. Select **Try it out**.
5. Upload a `.log` file and select **Execute**.
6. Check the HTTP status and JSON response.

The endpoint name and JSON schema depend on the current implementation. Do not assume the route is `/api/analyze` without checking `main.py` or Swagger UI.

### Frontend test

1. Keep both backend and frontend terminals running.
2. Open the Vite URL in your browser.
3. Upload a synthetic failure log and run the analysis.
4. Check that relevant error categories appear.
5. Upload a successful-build log and confirm that no failures are reported.
6. Open browser Developer Tools → **Network** → **Fetch/XHR** and confirm the frontend makes a request to the FastAPI backend.

If no request reaches port `8000`, the frontend may still be using local parsing and requires API wiring.

### Example synthetic failure log

```text
CMake Error at CMakeLists.txt:37 (find_package):
  Could not find a package configuration file provided by "ExampleLibrary".
ERROR: Conan dependency resolution failed
src/main.cpp:18:10: fatal error: missing_header.hpp: No such file or directory
/usr/bin/ld: undefined reference to `initialize_app()`
ninja: build stopped: subcommand failed.
```

Expected classifications include CMake, Conan, compiler, linker, and Ninja messages. Exact counts depend on grouping and detection rules.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Browser refuses `127.0.0.1:8000` | Start Uvicorn and leave its terminal running. |
| `/` returns 404 | Open `/docs`; a root route may not be defined. |
| `Could not import module app.main` | Run Uvicorn from the `backend` directory. |
| `No module named fastapi` | Install the backend Python dependencies. |
| Upload returns HTTP 422 | Confirm the form field matches the API parameter. |
| Frontend cannot call backend | Check API URL, CORS, network request, and server logs. |
| Results do not change between files | Verify the frontend is not showing mock or cached data. |

## Planned Enhancements

- LLM-assisted explanations and troubleshooting recommendations.
- RAG retrieval of historical build failures and verified resolutions.
- Agentic AI investigation with read-only diagnostic tools.
- Azure DevOps pipeline log retrieval through REST APIs.
- n8n notifications for failed builds.
- Historical trends, exportable reports, and automated regression tests.

## Security and Limitations

- Use synthetic, sanitized, or authorized logs for testing.
- Do not upload confidential customer build logs or secrets to public services.
- Keep API credentials in backend-managed secrets, never frontend code.
- Validate file type and size; handle malformed or oversized uploads safely.
- Treat generated troubleshooting suggestions as hypotheses until verified.
- Python running on your computer is **not** automatically deployed when you publish the Bolt frontend. A public deployment needs a separately hosted backend or another supported server-side implementation.

## Developer

**Varsha Chiluka**  
Software Integration | Azure DevOps & CI/CD Automation | AI Application Development

## Repository

[GitHub: Varshach135/AI-BuildLogAnalyzer](https://github.com/Varshach135/AI-BuildLogAnalyzer)
