# AutoBuild AI — Python FastAPI Backend

Example backend that receives a build log file, scans it line by line, and returns
detected errors/warnings as JSON. The React frontend calls `POST /api/analyze`
with `multipart/form-data` when `VITE_API_BASE_URL` is set.

## Run locally (outside Bolt)

Python cannot run inside the Bolt browser preview. Run this on your own machine:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API is then available at http://localhost:8000. Interactive docs: http://localhost:8000/docs

## Connecting the frontend

Create a `.env` file in the project root:

```
VITE_API_BASE_URL=http://localhost:8000
```

Then restart the Vite dev server. When this variable is set, the upload page
sends files to the Python backend; if the variable is not set (or the backend
is unreachable), the existing in-browser analysis is used as a fallback.

## Endpoints

| Method | Path          | Description                              |
|--------|---------------|------------------------------------------|
| GET    | /api/health   | Health check                              |
| POST   | /api/analyze  | Analyze a `.log`/`.txt` file (multipart)  |

## Detected categories

CMake, Conan, Ninja, Compiler, Linker, Pre/Post Build, Test Failure, Build System.

Severity levels: Critical, Error, Warning, Info — detected from the same
keyword patterns used by the in-browser parser.
