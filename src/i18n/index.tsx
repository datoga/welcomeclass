import { createContext, createSignal, useContext, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { en, type Locale } from "./locales/en";
import { es } from "./locales/es";
import { landingEn, landingEs, type LandingLocale } from "./locales/landing";
import { teachEn, teachEs, type TeachLocale } from "./locales/teach";

export type Language = "en" | "es";
/** Full locale: in-app strings plus the landing and teacher-portal strings. */
export type AppLocale = Locale & { landing: LandingLocale; teach: TeachLocale };
export const LOCALES: Record<Language, AppLocale> = {
  en: { ...en, landing: landingEn, teach: teachEn },
  es: { ...es, landing: landingEs, teach: teachEs },
};
const STORAGE_KEY = "welcomeclass:language";

export function detectLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "es") return stored;
    const browser = navigator.language?.toLowerCase() ?? "";
    if (browser.startsWith("es")) return "es";
  } catch {
    /* storage unavailable */
  }
  return "en";
}

interface I18nContextValue {
  locale: Accessor<AppLocale>;
  language: Accessor<Language>;
  setLanguage: (lang: Language) => void;
  t: Accessor<AppLocale>;
}

const I18nContext = createContext<I18nContextValue>();

export function I18nProvider(props: { children: JSX.Element }) {
  const [language, setLanguageSignal] = createSignal<Language>(detectLanguage());
  const setLanguage = (lang: Language) => {
    setLanguageSignal(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage unavailable */
    }
  };
  const locale = () => LOCALES[language()];
  const value: I18nContextValue = { locale, language, setLanguage, t: locale };
  return <I18nContext value={value}>{props.children}</I18nContext>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider.");
  return ctx;
}

export function flattenKeys(obj: unknown, prefix = ""): string[] {
  const keys: string[] = [];
  if (obj && typeof obj === "object") {
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof value === "string") keys.push(path);
      else keys.push(...flattenKeys(value, path));
    }
  }
  return keys;
}
