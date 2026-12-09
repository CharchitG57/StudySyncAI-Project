# StudySync AI Backend

## Recommended runtime
- Python 3.12
- Ollama with `llama3.1` and `nomic-embed-text`

## Windows setup
```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt

ollama pull llama3.1
ollama pull nomic-embed-text

python -m uvicorn app.main:app --reload --port 8000
```

The application stores SQLite, ChromaDB, and uploads relative to this backend
folder, so it can be launched from VS Code, PowerShell, or another working
directory without path-related failures.

### Teacher registration
Teacher registration is open for the local demo when `TEACHER_REGISTRATION_CODE`
is empty. Set that variable in `.env` to require a code for teacher accounts.
