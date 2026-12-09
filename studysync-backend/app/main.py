"""
StudySync AI — FastAPI entrypoint.

Run with (from backend/):
    uvicorn app.main:app --reload
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database.database import init_db
from app.api import auth, documents, notes, quiz, knowledge_gap, exam_trends, teacher, system, proctor

app = FastAPI(
    title="StudySync AI",
    description="AI-powered academic platform for students and teachers (RAG + local LLM)",
    version="0.1.0",
)

ALLOWED_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
}

# Allow the Vite dev server (and any local dev ports) to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(ALLOWED_ORIGINS),
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """
    Starlette special-cases handlers registered for the bare `Exception` class
    (see Starlette's Application.build_middleware_stack): they're routed to
    ServerErrorMiddleware, which sits OUTSIDE CORSMiddleware in the stack.
    That means a response from this handler never passes through CORSMiddleware's
    header injection, no matter what it returns — so without doing it manually
    here, the browser sees a response with no Access-Control-Allow-Origin header
    and reports a misleading "blocked by CORS policy" error that hides the real
    500 (e.g. Ollama being unreachable during quiz/notes/question-paper generation).
    """
    origin = request.headers.get("origin")
    headers = {}
    if origin and ("localhost" in origin or "127.0.0.1" in origin):
        headers["Access-Control-Allow-Origin"] = origin
        headers["Access-Control-Allow-Credentials"] = "true"
        headers["Vary"] = "Origin"

    return JSONResponse(
        status_code=500,
        content={"detail": f"Something went wrong on the server: {exc}"},
        headers=headers,
    )


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/")
def root():
    return {"status": "ok", "service": "StudySync AI backend"}


app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(notes.router)
app.include_router(quiz.router)
app.include_router(knowledge_gap.router)
app.include_router(exam_trends.router)
app.include_router(teacher.router)
app.include_router(system.router)
app.include_router(proctor.router)

