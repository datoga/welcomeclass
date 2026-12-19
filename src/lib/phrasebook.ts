// Classroom phrasebook. Russian is student-facing translation content;
// Spanish and English here are learning-content examples for the classroom.
export type LanguageCode = "ru" | "es" | "en";

export interface Phrase {
  id: string;
  category: "student" | "teacher";
  ru: string;
  es: string;
  en: string;
}

export const PHRASES: Phrase[] = [
  { id: "hello", category: "student", ru: "Здравствуйте", es: "Hola", en: "Hello" },
  { id: "good-morning", category: "student", ru: "Доброе утро", es: "Buenos días", en: "Good morning" },
  { id: "my-name", category: "student", ru: "Меня зовут…", es: "Me llamo…", en: "My name is…" },
  { id: "i-dont-understand", category: "student", ru: "Я не понимаю", es: "No entiendo", en: "I do not understand" },
  { id: "repeat-please", category: "student", ru: "Повторите, пожалуйста", es: "Repita, por favor", en: "Please repeat that" },
  { id: "speak-slowly", category: "student", ru: "Говорите, пожалуйста, медленнее", es: "Hable más despacio, por favor", en: "Please speak more slowly" },
  { id: "bathroom", category: "student", ru: "Можно выйти в туалет?", es: "¿Puedo ir al baño?", en: "May I go to the bathroom?" },
  { id: "water", category: "student", ru: "Можно попить воды?", es: "¿Puedo beber agua?", en: "May I drink some water?" },
  { id: "help", category: "student", ru: "Мне нужна помощь", es: "Necesito ayuda", en: "I need help" },
  { id: "homework", category: "student", ru: "Какое домашнее задание?", es: "¿Cuál es la tarea?", en: "What is the homework?" },
  { id: "page", category: "student", ru: "На какой мы странице?", es: "¿En qué página estamos?", en: "Which page are we on?" },
  { id: "finished", category: "student", ru: "Я закончил", es: "He terminado", en: "I have finished" },
  { id: "thank-you", category: "student", ru: "Спасибо", es: "Gracias", en: "Thank you" },
  { id: "goodbye", category: "student", ru: "До свидания", es: "Adiós", en: "Goodbye" },
  { id: "open-book", category: "teacher", ru: "Откройте учебник", es: "Abrid el libro", en: "Open your book" },
  { id: "page-number", category: "teacher", ru: "Страница десять", es: "Página diez", en: "Page ten" },
  { id: "listen-please", category: "teacher", ru: "Послушайте, пожалуйста", es: "Escuchad, por favor", en: "Please listen" },
  { id: "write-down", category: "teacher", ru: "Запишите это", es: "Copiad esto", en: "Write this down" },
  { id: "work-pairs", category: "teacher", ru: "Работайте в парах", es: "Trabajad en parejas", en: "Work in pairs" },
  { id: "five-minutes", category: "teacher", ru: "У вас пять минут", es: "Tenéis cinco minutos", en: "You have five minutes" },
  { id: "well-done", category: "teacher", ru: "Молодец", es: "Muy bien", en: "Well done" },
  { id: "quiet-please", category: "teacher", ru: "Тише, пожалуйста", es: "Silencio, por favor", en: "Quiet, please" },
  { id: "break-time", category: "teacher", ru: "Перерыв", es: "Recreo", en: "Break time" },
  { id: "tomorrow", category: "teacher", ru: "Завтра продолжим", es: "Mañana seguimos", en: "We continue tomorrow" },
];

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[¿?¡!.,;:…]+$/g, "")
    .replace(/\s+/g, " ");
}

export function findPhraseTranslation(text: string, from: string, to: string): string | null {
  const needle = normalizeText(text);
  if (!needle) return null;
  const fromKey = from as LanguageCode;
  const toKey = to as LanguageCode;
  for (const phrase of PHRASES) {
    if (normalizeText(phrase[fromKey] ?? "") === needle) return phrase[toKey];
    // Also match against the English text, so typed English works too.
    if (fromKey !== "en" && normalizeText(phrase.en) === needle) return phrase[toKey];
  }
  return null;
}

export function findPhrase(text: string): Phrase | undefined {
  const needle = normalizeText(text);
  return PHRASES.find(
    (p) =>
      normalizeText(p.ru) === needle || normalizeText(p.es) === needle || normalizeText(p.en) === needle,
  );
}
