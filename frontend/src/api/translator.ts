const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export interface Language {
  code: string;
  name: string;
}

export interface TranslateResponse {
  translated_text: string;
  source_lang: string;
  target_lang: string;
  char_count: number;
}

export async function fetchLanguages(): Promise<Language[]> {
  const res = await fetch(`${BASE_URL}/languages`);
  if (!res.ok) throw new Error("Failed to load languages");
  return res.json();
}

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslateResponse> {
  const res = await fetch(`${BASE_URL}/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      source_lang: sourceLang,
      target_lang: targetLang,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const msg =
      typeof data.detail === "string"
        ? data.detail
        : data.detail?.[0]?.msg ?? "Translation failed";
    throw new Error(msg);
  }
  return data;
}
