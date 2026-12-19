import { createEffect, createSignal, onSettled, Show } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl, saveRoomUrl } from "../lib/whisperr";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { Icon } from "../components/Icon";
import { CardHeading, InlineStatus, PageHeader, StatusChip } from "../components/ui";

const DEMO_INTERVAL_MS = 6000;
const SESSION_LIMIT_SECONDS = 120;

export function ClassPage() {
  const { t } = useI18n();
  const [roomUrl, setRoomUrl] = createSignal("");
  const [embedFailed, setEmbedFailed] = createSignal(false);
  const [embedLoading, setEmbedLoading] = createSignal(true);
  const [demoIndex, setDemoIndex] = createSignal(0);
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
    () => roomUrl(),
    (url) => {
      if (url) return;
      const demoTimer = setInterval(() => setDemoIndex((i) => (i + 1) % 3), DEMO_INTERVAL_MS);
      return () => clearInterval(demoTimer);
    },
  );

  createEffect(
    () => timerRunning(),
    (running) => {
      if (!running) return;
      const sessionTimer = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(sessionTimer);
    },
  );

  const demoCaptions = () => [t().classScreen.demoCaption1, t().classScreen.demoCaption2, t().classScreen.demoCaption3];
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
      <PageHeader eyebrow={t().classScreen.eyebrow} title={t().classScreen.title} subtitle={t().classScreen.subtitle} />

      <Show
        when={roomUrl()}
        fallback={
          <section class="card animate-fade-up p-5 sm:p-6" aria-label={t().classScreen.title}>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <StatusChip tone="idle" label={t().classScreen.statusIdle} />
              <StatusChip tone="demo" label={t().classScreen.demoLabel} />
            </div>
            <h2 class="mt-4 text-xl font-bold tracking-tight text-teal-950">{t().classScreen.noRoomTitle}</h2>
            <p class="mt-1 text-base leading-relaxed text-slate-600">{t().classScreen.noRoomText}</p>
            <div class="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p class="eyebrow">{t().classScreen.demoTitle}</p>
              <p class="mt-1 text-sm text-slate-500">{t().classScreen.demoText}</p>
              <p class="mt-4 min-h-16 text-2xl font-semibold leading-snug text-teal-950" aria-live="polite">
                {demoCaptions()[demoIndex()]}
              </p>
              <div class="mt-3 flex items-center gap-2" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span class={`h-1.5 rounded-full transition-all ${demoIndex() === i ? "w-6 bg-teal-700" : "w-1.5 bg-slate-300"}`} />
                ))}
              </div>
              <button type="button" onClick={() => setDemoIndex((i) => (i + 1) % 3)} class="btn-secondary mt-4">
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
            <div class="flex flex-wrap gap-3">
              <a href={roomUrl()} target="_blank" rel="noreferrer" class="btn-primary">
                <Icon name="external" size={20} /> {t().classScreen.openLive}
              </a>
            </div>
            <p class="mt-3 break-all text-sm text-slate-500">{roomUrl()}</p>
            <p class="mt-2 flex items-start gap-2 text-base leading-relaxed text-slate-600">
              <Icon name="globe" size={18} /> {t().classScreen.languageHint}
            </p>
            <div class="mt-5">
              <p class="text-sm text-slate-500">{t().classScreen.embedNote}</p>
              {embedFailed() && <div class="mt-3"><InlineStatus kind="error">{t().classScreen.embedBlocked}</InlineStatus></div>}
              <div class="relative mt-3">
                <Show when={embedLoading() && !embedFailed()}>
                  <div class="skeleton absolute inset-0 z-10 h-96 rounded-xl" role="status" aria-label={t().common.loading} />
                </Show>
                <iframe
                  title="Whisperr live class"
                  src={roomUrl()}
                  class="h-96 w-full rounded-xl border border-slate-200 bg-white"
                  allow="microphone; camera; autoplay"
                  onLoad={() => {
                    setEmbedFailed(false);
                    setEmbedLoading(false);
                  }}
                  onError={() => {
                    setEmbedFailed(true);
                    setEmbedLoading(false);
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </Show>

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex items-start justify-between gap-4">
          <CardHeading icon="timer" title={t().classScreen.sessionTitle} hint={t().classScreen.sessionText} />
          <span class={`shrink-0 rounded-full px-3 py-1 text-sm font-bold tabular-nums ${seconds() >= SESSION_LIMIT_SECONDS ? "bg-amber-100 text-amber-800" : "bg-teal-50 text-teal-800"}`} aria-live="polite">
            {minutes()}:{secs()}
          </span>
        </div>
        <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.min(seconds(), SESSION_LIMIT_SECONDS)} aria-valuemin={0} aria-valuemax={SESSION_LIMIT_SECONDS} aria-label={t().classScreen.sessionTitle}>
          <div class={`h-full rounded-full transition-all duration-1000 ${seconds() >= SESSION_LIMIT_SECONDS ? "bg-amber-500" : "bg-teal-700"}`} style={{ width: `${progress()}%` }} />
        </div>
        <p class="mt-2 text-sm text-slate-500">
          {seconds() >= SESSION_LIMIT_SECONDS ? t().classScreen.sessionWarning : `${Math.max(0, SESSION_LIMIT_SECONDS - seconds())}s`}
        </p>
        <div class="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTimerRunning(true)}
            disabled={timerRunning()}
            class="btn-primary"
          >
            <Icon name="timer" size={20} /> {timerRunning() ? t().classScreen.sessionRunning : t().classScreen.sessionStart}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setSeconds(0);
            }}
            class="btn-secondary"
          >
            <Icon name="refresh" size={20} /> {t().classScreen.sessionReset}
          </button>
        </div>
      </section>

      {roomUrl() && (
        <section class="card animate-fade-up p-5 text-center sm:p-6">
          <CardHeading icon="qr" title={t().classScreen.qrTitle} hint={t().classScreen.qrHint} />
          <div class="mt-5">
            <QrCode value={appUrl()} />
          </div>
          <a href={appUrl()} target="_blank" rel="noreferrer" class="btn-secondary mx-auto mt-5">
            <Icon name="external" size={18} /> {t().classScreen.openNewTab}
          </a>
        </section>
      )}

      <section class="card animate-fade-up p-5 sm:p-6">
        <CardHeading icon="class" title={t().classScreen.settingsTitle} />
        <div class="mt-4">
          <RoomLinkForm initialValue={roomUrl()} onSaved={(url) => setRoomUrl(url)} />
        </div>
        {roomUrl() && (
          <button
            type="button"
            onClick={() => {
              clearRoomUrl();
              setRoomUrl("");
            }}
            class="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border border-red-200 px-5 text-base font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            {t().common.clear}
          </button>
        )}
      </section>
    </div>
  );
}
