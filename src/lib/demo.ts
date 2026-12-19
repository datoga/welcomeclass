// Realistic demo lesson. Spanish is the teacher's spoken language;
// Russian is student-facing translation content. No live connection is faked:
// the demo is always labelled Demo in the UI.
export interface DemoCaption {
  es: string;
  ru: string;
}

export const DEMO_CAPTIONS: DemoCaption[] = [
  { es: "Buenos días. Hoy leemos el capítulo tres.", ru: "Доброе утро. Сегодня читаем третью главу." },
  { es: "Abrid el libro por la página diez.", ru: "Откройте учебник на десятой странице." },
  { es: "Mirad la pizarra, por favor.", ru: "Посмотрите на доску, пожалуйста." },
  { es: "Trabajad en parejas, cinco minutos.", ru: "Работайте в парах, пять минут." },
  { es: "¿Alguna pregunta? Levantad la mano.", ru: "Есть вопросы? Поднимите руку." },
  { es: "Muy bien. Mañana seguimos.", ru: "Очень хорошо. Завтра продолжим." },
];

// One-tap demo exchanges for Speak: phrase ids from the phrasebook.
export const DEMO_PHRASE_IDS = ["i-dont-understand", "open-book", "thank-you"] as const;

export function demoCaption(index: number): DemoCaption {
  return DEMO_CAPTIONS[((index % DEMO_CAPTIONS.length) + DEMO_CAPTIONS.length) % DEMO_CAPTIONS.length];
}
