// Legacy teacher setup inside the student app. The dedicated teacher
// portal at /teach (src/pages/Teach.tsx) is now the teacher area;
// /app/teacher and /teacher redirect there. Kept for reference.
import { createSignal } from "solid-js";
import { useI18n } from "../i18n";
import { appUrlWithRoom, clearRoomUrl, loadRoomUrl } from "../lib/whisperr";
import { QrCode } from "../components/QrCode";
import { RoomLinkForm } from "../components/RoomLinkForm";
import { TeachersCard } from "../components/TeachersCard";
import { clearActiveTeacher } from "../lib/teachers";
import { Icon } from "../components/Icon";

const GUIDE_URL = "https://github.com/datoga/welcomeclass/blob/main/docs/teacher-guide.md";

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

  const restartSteps = () => [t().teacher.timerStep1, t().teacher.timerStep2, t().teacher.timerStep3, t().teacher.timerStep4];

  return (
    <div class="space-y-5">
      <h1 class="text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">{t().teacher.title}</h1>

      {/* 3 visual steps: link, QR, restart */}
      <ol class="grid gap-3 sm:grid-cols-3">
        {[
          { n: 1, icon: "class" as const, title: t().teacher.roomTitle },
          { n: 2, icon: "qr" as const, title: t().teacher.qrTitle },
          { n: 3, icon: "refresh" as const, title: t().teacher.timerTitle },
        ].map((s) => (
          <li class="card flex items-center gap-3 p-4">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true">
              <Icon name={s.icon} size={24} />
            </span>
            <span class="text-base font-bold leading-snug text-teal-950">{s.title}</span>
          </li>
        ))}
      </ol>

      <section class="card animate-fade-up p-5 sm:p-6">
        <h2 class="text-xl font-bold text-teal-950">{t().teacher.roomTitle}</h2>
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

      {roomUrl() && (
        <section class="card animate-fade-up p-5 text-center sm:p-6">
          <h2 class="flex items-center justify-center gap-2 text-xl font-bold text-teal-950">
            <Icon name="qr" size={22} /> {t().teacher.qrTitle}
          </h2>
          <div class="mt-5"><QrCode value={appUrl()} /></div>
        </section>
      )}

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex items-center justify-between gap-3">
          <h2 class="flex items-center gap-2 text-xl font-bold text-teal-950">
            <Icon name="timer" size={22} /> {t().teacher.checklistTitle}
          </h2>
          <span class="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold tabular-nums text-teal-800">{checked().size}/4</span>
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

      <div class="grid gap-5 sm:grid-cols-2">
        <section class="card animate-fade-up p-5">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true"><Icon name="phone" size={24} /></span>
            <h2 class="text-xl font-bold text-teal-950">{t().teacher.flavorATitle}</h2>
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
            <h2 class="text-xl font-bold text-teal-950">{t().teacher.flavorBTitle}</h2>
          </div>
          <ul class="mt-4 space-y-2 text-base font-semibold leading-snug text-slate-700">
            <li>· {t().teacher.flavorBPoint1}</li>
            <li>· {t().teacher.flavorBPoint2}</li>
            <li>· {t().teacher.flavorBPoint3}</li>
          </ul>
        </section>
      </div>

      <section class="card animate-fade-up flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
        <div>
          <h2 class="text-xl font-bold text-teal-950">{t().teacher.guideTitle}</h2>
          <p class="mt-1 text-base font-semibold text-slate-600">{t().teacher.guideHint}</p>
        </div>
        <a href={GUIDE_URL} target="_blank" rel="noreferrer" class="btn-primary">
          {t().common.guide} <Icon name="external" size={20} />
        </a>
      </section>
    </div>
  );
}
