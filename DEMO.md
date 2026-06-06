# Multilingual Content Translator — Demo Guide

A full-stack language translation web app built with **React + FastAPI**, powered by **Google Translate for free — no API key required**.

---

## What It Does

Paste any text, pick a target language, and get an instant translation in the native script of that language — Hindi in Devanagari (आप कहाँ से हैं?), Japanese in Kanji (おはようございます), Arabic right-to-left (مرحبا), and so on across 133 languages.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript |
| Backend | Python 3.11 + FastAPI |
| Translation | Google Translate (unofficial public endpoint — **no API key**) |
| Fonts | Inter (UI) + Noto Sans (multi-script output) |

---

## Does This Use a Google API Key?

**No.** The backend calls this public endpoint directly:

```
GET https://translate.googleapis.com/translate_a/single
    ?client=gtx
    &sl=auto        ← source language (auto = detect)
    &tl=hi          ← target language
    &dt=t
    &q=Hello+world
```

This is the same endpoint used by the Google Translate browser widget embedded on third-party websites. It requires:
- No API key
- No Google account
- No billing setup

The response is a JSON array. We read `data[0][i][0]` for each chunk — this field always contains the **native-script translation** (Devanagari, Arabic, CJK, etc.), not the romanized/transliterated version.

---

## API Endpoints

### `GET /`
Health check.
```json
{ "status": "ok", "message": "Content Translator API is running" }
```

### `GET /languages`
Returns all 133 supported languages sorted alphabetically.
```json
[
  { "code": "af", "name": "Afrikaans" },
  { "code": "ar", "name": "Arabic" },
  { "code": "hi", "name": "Hindi" },
  ...
]
```

### `POST /translate`
Translates text between any two languages.

**Request:**
```json
{
  "text": "Where are you from?",
  "source_lang": "auto",
  "target_lang": "hi"
}
```

**Response:**
```json
{
  "translated_text": "आप कहाँ से हैं?",
  "source_lang": "auto",
  "target_lang": "hi",
  "char_count": 19
}
```

**Validation rules:**
- `text` — required, 1–5000 characters
- `source_lang` — defaults to `"auto"` (auto-detect)
- `target_lang` — required, must be a valid language code

---

## Live Translation Examples

| Input (English) | Target | Output |
|-----------------|--------|--------|
| Hello, how are you? | Hindi | नमस्ते, आप कैसे हैं? |
| Good morning! | Japanese | おはようございます！ |
| The quick brown fox | Spanish | El veloz zorro marrón |
| Thank you very much | Arabic | شكرا جزيلا |
| I love coding | French | J'adore coder |
| Where are you from? | Korean | 어디서 왔어요? |

---

## UI Features

- **Auto-detect** source language — no need to specify what language you typed
- **⇄ Swap** — flip source/target languages and swap the text in one click
- **Character counter** — shows live count with a limit of 5000 characters
- **Copy to clipboard** — one-click copy of translated output
- **⌘ Enter** keyboard shortcut to trigger translation
- **Loading states** — spinner on button + animated dots in output panel
- **Error handling** — friendly messages for network errors, bad inputs, unsupported language pairs
- **Responsive** — stacks to single column on mobile

---

## Deploying to Vercel (Free)

Both the frontend and backend can be deployed to Vercel's **Hobby plan (free)** as two separate projects. No credit card required.

---

### Step 1 — Push to GitHub

```bash
cd /path/to/content-translator
git init && git add . && git commit -m "initial commit"
# create a repo on GitHub, then:
git remote add origin https://github.com/<you>/content-translator.git
git push -u origin main
```

---

### Step 2 — Deploy the Backend

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. **Root Directory** → set to `backend`
4. Framework Preset → **Other**
5. Click **Deploy** — Vercel detects `vercel.json` and runs the Python function

Copy the deployed URL, e.g. `https://content-translator-api.vercel.app`

---

### Step 3 — Deploy the Frontend

1. **Add New Project** again on Vercel (same repo, different config)
2. **Root Directory** → set to `frontend`
3. Framework Preset → **Vite** (auto-detected)
4. Under **Environment Variables** add:

| Name | Value |
|------|-------|
| `VITE_API_URL` | `https://content-translator-api.vercel.app` |

5. Click **Deploy**

Your app is live at e.g. `https://content-translator.vercel.app` 🎉

---

### Optional — Pin the CORS origin

In the **backend** Vercel project → Settings → Environment Variables, add:

| Name | Value |
|------|-------|
| `ALLOWED_ORIGINS` | `https://content-translator.vercel.app` |

Then redeploy the backend. This locks down the API to only accept requests from your frontend domain.

---

## Running Locally

### 1. Start the Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
→ API live at `http://localhost:8000`  
→ Swagger UI at `http://localhost:8000/docs`

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
→ App live at `http://localhost:5173`

---

## Project Structure

```
content-translator/
├── DEMO.md                          ← you are here
├── README.md
├── backend/
│   ├── main.py                      ← FastAPI app + translation logic
│   └── requirements.txt
└── frontend/
    ├── index.html
    └── src/
        ├── api/
        │   └── translator.ts        ← fetch wrappers for /languages and /translate
        ├── components/
        │   ├── LanguageSelector.tsx  ← reusable language dropdown
        │   └── TranslatorPanel.tsx  ← main UI: input, output, swap, copy
        ├── App.tsx                  ← root component, loads language list
        ├── index.css                ← all styles (no UI framework)
        └── main.tsx
```

---

## Limitations

- **Rate limiting** — the public Google endpoint may throttle very high-volume requests (not an issue for demo or personal use)
- **5000 character limit** — enforced on both frontend and backend
- **No history** — translations are stateless; nothing is saved
