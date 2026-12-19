import { createEffect, createSignal, onSettled, Show } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl, saveRoomUrl } from "../lib/whisperr";
import { clearActiveTeacher } from "../lib/teachers";
import { DEMO_CAPTIONS, demoCaption } from "../lib/demo";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { TeachersCard } from "../components/TeachersCard";
import { Icon } from "../components/Icon";
import { InlineStatus, StatusChip } from "../components/ui";

const DEMO_INTERVAL_MS = 5000;
const SESSION_LIMIT_SECONDS = 120;

export function ClassPage() {
  const { t } = useI18n();
  const [roomUrl, setRoomUrl] = createSignal("");
  const [embedFailed, setEmbedFailed] = createSignal(false);
  const [embedLoading, setEmbedLoading] = createSignal(true);
  const [demoIndex, setDemoIndex] = createSignal(0);
  const [demoPlaying, setDemoPlaying] = createSignal(true);
  const [seconds, setSeconds] = createSignal(0);
  const [timerRunning, setTimerRunning] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  onSettled(() => {
    const params = new URLSearchParams(window.location.search);
    const paramRoom = params.get("room");
    if (paramRoom && saveRoomUrl(paramRoom)) {
      setRoomUrl(paramRoom);
      params.delete("room");
      const next = `${window.location.pathname}${params.toString() ? `?${params}` : ""}`;
      window.history.replaceState(null, "", next);
      return;
    }
    setRoomUrl(loadRoomUrl());
  });

  createEffect(
    () => demoPlaying() && !roomUrl(),
    (playing) => {
      if (!playing) return;
      const timer = setInterval(() => setDemoIndex((i) => (i + 1) % DEMO_CAPTIONS.length), DEMO_INTERVAL_MS);
      return () => clearInterval(timer);
    },
  );

  createEffect(
    () => timerRunning(),
    (running) => {
      if (!running) return;
      const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(timer);
    },
  );

  const caption = () => demoCaption(demoIndex());
  const minutes = () => String(Math.floor(seconds() / 60)).padStart(2, "0");
  const secs = () => String(seconds() % 60).padStart(2, "0");
  const progress = () => Math.min(100, (seconds() / SESSION_LIMIT_SECONDS) * 100);
  const appUrl = () => (roomUrl() ? appUrlWithRoom(window.location.origin, roomUrl()) : window.location.origin);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(appUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">{t().classScreen.title}</h1>
        <Show when={roomUrl()} fallback={<StatusChip tone="idle" label={t().classScreen.statusIdle} />}>
          <StatusChip tone="live" label={t().classScreen.statusLive} />
        </Show>
      </div>

      <Show
        when={roomUrl()}
        fallback={
          <section class="card animate-fade-up p-5 sm:p-6" aria-label={t().classScreen.demoLabel}>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <StatusChip tone="demo" label={t().classScreen.demoLabel} />
              <span class="text-sm font-bold tabular-nums text-slate-500">
                {demoIndex() + 1} / {DEMO_CAPTIONS.length}
              </span>
            </div>
            <p class="mt-5 min-h-20 text-2xl font-semibold leading-snug text-teal-950 sm:text-3xl" aria-live="polite">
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
          </section>
        }
      >
        <section class="card animate-fade-up overflow-hidden" aria-label={t().classScreen.title}>
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 pb-4 pt-5 sm:px-6">
            <StatusChip tone="live" label={t().classScreen.statusLive} />
            <button type="button" onClick={copyLink} class="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50">
              <Icon name="copy" size={18} /> {copied() ? t().common.copied : t().common.copy}
            </button>
          </div>
          <div class="p-5 sm:p-6">
            <a href={roomUrl()} target="_blank" rel="noreferrer" class="btn-primary">
              <Icon name="external" size={20} /> {t().classScreen.openLive}
            </a>
            {embedFailed() && <div class="mt-3"><InlineStatus kind="error">{t().classScreen.embedBlocked}</InlineStatus></div>}
            <div class="relative mt-4">
              <Show when={embedLoading() && !embedFailed()}>
                <div class="skeleton absolute inset-0 z-10 h-96 rounded-xl" role="status" aria-label={t().common.loading} />
              </Show>
              <iframe
                title="Whisperr live class"
                src={roomUrl()}
                class="h-96 w-full rounded-xl border border-slate-200 bg-white"
                allow="microphone; camera; autoplay"
                onLoad={() => { setEmbedFailed(false); setEmbedLoading(false); }}
                onError={() => { setEmbedFailed(true); setEmbedLoading(false); }}
              />
            </div>
          </div>
        </section>
      </Show>

      <TeachersCard roomUrl={roomUrl()} onSelectTeacher={(url) => setRoomUrl(url)} />

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex items-center justify-between gap-4">
          <h2 class="flex items-center gap-2 text-xl font-bold text-teal-950">
            <Icon name="timer" size={22} /> {t().classScreen.sessionTitle}
          </h2>
          <span class={`rounded-full px-3 py-1 text-sm font-bold tabular-nums ${seconds() >= SESSION_LIMIT_SECONDS ? "bg-amber-100 text-amber-800" : "bg-teal-50 text-teal-800"}`} aria-live="polite">
            {minutes()}:{secs()}
          </span>
        </div>
        <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.min(seconds(), SESSION_LIMIT_SECONDS)} aria-valuemin={0} aria-valuemax={SESSION_LIMIT_SECONDS} aria-label={t().classScreen.sessionTitle}>
          <div class={`h-full rounded-full transition-all duration-1000 ${seconds() >= SESSION_LIMIT_SECONDS ? "bg-amber-500" : "bg-teal-700"}`} style={{ width: `${progress()}%` }} />
        </div>
        <p class="mt-2 text-sm font-semibold text-slate-500">
          {seconds() >= SESSION_LIMIT_SECONDS ? t().classScreen.sessionWarning : t().classScreen.sessionLimit}
        </p>
        <div class="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => setTimerRunning(true)} disabled={timerRunning()} class="btn-primary">
            <Icon name="timer" size={20} /> {timerRunning() ? t().classScreen.sessionRunning : t().classScreen.sessionStart}
          </button>
          <button type="button" onClick={() => { setTimerRunning(false); setSeconds(0); }} class="btn-secondary">
            <Icon name="refresh" size={20} /> {t().classScreen.sessionReset}
          </button>
        </div>
      </section>

      {roomUrl() && (
        <section class="card animate-fade-up p-5 text-center sm:p-6">
          <h2 class="flex items-center justify-center gap-2 text-xl font-bold text-teal-950">
            <Icon name="qr" size={22} /> {t().classScreen.qrTitle}
          </h2>
          <div class="mt-5"><QrCode value={appUrl()} /></div>
          <a href={appUrl()} target="_blank" rel="noreferrer" class="btn-secondary mx-auto mt-5">
            <Icon name="external" size={18} /> {t().classScreen.openNewTab}
          </a>
        </section>
      )}

      <details class="card animate-fade-up p-5 sm:p-6">
        <summary class="flex min-h-12 cursor-pointer items-center justify-between gap-3 text-xl font-bold text-teal-950">
          <span class="flex items-center gap-2"><Icon name="class" size={22} /> {t().classScreen.settingsTitle}</span>
          <Icon name="chevron" size={20} />
        </summary>
        <div class="mt-4">
          <RoomLinkForm initialValue={roomUrl()} onSaved={(url) => setRoomUrl(url)} />
        </div>
        {roomUrl() && (
          <button type="button" onClick={() => { clearRoomUrl(); clearActiveTeacher(); setRoomUrl(""); }} class="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border border-red-200 px-5 text-base font-semibold text-red-700 transition-colors hover:bg-red-50">
            {t().common.clear}
          </button>
        )}
      </details>
    </div>
  );
}
