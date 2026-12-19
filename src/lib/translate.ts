import { findPhraseTranslation } from "./phrasebook";

export interface TranslationResult {
  translation: string | null;
  provider: string;
  fallbackReason: string | null;
}

export async function translateText(
  text: string,
  sourceLanguage: string,
  targetLanguage: string,
): Promise<TranslationResult> {
  const offline = findPhraseTranslation(text, sourceLanguage, targetLanguage);
  if (offline) return { translation: offline, provider: "phrasebook", fallbackReason: null };
  if (sourceLanguage === targetLanguage) {
    return { translation: text, provider: "none", fallbackReason: null };
  }
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, sourceLanguage, targetLanguage }),
    });
    const data = (await response.json()) as TranslationResult & { error?: string };
    if (!response.ok) {
      return { translation: null, provider: "none", fallbackReason: data.error ?? "Translation failed." };
    }
    return { translation: data.translation, provider: data.provider, fallbackReason: data.fallbackReason };
  } catch {
    return { translation: null, provider: "none", fallbackReason: "No offline translation for this phrase yet" };
  }
}

export function speakText(text: string, lang: string): void {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === "ru" ? "ru-RU" : lang === "es" ? "es-ES" : "en-US";
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
