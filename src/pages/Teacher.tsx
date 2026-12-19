import { createSignal } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl } from "../lib/whisperr";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { Icon } from "../components/Icon";
import { CardHeading, PageHeader, StepBadge } from "../components/ui";

export function TeacherPage() {
  const { t } = useI18n();
  const [roomUrl, setRoomUrl] = createSignal(loadRoomUrl());
  const [checked, setChecked] = createSignal<Set<number>>(new Set());

  const appUrl = () => (roomUrl() ? appUrlWithRoom(window.location.origin, roomUrl()) : window.location.origin);

  const toggleCheck = (i: number) => {
    const next = new Set(checked());
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setChecked(next);
  };

  const steps = (keys: string[]) => (
    <ol class="mt-4 space-y-3">
      {keys.map((key, i) => (
        <li class="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-inset ring-slate-200/60">
          <StepBadge n={i + 1} />
          <span class="pt-1 text-base leading-relaxed">{(t().teacher as Record<string, string>)[key]}</span>
        </li>
      ))}
    </ol>
  );

  const trouble = () => [
    { title: t().teacher.troubleMicTitle, body: t().teacher.troubleMic },
    { title: t().teacher.troublePermissionTitle, body: t().teacher.troublePermission },
    { title: t().teacher.troubleLinkTitle, body: t().teacher.troubleLink },
    { title: t().teacher.troubleSpeechTitle, body: t().teacher.troubleSpeech },
    { title: t().teacher.troubleLagTitle, body: t().teacher.troubleLag },
    { title: t().teacher.troubleNoiseTitle, body: t().teacher.troubleNoise },
  ];

  return (
    <div class="space-y-5">
      <PageHeader eyebrow={t().teacher.eyebrow} title={t().teacher.title} subtitle={t().teacher.subtitle} />

      <section class="card animate-fade-up p-5 sm:p-6">
        <CardHeading icon="class" title={t().teacher.roomTitle} hint={t().teacher.roomText} />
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
            {t().teacher.roomClear}
          </button>
        )}
      </section>

      {roomUrl() && (
        <section class="card animate-fade-up p-5 text-center sm:p-6">
          <CardHeading icon="qr" title={t().teacher.qrTitle} hint={t().teacher.qrText} />
          <div class="mt-5">
            <QrCode value={appUrl()} />
          </div>
        </section>
      )}

      <section class="card animate-fade-up p-5 sm:p-6">
        <CardHeading icon="timer" title={t().teacher.timerTitle} hint={t().teacher.timerText} />
        <h3 class="mt-5 text-base font-bold text-teal-950">{t().teacher.checklistTitle}</h3>
        <ul class="mt-3 space-y-2">
          {["timerStep1", "timerStep2", "timerStep3", "timerStep4"].map((key, i) => (
            <li>
              <button
                type="button"
                onClick={() => toggleCheck(i)}
                aria-pressed={checked().has(i) ? "true" : "false"}
                class={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-base leading-relaxed transition-colors ${
                  checked().has(i)
                    ? "border-teal-800/30 bg-teal-50 text-slate-500 line-through decoration-teal-800/40"
                    : "border-slate-200 bg-white hover:border-teal-800/40"
                }`}
              >
                <span
                  class={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                    checked().has(i) ? "border-teal-800 bg-teal-800 text-white" : "border-slate-300 bg-white text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  <Icon name="check" size={16} />
                </span>
                <span class="pt-0.5">{(t().teacher as Record<string, string>)[key]}</span>
              </button>
            </li>
          ))}
        </ul>
        <p class="mt-3 text-sm text-slate-500">
          {checked().size}/4
        </p>
      </section>

      <div class="grid gap-5 lg:grid-cols-2">
        <section class="card animate-fade-up p-5 sm:p-6">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true">
              <Icon name="phone" size={24} />
            </span>
            <div>
              <h2 class="text-xl font-bold tracking-tight text-teal-950">{t().teacher.flavorATitle}</h2>
              <p class="text-sm text-slate-500">{t().teacher.flavorASubtitle}</p>
            </div>
          </div>
          {steps(["flavorAStep1", "flavorAStep2", "flavorAStep3", "flavorAStep4", "flavorAStep5", "flavorAStep6", "flavorAStep7", "flavorAStep8"])}
        </section>

        <section class="card animate-fade-up p-5 sm:p-6">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true">
              <Icon name="laptop" size={24} />
            </span>
            <div>
              <h2 class="text-xl font-bold tracking-tight text-teal-950">{t().teacher.flavorBTitle}</h2>
              <p class="text-sm text-slate-500">{t().teacher.flavorBSubtitle}</p>
            </div>
          </div>
          {steps(["flavorBStep1", "flavorBStep2", "flavorBStep3", "flavorBStep4", "flavorBStep5", "flavorBStep6", "flavorBStep7", "flavorBStep8"])}
        </section>
      </div>

      <section class="card animate-fade-up p-5 sm:p-6">
        <CardHeading icon="alert" title={t().teacher.troubleTitle} />
        <div class="mt-4 space-y-2">
          {trouble().map((item) => (
            <details class="trouble rounded-xl border border-slate-200">
              <summary class="flex items-center justify-between gap-3 px-4 py-3.5 text-base font-semibold text-teal-950 hover:bg-slate-50">
                {item.title}
                <span class="chev shrink-0 text-slate-400" aria-hidden="true">
                  <Icon name="chevron" size={20} />
                </span>
              </summary>
              <p class="border-t border-slate-100 px-4 py-3 text-base leading-relaxed text-slate-600">{item.body}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
