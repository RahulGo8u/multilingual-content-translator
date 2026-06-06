import { useState, useCallback } from "react";
import { type Language, translateText } from "../api/translator";
import LanguageSelector from "./LanguageSelector";

interface Props {
  languages: Language[];
}

const MAX_CHARS = 5000;

function IconSwap() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16V4m0 0L3 8m4-4l4 4" />
      <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function TranslatorPanel({ languages }: Props) {
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("es");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTranslate = useCallback(async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError(null);
    setOutputText("");
    try {
      const result = await translateText(inputText, sourceLang, targetLang);
      setOutputText(result.translated_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [inputText, sourceLang, targetLang]);

  const handleSwap = () => {
    if (sourceLang === "auto") return;
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
    setError(null);
  };

  const handleCopy = async () => {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleTranslate();
    }
  };

  const charPct = inputText.length / MAX_CHARS;

  return (
    <div className="translator-card">

      {/* ── Language bar ── */}
      <div className="lang-bar">
        <div className="lang-slot">
          <label className="lang-label">From</label>
          <LanguageSelector languages={languages} value={sourceLang} onChange={(v) => { setSourceLang(v); setError(null); }} includeAuto />
        </div>

        <button className="swap-btn" onClick={handleSwap} disabled={sourceLang === "auto"} title="Swap languages">
          <IconSwap />
        </button>

        <div className="lang-slot">
          <label className="lang-label">To</label>
          <LanguageSelector languages={languages} value={targetLang} onChange={(v) => { setTargetLang(v); setError(null); }} />
        </div>
      </div>

      {/* ── Text panels ── */}
      <div className="panels">

        {/* Input */}
        <div className="panel input-panel">
          <div className="panel-header">
            <span className="panel-tag">Source Text</span>
          </div>
          <textarea
            className="panel-textarea"
            placeholder="Type or paste text here…"
            value={inputText}
            onChange={(e) => setInputText(e.target.value.slice(0, MAX_CHARS))}
            onKeyDown={handleKeyDown}
            spellCheck
          />
          <div className="panel-footer">
            <div className="char-wrap">
              <div className="char-bar">
                <div
                  className={`char-fill ${charPct > 0.9 ? "danger" : charPct > 0.7 ? "warn" : ""}`}
                  style={{ width: `${charPct * 100}%` }}
                />
              </div>
              <span className={`char-count ${inputText.length >= MAX_CHARS ? "at-limit" : ""}`}>
                {inputText.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              </span>
            </div>
            <button className="translate-btn" onClick={handleTranslate} disabled={loading || !inputText.trim()}>
              {loading ? <span className="spinner" /> : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
                  </svg>
                  Translate
                </>
              )}
            </button>
          </div>
        </div>

        <div className="panel-divider" />

        {/* Output */}
        <div className="panel output-panel">
          <div className="panel-header">
            <span className="panel-tag">Translation</span>
          </div>

          <div className="output-body">
            {error ? (
              <div className="error-msg">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            ) : loading ? (
              <div className="loading-dots"><span /><span /><span /></div>
            ) : outputText ? (
              <p className="output-text">{outputText}</p>
            ) : (
              <div className="empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 8l6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>
                </svg>
                <p>Your translation will appear here</p>
              </div>
            )}
          </div>

          <div className="panel-footer output-footer">
            <span />
            <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={handleCopy} disabled={!outputText} title="Copy to clipboard">
              {copied ? <><IconCheck /> Copied</> : <><IconCopy /> Copy</>}
            </button>
          </div>
        </div>
      </div>

      {/* ── Footer hint ── */}
      <div className="card-footer">
        <span>Press <kbd>⌘ Enter</kbd> to translate instantly</span>
        <span className="footer-right">133 languages supported</span>
      </div>
    </div>
  );
}
