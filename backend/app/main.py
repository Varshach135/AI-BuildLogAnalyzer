import json
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import detectors

app = FastAPI(title="AutoBuild AI Log Analyzer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {".log", ".txt"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)):
    if file.filename is None:
        raise HTTPException(status_code=400, detail="No filename provided")

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload a .log or .txt file.")

    content_bytes = await file.read()
    if len(content_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large (max 10 MB)")

    try:
        raw_log = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        try:
            raw_log = content_bytes.decode("latin-1")
        except Exception:
            raise HTTPException(status_code=400, detail="Could not decode file as text")

    result = detectors.analyze_log(raw_log)

    return JSONResponse(
        {
            "filename": file.filename,
            "errors": result["errors"],
            "summary": result["summary"],
            "disclaimer": "Pattern-based detection only. Not a substitute for reviewing the full build log.",
        }
    )
