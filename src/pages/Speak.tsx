import { createSignal, For, Show } from "solid-js";
import { useI18n } from "../i18n";
import { PHRASES, type LanguageCode } from "../lib/phrasebook";
import { speakText, stopSpeaking, translateText } from "../lib/translate";
import { Icon } from "../components/Icon";

type Direction = "ru-es" | "es-ru";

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

  const source = (): LanguageCode => (direction() === "ru-es" ? "ru" : "es");
  const target = (): LanguageCode => (direction() === "ru-es" ? "es" : "ru");
  const recognitionSupported = () =>
    typeof window !== "undefined" && Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);

  const doTranslate = async (text: string) => {
    if (!text.trim()) return;
    setHeard(text);
    setFallback("");
    setTranslation("");
    const result = await translateText(text, source(), target());
    if (result.translation) {
      setTranslation(result.translation);
      speakText(result.translation, target());
      setSpeaking(true);
    } else {
      setFallback(result.fallbackReason ?? t().speakScreen.noOffline);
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

  const directionButton = (dir: Direction, label: string, desc: string) => (
    <button
      type="button"
      onClick={() => setDirection(dir)}
      aria-pressed={direction() === dir ? "true" : "false"}
      class={`min-h-20 flex-1 rounded-xl border-2 px-4 py-3 text-left ${
        direction() === dir ? "border-teal-800 bg-teal-800 text-white" : "border-teal-800/40 bg-white text-teal-950 hover:border-teal-800"
      }`}
    >
      <span class="block text-xl font-bold">{label}</span>
      <span class={`block text-base ${direction() === dir ? "text-teal-100" : "text-slate-600"}`}>{desc}</span>
    </button>
  );

  return (
    <div class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">{t().speakScreen.title}</h1>
        <p class="mt-1 text-lg text-slate-600">{t().speakScreen.subtitle}</p>
      </header>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold">{t().speakScreen.directionLabel}</h2>
        <div class="mt-3 flex flex-col gap-3 sm:flex-row">
          {directionButton("ru-es", t().speakScreen.iSpeak, t().speakScreen.iSpeakDesc)}
          {directionButton("es-ru", t().speakScreen.listen, t().speakScreen.listenDesc)}
        </div>
      </section>

      <section class="rounded-xl bg-white p-5 text-center shadow-sm">
        <button
          type="button"
          onClick={toggleListening}
          disabled={listening() || !recognitionSupported()}
          aria-label={t().speakScreen.micStart}
          class={`mx-auto flex h-28 w-28 items-center justify-center rounded-full text-white shadow-lg ${
            listening() ? "animate-pulse bg-red-700" : "bg-teal-800 hover:bg-teal-900"
          } disabled:opacity-50`}
        >
          <Icon name="mic" size={48} />
        </button>
        <p class="mt-3 text-xl font-semibold">{listening() ? t().speakScreen.listening : t().speakScreen.micStart}</p>
        {!recognitionSupported() && <p class="mt-2 text-base text-slate-600">{t().speakScreen.micUnsupported}</p>}
        {error() && (
          <p role="alert" class="mt-2 text-base font-medium text-red-700">
            {error()}
          </p>
        )}
      </section>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <label for="typed-phrase" class="block text-lg font-semibold">
          {t().speakScreen.typeLabel}
        </label>
        <div class="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="typed-phrase"
            type="text"
            class="min-h-12 flex-1 rounded-lg border border-slate-300 px-4 text-base"
            placeholder={t().speakScreen.typePlaceholder}
            value={typed()}
            onInput={(e) => setTyped(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void doTranslate(typed());
            }}
          />
          <button
            type="button"
            onClick={() => void doTranslate(typed())}
            class="min-h-12 rounded-lg bg-teal-800 px-6 text-base font-semibold text-white hover:bg-teal-900"
          >
            {t().speakScreen.translateButton}
          </button>
        </div>

        <Show when={heard()}>
          <div class="mt-5">
            <p class="text-sm font-semibold uppercase tracking-wide text-slate-500">{t().speakScreen.recognized}</p>
            <p class="mt-1 text-2xl font-semibold">{heard()}</p>
          </div>
        </Show>
        <Show when={translation()}>
          <div class="mt-4">
            <p class="text-sm font-semibold uppercase tracking-wide text-slate-500">{t().speakScreen.translation}</p>
            <p class="mt-1 text-2xl font-semibold text-teal-900">{translation()}</p>
            <button
              type="button"
              onClick={() => {
                if (speaking()) {
                  stopSpeaking();
                  setSpeaking(false);
                } else {
                  speakText(translation(), target());
                  setSpeaking(true);
                }
              }}
              class="mt-3 flex min-h-12 items-center gap-2 rounded-lg border border-teal-800 px-5 text-base font-semibold text-teal-800 hover:bg-teal-50"
            >
              <Icon name="volume" /> {speaking() ? t().speakScreen.stopSpeaking : t().speakScreen.speakAloud}
            </button>
          </div>
        </Show>
        <Show when={fallback()}>
          <p role="alert" class="mt-4 text-lg font-medium text-amber-800">
            {t().speakScreen.noOffline}
          </p>
          <p class="mt-1 text-base text-slate-600">{t().speakScreen.noOfflineHint}</p>
        </Show>
      </section>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().speakScreen.phrasebookTitle}</h2>
        <p class="mt-1 text-base text-slate-600">{t().speakScreen.phrasebookHint}</p>
        <h3 class="mt-5 text-lg font-semibold">{t().speakScreen.studentPhrases}</h3>
        <div class="mt-2 flex flex-col gap-2">
          <For each={PHRASES.filter((p) => p.category === "student")}>
            {(phrase) => (
              <button
                type="button"
                onClick={() => void doTranslate(source() === "ru" ? phrase.ru : phrase.es)}
                class="min-h-12 rounded-lg border border-slate-300 px-4 py-2 text-left text-lg hover:border-teal-800 hover:bg-teal-50"
              >
                <span class="font-semibold">{source() === "ru" ? phrase.ru : phrase.es}</span>
                <span class="text-slate-500"> — {source() === "ru" ? phrase.es : phrase.ru}</span>
              </button>
            )}
          </For>
        </div>
        <h3 class="mt-5 text-lg font-semibold">{t().speakScreen.teacherPhrases}</h3>
        <div class="mt-2 flex flex-col gap-2">
          <For each={PHRASES.filter((p) => p.category === "teacher")}>
            {(phrase) => (
              <button
                type="button"
                onClick={() => void doTranslate(source() === "ru" ? phrase.ru : phrase.es)}
                class="min-h-12 rounded-lg border border-slate-300 px-4 py-2 text-left text-lg hover:border-teal-800 hover:bg-teal-50"
              >
                <span class="font-semibold">{source() === "ru" ? phrase.ru : phrase.es}</span>
                <span class="text-slate-500"> — {source() === "ru" ? phrase.es : phrase.ru}</span>
              </button>
            )}
          </For>
        </div>
      </section>
    </div>
  );
}
