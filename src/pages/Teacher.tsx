import { createSignal } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl } from "../lib/whisperr";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { Icon } from "../components/Icon";

export function TeacherPage() {
  const { t } = useI18n();
  const [roomUrl, setRoomUrl] = createSignal(loadRoomUrl());

  const appUrl = () => (roomUrl() ? appUrlWithRoom(window.location.origin, roomUrl()) : window.location.origin);

  const steps = (keys: string[]) => (
    <ol class="mt-2 list-decimal space-y-2 pl-6 text-base leading-relaxed">
      {keys.map((key) => (
        <li>{(t().teacher as Record<string, string>)[key]}</li>
      ))}
    </ol>
  );

  return (
    <div class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">{t().teacher.title}</h1>
        <p class="mt-1 text-lg text-slate-600">{t().teacher.subtitle}</p>
      </header>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().teacher.roomTitle}</h2>
        <p class="mt-1 text-base text-slate-600">{t().teacher.roomText}</p>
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
            class="mt-3 min-h-12 rounded-lg border border-red-700 px-5 text-base font-semibold text-red-700 hover:bg-red-50"
          >
            {t().teacher.roomClear}
          </button>
        )}
      </section>

      {roomUrl() && (
        <section class="rounded-xl bg-white p-5 text-center shadow-sm">
          <h2 class="text-xl font-bold">{t().teacher.qrTitle}</h2>
          <p class="mt-1 text-base text-slate-600">{t().teacher.qrText}</p>
          <div class="mt-4">
            <QrCode value={appUrl()} />
          </div>
        </section>
      )}

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="flex items-center gap-2 text-xl font-bold">
          <Icon name="timer" /> {t().teacher.timerTitle}
        </h2>
        <p class="mt-1 text-base text-slate-600">{t().teacher.timerText}</p>
        {steps(["timerStep1", "timerStep2", "timerStep3", "timerStep4"])}
      </section>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().teacher.flavorATitle}</h2>
        {steps(["flavorAStep1", "flavorAStep2", "flavorAStep3", "flavorAStep4", "flavorAStep5", "flavorAStep6", "flavorAStep7", "flavorAStep8"])}
      </section>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().teacher.flavorBTitle}</h2>
        {steps(["flavorBStep1", "flavorBStep2", "flavorBStep3", "flavorBStep4", "flavorBStep5", "flavorBStep6", "flavorBStep7", "flavorBStep8"])}
      </section>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().teacher.troubleTitle}</h2>
        <ul class="mt-2 list-disc space-y-2 pl-6 text-base leading-relaxed">
          <li>{t().teacher.troubleMic}</li>
          <li>{t().teacher.troublePermission}</li>
          <li>{t().teacher.troubleLink}</li>
          <li>{t().teacher.troubleSpeech}</li>
          <li>{t().teacher.troubleLag}</li>
          <li>{t().teacher.troubleNoise}</li>
        </ul>
      </section>
    </div>
  );
}
