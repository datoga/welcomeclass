import { createEffect, createSignal, onSettled } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl, saveRoomUrl } from "../lib/whisperr";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { Icon } from "../components/Icon";

const DEMO_INTERVAL_MS = 6000;

export function ClassPage() {
  const { t } = useI18n();
  const [roomUrl, setRoomUrl] = createSignal("");
  const [embedFailed, setEmbedFailed] = createSignal(false);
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
    <div class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">{t().classScreen.title}</h1>
        <p class="mt-1 text-lg text-slate-600">{t().classScreen.subtitle}</p>
      </header>

      {roomUrl() ? (
        <section class="rounded-xl bg-white p-5 shadow-sm" aria-label={t().classScreen.title}>
          <div class="flex flex-wrap items-center gap-3">
            <a
              href={roomUrl()}
              target="_blank"
              rel="noreferrer"
              class="flex min-h-14 items-center gap-2 rounded-lg bg-teal-800 px-6 text-lg font-semibold text-white hover:bg-teal-900"
            >
              <Icon name="external" /> {t().classScreen.openLive}
            </a>
            <button type="button" onClick={copyLink} class="flex min-h-14 items-center gap-2 rounded-lg border border-teal-800 px-5 text-lg font-semibold text-teal-800 hover:bg-teal-50">
              <Icon name="copy" /> {copied() ? t().common.copied : t().common.copy}
            </button>
          </div>
          <p class="mt-3 break-all text-base text-slate-600">{roomUrl()}</p>
          <p class="mt-2 text-base text-slate-600">{t().classScreen.languageHint}</p>
          <div class="mt-4">
            <p class="mb-2 text-base text-slate-600">{t().classScreen.embedNote}</p>
            {embedFailed() && (
              <p role="alert" class="mb-2 text-base font-medium text-red-700">
                {t().classScreen.embedBlocked}
              </p>
            )}
            <iframe
              title="Whisperr live class"
              src={roomUrl()}
              class="h-96 w-full rounded-lg border border-slate-300 bg-white"
              allow="microphone; camera; autoplay"
              onLoad={() => setEmbedFailed(false)}
              onError={() => setEmbedFailed(true)}
            />
          </div>
        </section>
      ) : (
        <section class="rounded-xl bg-white p-5 shadow-sm">
          <p class="text-lg font-semibold">{t().classScreen.noRoomTitle}</p>
          <p class="mt-1 text-base text-slate-600">{t().classScreen.noRoomText}</p>
          <div class="mt-4 rounded-lg border-2 border-dashed border-teal-800/40 bg-teal-50 p-4">
            <p class="inline-block rounded bg-amber-200 px-2 py-0.5 text-sm font-bold uppercase tracking-wide text-amber-900">
              {t().classScreen.demoLabel}
            </p>
            <p class="mt-2 text-base text-slate-600">{t().classScreen.demoText}</p>
            <p class="mt-3 min-h-14 text-2xl font-semibold leading-snug" aria-live="polite">
              {demoCaptions()[demoIndex()]}
            </p>
            <button
              type="button"
              onClick={() => setDemoIndex((i) => (i + 1) % 3)}
              class="mt-2 min-h-12 rounded-lg border border-teal-800 px-5 text-base font-semibold text-teal-800 hover:bg-teal-100"
            >
              {t().classScreen.demoNext}
            </button>
          </div>
        </section>
      )}

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="flex items-center gap-2 text-xl font-bold">
          <Icon name="timer" /> {t().classScreen.sessionTitle}
        </h2>
        <p class="mt-1 text-base text-slate-600">{t().classScreen.sessionText}</p>
        <p class="mt-3 text-4xl font-bold tabular-nums" aria-live="polite">
          {minutes()}:{secs()}
        </p>
        {seconds() >= 120 && (
          <p role="alert" class="mt-2 text-base font-medium text-amber-800">
            {t().classScreen.sessionWarning}
          </p>
        )}
        <div class="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTimerRunning(true)}
            disabled={timerRunning()}
            class="min-h-12 rounded-lg bg-teal-800 px-6 text-base font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
          >
            {timerRunning() ? t().classScreen.sessionRunning : t().classScreen.sessionStart}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setSeconds(0);
            }}
            class="min-h-12 rounded-lg border border-teal-800 px-6 text-base font-semibold text-teal-800 hover:bg-teal-50"
          >
            {t().classScreen.sessionReset}
          </button>
        </div>
      </section>

      {roomUrl() && (
        <section class="rounded-xl bg-white p-5 text-center shadow-sm">
          <h2 class="text-xl font-bold">{t().classScreen.qrTitle}</h2>
          <p class="mt-1 text-base text-slate-600">{t().classScreen.qrHint}</p>
          <div class="mt-4">
            <QrCode value={appUrl()} />
          </div>
          <a
            href={appUrl()}
            target="_blank"
            rel="noreferrer"
            class="mt-3 inline-block min-h-12 rounded-lg border border-teal-800 px-5 py-3 text-base font-semibold text-teal-800 hover:bg-teal-50"
          >
            {t().classScreen.openNewTab}
          </a>
        </section>
      )}

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().classScreen.settingsTitle}</h2>
        <div class="mt-3">
          <RoomLinkForm initialValue={roomUrl()} onSaved={(url) => setRoomUrl(url)} />
        </div>
        {roomUrl() && (
          <button
            type="button"
            onClick={() => {
              clearRoomUrl();
              setRoomUrl("");
            }}
            class="mt-3 min-h-12 rounded-lg border border-red-700 px-5 text-base font-semibold text-red-700 hover:bg-red-50"
          >
            {t().common.clear}
          </button>
        )}
      </section>
    </div>
  );
}
