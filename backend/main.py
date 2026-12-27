from typing import Optional
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from parser import extract_text
from analyzer import analyze_resume
from database import save_analysis, get_recent_history

app = FastAPI(title="AI-Powered Resume Analyzer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/analyze")
async def analyze_endpoint(
    file: UploadFile = File(...),
    jd_file: Optional[UploadFile] = File(None),
):
    file_bytes = await file.read()

    if len(file_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Resume file size exceeds the 5 MB limit.")

    jd_text = ""
    if jd_file and jd_file.filename:
        jd_bytes = await jd_file.read()
        if len(jd_bytes) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Job Description file size exceeds the 5 MB limit.")
        try:
            jd_text = extract_text(jd_bytes, jd_file.filename)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=f"Job Description error: {str(e)}")

    try:
        raw_text = extract_text(file_bytes, file.filename)
        result = analyze_resume(raw_text, jd_text)
        resume_id = save_analysis(
            result["email"],
            file.filename,
            raw_text,
            result["ats_score"],
            result["extracted_skills"],
        )
        result["resume_id"] = resume_id
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@app.get("/api/history")
def history_endpoint():
    return {"history": get_recent_history()}
