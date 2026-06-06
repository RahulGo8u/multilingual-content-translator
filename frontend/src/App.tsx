import { useEffect, useState } from "react";
import { fetchLanguages, type Language } from "./api/translator";
import TranslatorPanel from "./components/TranslatorPanel";

export default function App() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetchLanguages()
      .then(setLanguages)
      .catch(() => setLoadError(true));
  }, []);

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 8l6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/>
                <path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>
              </svg>
            </span>
            <div className="logo-title">
              <span className="logo-text">Multilingual Content Translator</span>
              <span className="logo-sub">133 languages · Instant · Free</span>
            </div>
          </div>
          <span className="powered-by">Powered by Google Translate</span>
        </div>
      </header>

      <main className="main">
        {loadError ? (
          <div className="fatal-error">
            <p>⚠️ Could not connect to the translation API.</p>
            <p>Make sure the backend is running at <code>http://localhost:8000</code></p>
          </div>
        ) : languages.length === 0 ? (
          <div className="loading-screen">
            <span className="spinner large" />
            <p>Loading languages…</p>
          </div>
        ) : (
          <div className="page-content">
            <div className="hero">
              <h1 className="hero-title">Translate anything, instantly</h1>
              <p className="hero-sub">Paste text in any language and get an accurate translation in seconds — no sign-up, no API key, completely free.</p>
            </div>
            <TranslatorPanel languages={languages} />
          </div>
        )}
      </main>
    </div>
  );
}
