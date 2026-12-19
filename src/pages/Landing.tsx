import { createEffect, createSignal, For, onSettled } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { useI18n } from "../i18n";
import { DEMO_CAPTIONS, DEMO_PHRASE_IDS, demoCaption } from "../lib/demo";
import { PHRASES } from "../lib/phrasebook";
import { speakText, translateText } from "../lib/translate";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/Layout";
import { StatusChip, StepBadge } from "../components/ui";

const DEMO_INTERVAL_MS = 5000;
const GUIDE_URL = "https://github.com/datoga/welcomeclass/blob/main/docs/teacher-guide.md";
const REPO_URL = "https://github.com/datoga/welcomeclass";

export function LandingPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [demoIndex, setDemoIndex] = createSignal(0);
  const [demoPlaying, setDemoPlaying] = createSignal(true);
  const [demoHeard, setDemoHeard] = createSignal("");
  const [demoTranslation, setDemoTranslation] = createSignal("");

  // Legacy class links (/ ?room=...) land on the app, not on the home page.
  onSettled(() => {
    const room = new URLSearchParams(window.location.search).get("room");
    if (room) navigate(`/app?room=${encodeURIComponent(room)}`, { replace: true });
  });

  createEffect(
    () => demoPlaying(),
    (playing) => {
      if (!playing) return;
      const timer = setInterval(() => setDemoIndex((i) => (i + 1) % DEMO_CAPTIONS.length), DEMO_INTERVAL_MS);
      return () => clearInterval(timer);
    },
  );

  const caption = () => demoCaption(demoIndex());
  const demoPhrases = () => DEMO_PHRASE_IDS.map((id) => PHRASES.find((p) => p.id === id)!).filter(Boolean);
  const readLines = () => [
    { es: t().landing.demo.readLine1Es, ru: t().landing.demo.readLine1Ru },
    { es: t().landing.demo.readLine2Es, ru: t().landing.demo.readLine2Ru },
    { es: t().landing.demo.readLine3Es, ru: t().landing.demo.readLine3Ru },
  ];

  const tryPhrase = async (phrase: (typeof PHRASES)[number]) => {
    setDemoHeard(phrase.ru);
    setDemoTranslation("");
    const result = await translateText(phrase.ru, "ru", "es");
    if (result.translation) {
      setDemoTranslation(result.translation);
      speakText(result.translation, "es");
    }
  };

  const screens = () => [
    { icon: "class" as const, title: t().landing.screens.classTitle, desc: t().landing.screens.classDesc, href: "/app" },
    { icon: "speak" as const, title: t().landing.screens.speakTitle, desc: t().landing.screens.speakDesc, href: "/app/speak" },
    { icon: "read" as const, title: t().landing.screens.readTitle, desc: t().landing.screens.readDesc, href: "/app/read" },
  ];
  const steps = () => [
    { n: 1, title: t().landing.how.step1Title, text: t().landing.how.step1Text },
    { n: 2, title: t().landing.how.step2Title, text: t().landing.how.step2Text },
    { n: 3, title: t().landing.how.step3Title, text: t().landing.how.step3Text },
  ];

  return (
    <div class="min-h-screen bg-[#f7f8f7] text-teal-950">
      <header class="sticky top-0 z-20 border-b border-teal-900/10 bg-white/95 backdrop-blur">
        <div class="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="/" class="flex items-center gap-2.5" aria-label={t().app.name}>
            <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-800 text-base font-black text-white" aria-hidden="true">W</span>
            <span class="text-lg font-bold tracking-tight">{t().app.name}</span>
          </a>
          <div class="flex items-center gap-2">
            <a href="/teach" class="btn-secondary hidden !min-h-11 px-5 py-2 text-sm sm:inline-flex">
              {t().landing.hero.teacherArea}
            </a>
            <a href="/app" class="btn-primary hidden !min-h-11 px-5 py-2 text-sm sm:inline-flex">
              {t().landing.hero.openApp}
            </a>
            <LanguageSwitcher variant="light" />
          </div>
        </div>
      </header>

      <main class="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
        {/* Hero */}
        <section class="pb-10 pt-12 sm:pt-16">
          <p class="eyebrow">{t().landing.hero.eyebrow}</p>
          <h1 class="mt-2 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {t().landing.hero.title}
          </h1>
          <p class="mt-4 max-w-2xl text-xl leading-relaxed text-slate-600">{t().landing.hero.subtitle}</p>
          <div class="mt-7 flex flex-wrap gap-3">
            <a href="/app" class="btn-primary">
              {t().landing.hero.openApp} <Icon name="arrow" size={20} />
            </a>
            <a href="#demo" class="btn-secondary">
              <Icon name="play" size={20} /> {t().landing.hero.tryDemo}
            </a>
            <a href="/teach" class="btn-secondary">
              <Icon name="teacher" size={20} /> {t().landing.hero.teacherArea}
            </a>
          </div>
        </section>

        {/* Problem / solution */}
        <section class="card animate-fade-up p-5 sm:p-6">
          <h2 class="text-2xl font-bold tracking-tight">{t().landing.problem.title}</h2>
          <p class="mt-2 max-w-2xl text-lg leading-relaxed text-slate-600">{t().landing.problem.text}</p>
          <p class="mt-2 flex items-start gap-2 text-lg font-semibold leading-relaxed text-teal-900">
            <Icon name="check" size={22} /> {t().landing.problem.solution}
          </p>
        </section>

        {/* Three screens */}
        <section class="mt-10">
          <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{t().landing.screens.title}</h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-3">
            <For each={screens()}>
              {(screen) => (
                <article class="card animate-fade-up flex flex-col p-5">
                  <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-800 text-white" aria-hidden="true">
                    <Icon name={screen.icon} size={26} />
                  </span>
                  <h3 class="mt-4 text-xl font-bold">{screen.title}</h3>
                  <p class="mt-1 flex-1 text-base leading-relaxed text-slate-600">{screen.desc}</p>
                  <a href={screen.href} class="btn-secondary mt-4 self-start">
                    {t().landing.screens.open} <Icon name="arrow" size={18} />
                  </a>
                </article>
              )}
            </For>
          </div>
        </section>

        {/* Live demo */}
        <section id="demo" class="mt-12 scroll-mt-24">
          <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{t().landing.demo.title}</h2>
          <p class="mt-2 max-w-2xl text-lg leading-relaxed text-slate-600">{t().landing.demo.subtitle}</p>

          <div class="mt-5 grid gap-4 lg:grid-cols-2">
            <article class="card animate-fade-up p-5 sm:p-6" aria-label={t().landing.demo.captionsTitle}>
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h3 class="flex items-center gap-2 text-xl font-bold">
                  <Icon name="class" size={22} /> {t().landing.demo.captionsTitle}
                </h3>
                <StatusChip tone="demo" label={t().common.demo} />
              </div>
              <p class="mt-5 min-h-20 text-2xl font-semibold leading-snug sm:text-3xl" aria-live="polite">
                {caption().es}
              </p>
              <p class="mt-2 min-h-12 text-xl leading-snug text-teal-800 sm:text-2xl" aria-live="polite">
                {caption().ru}
              </p>
              <div class="mt-4 flex items-center gap-2" aria-hidden="true">
                {DEMO_CAPTIONS.map((_, i) => (
                  <span class={`h-1.5 rounded-full transition-all ${demoIndex() === i ? "w-6 bg-teal-700" : "w-1.5 bg-slate-300"}`} />
                ))}
              </div>
              <div class="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setDemoPlaying((p) => !p)}
                  class="btn-primary"
                  aria-label={demoPlaying() ? t().classScreen.demoPause : t().classScreen.demoPlay}
                >
                  <Icon name={demoPlaying() ? "pause" : "play"} size={20} />
                  {demoPlaying() ? t().classScreen.demoPause : t().classScreen.demoPlay}
                </button>
                <button type="button" onClick={() => setDemoIndex((i) => (i + 1) % DEMO_CAPTIONS.length)} class="btn-secondary">
                  {t().classScreen.demoNext} <Icon name="arrow" size={18} />
                </button>
              </div>
              <a href="/app" class="btn-secondary mt-5">{t().landing.demo.openClass}</a>
            </article>

            <div class="flex flex-col gap-4">
              <article class="card animate-fade-up p-5 sm:p-6" aria-label={t().landing.demo.phrasesTitle}>
                <h3 class="flex items-center gap-2 text-xl font-bold">
                  <Icon name="speak" size={22} /> {t().landing.demo.phrasesTitle}
                </h3>
                <p class="mt-1 text-base font-semibold text-slate-600">{t().landing.demo.phrasesHint}</p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <For each={demoPhrases()}>
                    {(phrase) => (
                      <button
                        type="button"
                        onClick={() => void tryPhrase(phrase)}
                        class="min-h-12 rounded-full border border-teal-800/25 bg-teal-50 px-4 py-2 text-base font-bold text-teal-900 transition-colors hover:bg-teal-100"
                      >
                        {phrase.ru}
                      </button>
                    )}
                  </For>
                </div>
                {demoHeard() && (
                  <div class="mt-4 rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200/70" aria-live="polite">
                    <p class="text-lg font-semibold">{demoHeard()}</p>
                    {demoTranslation() && <p class="mt-1 text-lg font-semibold text-teal-900">→ {demoTranslation()}</p>}
                  </div>
                )}
                <a href="/app/speak" class="btn-secondary mt-5">{t().landing.demo.openSpeak}</a>
              </article>

              <article class="card animate-fade-up p-5 sm:p-6" aria-label={t().landing.demo.readTitle}>
                <h3 class="flex items-center gap-2 text-xl font-bold">
                  <Icon name="read" size={22} /> {t().landing.demo.readTitle}
                </h3>
                <div class="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <For each={readLines()}>
                    {(line) => (
                      <div>
                        <p class="text-lg leading-snug">{line.es}</p>
                        <p class="text-base font-semibold leading-snug text-teal-800">{line.ru}</p>
                      </div>
                    )}
                  </For>
                </div>
                <a href="/app/read" class="btn-secondary mt-5">{t().landing.demo.openRead}</a>
              </article>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section class="mt-12">
          <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{t().landing.how.title}</h2>
          <ol class="mt-5 grid gap-4 sm:grid-cols-3">
            <For each={steps()}>
              {(step) => (
                <li class="card animate-fade-up flex gap-3 p-5">
                  <StepBadge n={step.n} />
                  <div>
                    <h3 class="text-lg font-bold leading-snug">{step.title}</h3>
                    <p class="mt-1 text-base leading-relaxed text-slate-600">{step.text}</p>
                  </div>
                </li>
              )}
            </For>
          </ol>
        </section>

        {/* Teacher setup summary */}
        <section class="mt-12">
          <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{t().landing.teacher.title}</h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              { icon: "phone" as const, title: t().landing.teacher.phoneTitle, points: [t().landing.teacher.phonePoint1, t().landing.teacher.phonePoint2, t().landing.teacher.phonePoint3] },
              { icon: "laptop" as const, title: t().landing.teacher.pcTitle, points: [t().landing.teacher.pcPoint1, t().landing.teacher.pcPoint2, t().landing.teacher.pcPoint3] },
            ].map((flavor) => (
              <article class="card animate-fade-up p-5">
                <h3 class="flex items-center gap-2 text-xl font-bold">
                  <Icon name={flavor.icon} size={22} /> {flavor.title}
                </h3>
                <ul class="mt-3 flex flex-col gap-2">
                  <For each={flavor.points}>
                    {(point) => (
                      <li class="flex items-start gap-2 text-base leading-relaxed text-slate-600">
                        <Icon name="check" size={20} /> {point}
                      </li>
                    )}
                  </For>
                </ul>
              </article>
            ))}
          </div>
          <div class="mt-4 flex flex-wrap items-center gap-3">
            <a href="/teach" class="btn-primary">
              {t().landing.teacher.openTeach} <Icon name="arrow" size={20} />
            </a>
            <a href={GUIDE_URL} target="_blank" rel="noreferrer" class="btn-secondary">
              {t().landing.teacher.guide} <Icon name="external" size={20} />
            </a>
            <span class="text-base font-semibold text-slate-600">{t().landing.teacher.guideHint}</span>
          </div>
        </section>

        {/* Limits + privacy */}
        <section class="mt-12 grid gap-4 sm:grid-cols-2">
          <article class="card animate-fade-up p-5">
            <h2 class="flex items-center gap-2 text-xl font-bold">
              <Icon name="alert" size={22} /> {t().landing.limits.title}
            </h2>
            <ul class="mt-3 flex flex-col gap-2 text-base leading-relaxed text-slate-600">
              <li>· {t().landing.limits.limit1}</li>
              <li>· {t().landing.limits.limit2}</li>
            </ul>
          </article>
          <article class="card animate-fade-up p-5">
            <h2 class="flex items-center gap-2 text-xl font-bold">
              <Icon name="shield" size={22} /> {t().landing.privacy.title}
            </h2>
            <ul class="mt-3 flex flex-col gap-2 text-base leading-relaxed text-slate-600">
              <li>· {t().landing.privacy.noAccounts}</li>
              <li>· {t().landing.privacy.noStored}</li>
              <li>· {t().landing.privacy.noAnalytics}</li>
            </ul>
          </article>
        </section>
      </main>

      <footer class="border-t border-teal-900/10 bg-white">
        <div class="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6">
          <span class="text-base font-bold">{t().app.name}</span>
          <div class="flex flex-wrap gap-2">
            <a href="/app" class="btn-secondary !min-h-11 px-4 py-2 text-sm">{t().landing.footer.openApp}</a>
            <a href="/teach" class="btn-secondary !min-h-11 px-4 py-2 text-sm">{t().landing.footer.teacherArea}</a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" class="btn-secondary !min-h-11 px-4 py-2 text-sm">
              {t().landing.footer.github} <Icon name="external" size={16} />
            </a>
            <a href={GUIDE_URL} target="_blank" rel="noreferrer" class="btn-secondary !min-h-11 px-4 py-2 text-sm">
              {t().landing.footer.guide} <Icon name="external" size={16} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
