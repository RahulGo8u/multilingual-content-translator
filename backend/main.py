import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from deep_translator import GoogleTranslator
import requests as http_requests

app = FastAPI(title="Content Translator API", version="1.0.0")

# ALLOWED_ORIGINS env var lets you pin exact production URLs.
# Falls back to allowing all Vercel preview deployments + localhost.
_env_origins = os.getenv("ALLOWED_ORIGINS", "")
_origins = (
    [o.strip() for o in _env_origins.split(",") if o.strip()]
    if _env_origins
    else [
        "http://localhost:5173",
        "http://localhost:3000",
        "https://*.vercel.app",
    ]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)


class TranslateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)
    source_lang: str = Field(default="auto")
    target_lang: str = Field(..., min_length=2)


class TranslateResponse(BaseModel):
    translated_text: str
    source_lang: str
    target_lang: str
    char_count: int


class LanguageItem(BaseModel):
    code: str
    name: str


@app.get("/")
def root():
    return {"status": "ok", "message": "Content Translator API is running"}


@app.get("/languages", response_model=list[LanguageItem])
def get_languages():
    """Return all supported language codes and human-readable names."""
    raw = GoogleTranslator().get_supported_languages(as_dict=True)
    languages = [LanguageItem(code=code, name=name.title()) for name, code in raw.items()]
    languages.sort(key=lambda x: x.name)
    return languages


def _google_translate(text: str, source: str, target: str) -> str:
    """
    Call the unofficial Google Translate endpoint directly.
    Parsing data[0][i][0] guarantees the native-script output
    (not the romanized transliteration that lives in data[0][i][2]).
    """
    resp = http_requests.get(
        "https://translate.googleapis.com/translate_a/single",
        params={
            "client": "gtx",
            "sl": source,
            "tl": target,
            "dt": "t",
            "q": text,
        },
        timeout=10,
    )
    if resp.status_code == 400:
        raise HTTPException(status_code=400, detail="Unsupported language pair.")
    resp.raise_for_status()

    data = resp.json()
    translated = "".join(
        chunk[0] for chunk in data[0] if chunk and chunk[0]
    )
    if not translated:
        raise HTTPException(status_code=422, detail="No translation returned. Try a different input.")
    return translated


@app.post("/translate", response_model=TranslateResponse)
def translate(req: TranslateRequest):
    """Translate text from source_lang to target_lang."""
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")

    try:
        translated = _google_translate(text, req.source_lang, req.target_lang)
    except HTTPException:
        raise
    except http_requests.exceptions.Timeout:
        raise HTTPException(status_code=504, detail="Translation service timed out. Please try again.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation service error: {str(e)}")

    return TranslateResponse(
        translated_text=translated,
        source_lang=req.source_lang,
        target_lang=req.target_lang,
        char_count=len(text),
    )
