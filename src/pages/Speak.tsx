import { createMemo, createSignal, For, Show } from "solid-js";
import { useI18n } from "../i18n";
import { PHRASES, type LanguageCode } from "../lib/phrasebook";
import { DEMO_PHRASE_IDS } from "../lib/demo";
import { speakText, stopSpeaking, translateText } from "../lib/translate";
import { Icon } from "../components/Icon";
import { InlineStatus } from "../components/ui";

type Direction = "ru-es" | "es-ru";
type PhraseFilter = "all" | "student" | "teacher";

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function SpeakPage() {
  const { t } = useI18n();
  const [direction, setDirection] = createSignal<Direction>("ru-es");
  const [listening, setListening] = createSignal(false);
  const [heard, setHeard] = createSignal("");
  const [translation, setTranslation] = createSignal("");
  const [fallback, setFallback] = createSignal("");
  const [error, setError] = createSignal("");
  const [typed, setTyped] = createSignal("");
  const [speaking, setSpeaking] = createSignal(false);
  const [translating, setTranslating] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [filter, setFilter] = createSignal<PhraseFilter>("all");

  const source = (): LanguageCode => (direction() === "ru-es" ? "ru" : "es");
  const target = (): LanguageCode => (direction() === "ru-es" ? "es" : "ru");
  const recognitionSupported = () =>
    typeof window !== "undefined" && Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);

  const doTranslate = async (text: string) => {
    if (!text.trim()) return;
    setHeard(text);
    setFallback("");
    setTranslation("");
    setTranslating(true);
    try {
      const result = await translateText(text, source(), target());
      if (result.translation) {
        setTranslation(result.translation);
        speakText(result.translation, target());
        setSpeaking(true);
      } else {
        setFallback(result.fallbackReason ?? t().speakScreen.noOffline);
      }
    } finally {
      setTranslating(false);
    }
  };

  const toggleListening = () => {
    if (listening()) return;
    const Constructor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Constructor) {
      setError(t().speakScreen.micUnsupported);
      return;
    }
    const recognition = new Constructor();
    recognition.lang = source() === "ru" ? "ru-RU" : "es-ES";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setListening(false);
      void doTranslate(transcript);
    };
    recognition.onerror = () => {
      setListening(false);
      setError(t().speakScreen.micError);
    };
    recognition.onend = () => setListening(false);
    try {
      recognition.start();
      setListening(true);
      setError("");
    } catch {
      setError(t().speakScreen.micError);
    }
  };

  const filteredPhrases = createMemo(() => {
    const q = query().trim().toLowerCase();
    return PHRASES.filter((p) => {
      if (filter() !== "all" && p.category !== filter()) return false;
      if (!q) return true;
      return p.ru.toLowerCase().includes(q) || p.es.toLowerCase().includes(q) || p.en.toLowerCase().includes(q);
    });
  });

  const demoPhrases = () => DEMO_PHRASE_IDS.map((id) => PHRASES.find((p) => p.id === id)!).filter(Boolean);

  const directionButton = (dir: Direction, label: string, desc: string) => (
    <button
      type="button"
      onClick={() => setDirection(dir)}
      aria-pressed={direction() === dir ? "true" : "false"}
      class={`min-h-20 flex-1 rounded-xl border-2 px-4 py-3 text-left transition-all ${
        direction() === dir
          ? "border-teal-800 bg-teal-800 text-white shadow-md"
          : "border-slate-200 bg-white text-teal-950 hover:border-teal-800/60 hover:bg-teal-50/50"
      }`}
    >
      <span class="flex items-center justify-between gap-2">
        <span class="block text-xl font-bold">{label}</span>
        <span class={`rounded-full px-2.5 py-0.5 text-sm font-bold ${direction() === dir ? "bg-white/20 text-white" : "bg-teal-50 text-teal-800"}`}>
          {dir === "ru-es" ? "RU → ES" : "ES → RU"}
        </span>
      </span>
      <span class={`mt-0.5 block text-base ${direction() === dir ? "text-teal-100" : "text-slate-600"}`}>{desc}</span>
    </button>
  );

  const filterButton = (value: PhraseFilter, label: string) => (
    <button
      type="button"
      onClick={() => setFilter(value)}
      aria-pressed={filter() === value ? "true" : "false"}
      class={`min-h-10 rounded-full px-4 text-sm font-bold transition-colors ${
        filter() === value ? "bg-teal-800 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div class="space-y-5">
      <h1 class="text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">{t().speakScreen.title}</h1>

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex flex-col gap-3 sm:flex-row" role="group" aria-label={t().speakScreen.title}>
          {directionButton("ru-es", t().speakScreen.iSpeak, t().speakScreen.iSpeakDesc)}
          {directionButton("es-ru", t().speakScreen.listen, t().speakScreen.listenDesc)}
        </div>
      </section>

      <section class="card animate-fade-up p-5 text-center sm:p-6">
        <button
          type="button"
          onClick={toggleListening}
          disabled={listening() || !recognitionSupported()}
          aria-label={t().speakScreen.micStart}
          class={`mx-auto flex h-28 w-28 items-center justify-center rounded-full text-white shadow-lg transition-all ${
            listening() ? "animate-pulse-ring bg-red-600" : "bg-teal-800 hover:scale-[1.03] hover:bg-teal-900"
          } disabled:opacity-50 disabled:hover:scale-100`}
        >
          <Icon name="mic" size={48} />
        </button>
        <Show
          when={listening()}
          fallback={<p class="mt-4 text-xl font-semibold text-teal-950">{t().speakScreen.micStart}</p>}
        >
          <p class="mt-4 flex items-center justify-center gap-2 text-xl font-semibold text-red-700" role="status">
            <span class="flex h-5 items-end gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span class="eq-bar h-5" style={{ "animation-delay": `${i * 0.15}s` }} />
              ))}
            </span>
            {t().speakScreen.listening}
          </p>
        </Show>
        {error() && (
          <div class="mx-auto mt-3 max-w-md"><InlineStatus kind="error">{error()}</InlineStatus></div>
        )}
      </section>

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex flex-col gap-3 sm:flex-row">
          <input
            id="typed-phrase"
            type="text"
            class="input flex-1"
            placeholder={t().speakScreen.typePlaceholder}
            value={typed()}
            onInput={(e) => setTyped(e.currentTarget.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void doTranslate(typed()); }}
          />
          <button type="button" onClick={() => void doTranslate(typed())} disabled={translating()} class="btn-primary shrink-0">
            {translating() ? t().speakScreen.translating : t().speakScreen.translateButton}
          </button>
        </div>

        <Show when={translating()}>
          <div class="mt-5 space-y-3" role="status" aria-label={t().speakScreen.translating}>
            <div class="skeleton h-6 w-3/4 rounded-lg" />
            <div class="skeleton h-6 w-1/2 rounded-lg" />
          </div>
        </Show>
        <Show when={heard() && !translating()}>
          <div class="mt-5 rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200/70">
            <p class="eyebrow">{t().speakScreen.recognized} · {source() === "ru" ? t().speakScreen.sourceRussian : t().speakScreen.sourceSpanish}</p>
            <p class="mt-1.5 text-2xl font-semibold leading-snug">{heard()}</p>
          </div>
        </Show>
        <Show when={translation() && !translating()}>
          <div class="mt-3 rounded-xl bg-teal-50 p-4 ring-1 ring-inset ring-teal-800/15">
            <p class="eyebrow">{t().speakScreen.translation} · {target() === "ru" ? t().speakScreen.sourceRussian : t().speakScreen.sourceSpanish}</p>
            <p class="mt-1.5 text-2xl font-semibold leading-snug text-teal-900">{translation()}</p>
            <button
              type="button"
              onClick={() => {
                if (speaking()) { stopSpeaking(); setSpeaking(false); }
                else { speakText(translation(), target()); setSpeaking(true); }
              }}
              class="btn-secondary mt-4"
            >
              <Icon name="volume" size={20} /> {speaking() ? t().speakScreen.stopSpeaking : t().speakScreen.speakAloud}
            </button>
          </div>
        </Show>
        <Show when={fallback() && !translating()}>
          <div class="mt-4"><InlineStatus kind="error">{t().speakScreen.noOffline}</InlineStatus></div>
        </Show>
      </section>

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="flex items-center gap-2 text-xl font-bold text-teal-950">
            <Icon name="book" size={22} /> {t().speakScreen.phrasebookTitle}
          </h2>
          <span class="rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800 ring-1 ring-inset ring-amber-600/25">{t().common.demo}</span>
        </div>
        <p class="mt-1 text-base font-semibold text-slate-600">{t().speakScreen.demoTitle}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <For each={demoPhrases()}>
            {(phrase) => (
              <button
                type="button"
                onClick={() => void doTranslate(source() === "ru" ? phrase.ru : phrase.es)}
                class="card-interactive min-h-12 rounded-full border border-teal-800/25 bg-teal-50 px-4 py-2 text-base font-bold text-teal-900"
              >
                {source() === "ru" ? phrase.ru : phrase.es}
              </button>
            )}
          </For>
        </div>
        <div class="relative mt-4">
          <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">
            <Icon name="search" size={20} />
          </span>
          <input type="search" class="input pl-11" placeholder={t().speakScreen.phraseSearchPlaceholder} aria-label={t().speakScreen.phraseSearch} value={query()} onInput={(e) => setQuery(e.currentTarget.value)} />
        </div>
        <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label={t().speakScreen.phrasebookTitle}>
          {filterButton("all", t().speakScreen.phraseAll)}
          {filterButton("student", t().speakScreen.studentPhrases)}
          {filterButton("teacher", t().speakScreen.teacherPhrases)}
        </div>
        <Show when={filteredPhrases().length > 0} fallback={<p class="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-base text-slate-600">{t().speakScreen.noPhrases}</p>}>
          <div class="mt-4 flex flex-col gap-2">
            <For each={filteredPhrases()}>
              {(phrase) => (
                <button
                  type="button"
                  onClick={() => void doTranslate(source() === "ru" ? phrase.ru : phrase.es)}
                  class="card-interactive flex min-h-12 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left"
                >
                  <span class="text-lg leading-snug">
                    <span class="font-semibold text-teal-950">{source() === "ru" ? phrase.ru : phrase.es}</span>
                    <span class="text-slate-500"> — {source() === "ru" ? phrase.es : phrase.ru}</span>
                  </span>
                  <span class="shrink-0 text-teal-700" aria-hidden="true"><Icon name="volume" size={20} /></span>
                </button>
              )}
            </For>
          </div>
        </Show>
      </section>
    </div>
  );
}
