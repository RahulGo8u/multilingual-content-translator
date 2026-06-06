# Multilingual Content Translator

A full-stack language translation app — React + Vite frontend, Python FastAPI backend, powered by Google Translate (free, no API key).

## Features

- Translate text across 133 languages
- Auto-detect source language
- Swap source/target languages with one click
- Copy translation to clipboard
- `⌘ Enter` keyboard shortcut to translate
- Clean, responsive UI

## Project Structure

```
content-translator/
├── backend/        # FastAPI API server
│   ├── main.py
│   └── requirements.txt
└── frontend/       # React + Vite app
    └── src/
        ├── api/            # API client
        └── components/     # UI components
```

## Running Locally

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API runs at `http://localhost:8000`  
Swagger docs at `http://localhost:8000/docs`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check |
| GET | `/languages` | List all supported languages |
| POST | `/translate` | Translate text |

### POST /translate

```json
// Request
{ "text": "Hello world", "source_lang": "auto", "target_lang": "es" }

// Response
{ "translated_text": "Hola mundo", "source_lang": "auto", "target_lang": "es", "char_count": 11 }
```
