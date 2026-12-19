import { createEffect, createSignal, onSettled, Show } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl, saveRoomUrl } from "../lib/whisperr";
import { activeTeacher, clearActiveTeacher, loadTeachers } from "../lib/teachers";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { TeachersCard } from "../components/TeachersCard";
import { LanguageSwitcher } from "../components/Layout";
import { Icon } from "../components/Icon";
import { StatusChip } from "../components/ui";

const GUIDE_URL = "https://github.com/datoga/welcomeclass/blob/main/docs/teacher-guide.md";
const SESSION_LIMIT_SECONDS = 120;

/**
 * Dedicated teacher portal (/teach). Own shell, visually distinct from the
 * student app: dark-teal header, wider layout, teacher-first navigation.
 * Shares the same localStorage teacher/room data as the student app, so a
 * room saved here shows in Class and vice versa. No accounts, no server.
 */
export function TeachPage() {
  const { t } = useI18n();
  const [roomUrl, setRoomUrl] = createSignal(loadRoomUrl());
  const [checked, setChecked] = createSignal<Set<number>>(new Set());
  const [seconds, setSeconds] = createSignal(0);
  const [timerRunning, setTimerRunning] = createSignal(false);
  const [board, setBoard] = createSignal(false);

  onSettled(() => {
    const paramRoom = new URLSearchParams(window.location.search).get("room");
    if (paramRoom && saveRoomUrl(paramRoom)) {
      setRoomUrl(paramRoom);
      window.history.replaceState(null, "", window.location.pathname);
    }
  });

  createEffect(
    () => timerRunning(),
    (running) => {
      if (!running) return;
      const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(timer);
    },
  );

  const toggleCheck = (i: number) => {
    const next = new Set(checked());
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setChecked(next);
  };

  const restartSteps = () => [t().teacher.timerStep1, t().teacher.timerStep2, t().teacher.timerStep3, t().teacher.timerStep4];
  const trouble = () => [
    { title: t().teach.trouble1Title, text: t().teach.trouble1Text },
    { title: t().teach.trouble2Title, text: t().teach.trouble2Text },
    { title: t().teach.trouble3Title, text: t().teach.trouble3Text },
    { title: t().teach.trouble4Title, text: t().teach.trouble4Text },
  ];
  const active = () => activeTeacher(loadTeachers(), roomUrl());
  const minutes = () => String(Math.floor(seconds() / 60)).padStart(2, "0");
  const secs = () => String(seconds() % 60).padStart(2, "0");
  const progress = () => Math.min(100, (seconds() / SESSION_LIMIT_SECONDS) * 100);
  const appUrl = () => (roomUrl() ? appUrlWithRoom(window.location.origin, roomUrl()) : window.location.origin);

  return (
    <div class="min-h-screen bg-[#f7f8f7] text-teal-950">
      {/* Teacher shell: dark-teal header, distinct from the student app. */}
      <header class="sticky top-0 z-20 bg-teal-950 text-white shadow-sm">
        <div class="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="/teach" class="flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-lg font-black text-white ring-1 ring-inset ring-white/25" aria-hidden="true">W</span>
            <span class="min-w-0">
              <span class="block truncate text-lg font-bold leading-tight tracking-tight">{t().app.name}</span>
              <span class="block text-xs font-bold uppercase tracking-widest text-teal-300">{t().teach.eyebrow}</span>
            </span>
          </a>
          <nav class="flex flex-wrap items-center gap-2" aria-label="Teacher navigation">
            <a href="/" class="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold text-teal-100 transition-colors hover:bg-white/10 hover:text-white">{t().teach.home}</a>
            <a href="/app" class="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-teal-950 transition-colors hover:bg-teal-50">
              <Icon name="class" size={18} /> {t().teach.studentApp}
            </a>
            <LanguageSwitcher />
          </nav>
        </div>
      </header>

      <main class="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="eyebrow">{t().teach.eyebrow}</p>
            <h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{t().teach.title}</h1>
            <p class="mt-2 max-w-2xl text-lg leading-relaxed text-slate-600">{t().teach.subtitle}</p>
          </div>
          <Show when={roomUrl()} fallback={<StatusChip tone="idle" label={t().teach.statusIdle} />}>
            <StatusChip tone="live" label={active()?.name ? `${t().teach.statusLive} · ${active()!.name}` : t().teach.statusLive} />
          </Show>
        </div>

        {/* 3 visual steps */}
        <section aria-label={t().teach.stepsTitle} class="mt-7">
          <ol class="grid gap-3 sm:grid-cols-3">
            {[
              { n: 1, icon: "class" as const, title: t().teach.step1Title, text: t().teach.step1Text },
              { n: 2, icon: "qr" as const, title: t().teach.step2Title, text: t().teach.step2Text },
              { n: 3, icon: "refresh" as const, title: t().teach.step3Title, text: t().teach.step3Text },
            ].map((s) => (
              <li class="card flex gap-3 p-4">
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-base font-bold text-teal-800 ring-1 ring-inset ring-teal-800/20" aria-hidden="true">{s.n}</span>
                <span>
                  <span class="block text-base font-bold leading-snug">{s.title}</span>
                  <span class="mt-0.5 block text-sm font-semibold leading-snug text-slate-600">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div class="mt-5 grid gap-5 lg:grid-cols-2">
          {/* Room + classes: shared localStorage store with the student app. */}
          <div class="space-y-5">
            <section class="card animate-fade-up p-5 sm:p-6">
              <h2 class="text-xl font-bold">{t().teach.roomTitle}</h2>
              <p class="mt-1 text-base font-semibold text-slate-600">{t().teach.roomHint}</p>
              <div class="mt-4">
                <RoomLinkForm initialValue={roomUrl()} onSaved={(url) => setRoomUrl(url)} />
              </div>
              {roomUrl() && (
                <button type="button" onClick={() => { clearRoomUrl(); clearActiveTeacher(); setRoomUrl(""); }} class="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border border-red-200 px-5 text-base font-semibold text-red-700 transition-colors hover:bg-red-50">
                  {t().teacher.roomClear}
                </button>
              )}
            </section>

            <TeachersCard roomUrl={roomUrl()} onSelectTeacher={(url) => setRoomUrl(url)} />
          </div>

          {/* Student QR: large, presentable, board view. */}
          <section class="card animate-fade-up p-5 text-center sm:p-6">
            <h2 class="flex items-center justify-center gap-2 text-xl font-bold">
              <Icon name="qr" size={22} /> {t().teach.qrTitle}
            </h2>
            <p class="mt-1 text-base font-semibold text-slate-600">{t().teach.qrHint}</p>
            <Show
              when={roomUrl()}
              fallback={<p class="mt-6 rounded-xl bg-slate-50 px-4 py-6 text-base font-semibold text-slate-500 ring-1 ring-inset ring-slate-200/70">{t().teach.qrEmpty}</p>}
            >
              <div class="mt-5"><QrCode value={appUrl()} size={320} /></div>
              <div class="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => setBoard(true)} class="btn-primary">
                  <Icon name="image" size={20} /> {t().teach.showBoard}
                </button>
                <a href={roomUrl()} target="_blank" rel="noreferrer" class="btn-secondary">
                  <Icon name="external" size={20} /> {t().teach.openLive}
                </a>
              </div>
            </Show>
          </section>
        </div>

        {/* Session timer + restart checklist */}
        <section class="card animate-fade-up mt-5 p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 text-xl font-bold">
              <Icon name="timer" size={22} /> {t().teach.timerTitle}
            </h2>
            <span class={`rounded-full px-3 py-1 text-sm font-bold tabular-nums ${seconds() >= SESSION_LIMIT_SECONDS ? "bg-amber-100 text-amber-800" : "bg-teal-50 text-teal-800"}`} aria-live="polite">
              {minutes()}:{secs()}
            </span>
          </div>
          <p class="mt-1 text-base font-semibold text-slate-600">{t().teach.timerHint}</p>
          <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.min(seconds(), SESSION_LIMIT_SECONDS)} aria-valuemin={0} aria-valuemax={SESSION_LIMIT_SECONDS} aria-label={t().teach.timerTitle}>
            <div class={`h-full rounded-full transition-all duration-1000 ${seconds() >= SESSION_LIMIT_SECONDS ? "bg-amber-500" : "bg-teal-700"}`} style={{ width: `${progress()}%` }} />
          </div>
          <p class="mt-2 text-sm font-semibold text-slate-500">
            {seconds() >= SESSION_LIMIT_SECONDS ? t().teach.sessionWarning : t().teach.timerHint}
          </p>
          <div class="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => setTimerRunning(true)} disabled={timerRunning()} class="btn-primary">
              <Icon name="timer" size={20} /> {timerRunning() ? t().teach.sessionRunning : t().teach.sessionStart}
            </button>
            <button type="button" onClick={() => { setTimerRunning(false); setSeconds(0); }} class="btn-secondary">
              <Icon name="refresh" size={20} /> {t().teach.sessionReset}
            </button>
            <span class="inline-flex min-h-12 items-center rounded-full bg-teal-50 px-3 py-1 text-sm font-bold tabular-nums text-teal-800">{checked().size}/4</span>
          </div>
          <ul class="mt-4 space-y-2">
            {restartSteps().map((step, i) => (
              <li>
                <button
                  type="button"
                  onClick={() => toggleCheck(i)}
                  aria-pressed={checked().has(i) ? "true" : "false"}
                  class={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-base font-semibold leading-snug transition-colors ${
                    checked().has(i) ? "border-teal-800/30 bg-teal-50 text-slate-500 line-through decoration-teal-800/40" : "border-slate-200 bg-white hover:border-teal-800/40"
                  }`}
                >
                  <span class={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${checked().has(i) ? "border-teal-800 bg-teal-800 text-white" : "border-slate-300 bg-white text-transparent"}`} aria-hidden="true">
                    <Icon name="check" size={16} />
                  </span>
                  {step}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Phone / PC + mic, compact */}
        <div class="mt-5 grid gap-5 sm:grid-cols-2">
          <section class="card animate-fade-up p-5">
            <div class="flex items-center gap-3">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true"><Icon name="phone" size={24} /></span>
              <h2 class="text-xl font-bold">{t().teacher.flavorATitle}</h2>
            </div>
            <ul class="mt-4 space-y-2 text-base font-semibold leading-snug text-slate-700">
              <li>· {t().teacher.flavorAPoint1}</li>
              <li>· {t().teacher.flavorAPoint2}</li>
              <li>· {t().teacher.flavorAPoint3}</li>
            </ul>
          </section>
          <section class="card animate-fade-up p-5">
            <div class="flex items-center gap-3">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true"><Icon name="laptop" size={24} /></span>
              <h2 class="text-xl font-bold">{t().teacher.flavorBTitle}</h2>
            </div>
            <ul class="mt-4 space-y-2 text-base font-semibold leading-snug text-slate-700">
              <li>· {t().teacher.flavorBPoint1}</li>
              <li>· {t().teacher.flavorBPoint2}</li>
              <li>· {t().teacher.flavorBPoint3}</li>
            </ul>
          </section>
        </div>

        {/* Quick fixes + full guide */}
        <section class="card animate-fade-up mt-5 p-5 sm:p-6">
          <h2 class="flex items-center gap-2 text-xl font-bold">
            <Icon name="alert" size={22} /> {t().teach.troubleTitle}
          </h2>
          <div class="mt-4 space-y-2">
            {trouble().map((item) => (
              <details class="trouble rounded-xl border border-slate-200 px-4 py-3">
                <summary class="flex min-h-11 items-center justify-between gap-3 text-base font-bold text-teal-950">
                  {item.title}
                  <span class="chev" aria-hidden="true"><Icon name="chevron" size={20} /></span>
                </summary>
                <p class="pb-1 pt-2 text-base leading-relaxed text-slate-600">{item.text}</p>
              </details>
            ))}
          </div>
        </section>

        <section class="card animate-fade-up mt-5 flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div>
            <h2 class="text-xl font-bold">{t().teach.guideTitle}</h2>
            <p class="mt-1 text-base font-semibold text-slate-600">{t().teach.guideHint}</p>
          </div>
          <a href={GUIDE_URL} target="_blank" rel="noreferrer" class="btn-primary">
            {t().common.guide} <Icon name="external" size={20} />
          </a>
        </section>
      </main>

      {/* Board view: full-screen QR for projecting. */}
      <Show when={board() && roomUrl()}>
        <div class="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white px-4 py-8 text-center" role="dialog" aria-label={t().teach.boardTitle}>
          <h2 class="text-3xl font-bold tracking-tight sm:text-4xl">{active()?.name ?? t().teach.boardTitle}</h2>
          <p class="text-lg font-semibold text-slate-600">{t().teach.boardHint}</p>
          <QrCode value={appUrl()} size={384} />
          <button type="button" onClick={() => setBoard(false)} class="btn-primary">
            <Icon name="x" size={20} /> {t().common.close}
          </button>
        </div>
      </Show>
    </div>
  );
}
