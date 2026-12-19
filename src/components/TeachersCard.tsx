import { createSignal, For, onSettled, Show } from "solid-js";
import { useI18n } from "../i18n";
import {
  activeTeacher,
  addTeacher,
  clearActiveTeacher,
  findTeacherByRoom,
  loadTeachers,
  removeTeacher,
  renameTeacher,
  saveTeachers,
  setActiveTeacher,
  suggestTeacherName,
  type Teacher,
} from "../lib/teachers";
import { clearRoomUrl } from "../lib/whisperr";
import { QrScanner } from "./QrScanner";
import { Icon } from "./Icon";
import { InlineStatus } from "./ui";

/**
 * Saved teachers, stored only in this browser's localStorage.
 * Scan a teacher QR (or save the current class) to add one, tap a
 * teacher to join their class, rename or delete from the row.
 */
export function TeachersCard(props: { roomUrl: string; onSelectTeacher: (roomUrl: string) => void }) {
  const { t } = useI18n();
  const [teachers, setTeachers] = createSignal<Teacher[]>([]);
  const [scanning, setScanning] = createSignal(false);
  const [scannedRoom, setScannedRoom] = createSignal("");
  const [name, setName] = createSignal("");
  const [saved, setSaved] = createSignal(false);
  const [editingId, setEditingId] = createSignal("");
  const [editingName, setEditingName] = createSignal("");
  const [confirmDeleteId, setConfirmDeleteId] = createSignal("");

  onSettled(() => {
    setTeachers(loadTeachers());
  });

  const persist = (list: Teacher[]) => {
    setTeachers(list);
    saveTeachers(list);
  };

  const active = () => activeTeacher(teachers(), props.roomUrl);

  const select = (teacher: Teacher) => {
    setActiveTeacher(teacher);
    props.onSelectTeacher(teacher.roomUrl);
  };

  const saveScanned = () => {
    const room = scannedRoom();
    if (!room) return;
    const result = addTeacher(teachers(), name(), room);
    if (!result) return;
    persist(result.teachers);
    setScannedRoom("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    select(result.teacher);
  };

  const saveCurrent = () => {
    if (!props.roomUrl || findTeacherByRoom(teachers(), props.roomUrl)) return;
    const result = addTeacher(teachers(), "", props.roomUrl);
    if (!result) return;
    persist(result.teachers);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const remove = (teacher: Teacher) => {
    persist(removeTeacher(teachers(), teacher.id));
    setConfirmDeleteId("");
    if (active()?.id === teacher.id || props.roomUrl === teacher.roomUrl) {
      clearActiveTeacher();
      clearRoomUrl();
      props.onSelectTeacher("");
    }
  };

  const saveRename = (teacher: Teacher) => {
    persist(renameTeacher(teachers(), teacher.id, editingName()));
    setEditingId("");
  };

  return (
    <section class="card animate-fade-up p-5 sm:p-6" aria-label={t().teachers.title}>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="flex items-center gap-2 text-xl font-bold text-teal-950">
          <Icon name="teacher" size={22} /> {t().teachers.title}
        </h2>
        <span class="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold tabular-nums text-teal-800">{teachers().length}</span>
      </div>

      <Show when={teachers().length === 0} fallback={
        <ul class="mt-4 space-y-2">
          <For each={teachers()}>
            {(teacher) => {
              const isActive = () => active()?.id === teacher.id;
              return (
                <li class={`flex items-center gap-3 rounded-xl border px-3 py-2 ${isActive() ? "border-teal-800/40 bg-teal-50" : "border-slate-200 bg-white"}`}>
                  <Show
                    when={editingId() !== teacher.id}
                    fallback={
                      <span class="min-w-0 flex-1">
                        <input
                          class="input min-h-11 w-full"
                          value={editingName()}
                          aria-label={t().teachers.nameLabel}
                          onInput={(e) => setEditingName(e.currentTarget.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveRename(teacher);
                            if (e.key === "Escape") setEditingId("");
                          }}
                        />
                      </span>
                    }
                  >
                    <button
                      type="button"
                      onClick={() => select(teacher)}
                      class="flex min-w-0 flex-1 items-center gap-3 text-left"
                      aria-pressed={isActive() ? "true" : "false"}
                    >
                      <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-800 text-lg font-bold text-white" aria-hidden="true">
                        {teacher.name.trim().charAt(0).toUpperCase()}
                      </span>
                      <span class="min-w-0">
                        <span class="block truncate text-base font-bold text-teal-950">{teacher.name}</span>
                        {isActive() && <span class="text-sm font-semibold text-teal-800">{t().teachers.active}</span>}
                      </span>
                    </button>
                  </Show>
                  <Show
                    when={editingId() === teacher.id}
                    fallback={
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(teacher.id);
                            setEditingName(teacher.name);
                            setConfirmDeleteId("");
                          }}
                          class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-teal-800 transition-colors hover:bg-teal-100"
                          aria-label={t().teachers.rename}
                        >
                          <Icon name="edit" size={20} />
                        </button>
                        {confirmDeleteId() === teacher.id ? (
                          <button type="button" onClick={() => remove(teacher)} class="inline-flex min-h-11 items-center gap-1 rounded-full bg-red-600 px-3 text-sm font-bold text-white">
                            {t().teachers.deleteConfirm}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(teacher.id)}
                            class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-red-700 transition-colors hover:bg-red-50"
                            aria-label={t().teachers.delete}
                          >
                            <Icon name="trash" size={20} />
                          </button>
                        )}
                      </>
                    }
                  >
                    <button type="button" onClick={() => saveRename(teacher)} class="inline-flex min-h-11 items-center gap-1 rounded-full bg-teal-800 px-4 text-sm font-bold text-white">
                      <Icon name="check" size={18} /> {t().common.save}
                    </button>
                    <button type="button" onClick={() => setEditingId("")} class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-300 text-teal-800" aria-label={t().common.cancel}>
                      <Icon name="x" size={20} />
                    </button>
                  </Show>
                </li>
              );
            }}
          </For>
        </ul>
      }>
        <p class="mt-3 text-base font-semibold text-slate-500">{t().teachers.empty}</p>
      </Show>

      {saved() && (
        <div class="mt-4"><InlineStatus kind="success">{t().teachers.saved}</InlineStatus></div>
      )}

      <Show when={scanning()}>
        <div class="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <QrScanner
            onScanned={(room) => {
              setScannedRoom(room);
              setScanning(false);
              setName(suggestTeacherName(teachers()));
            }}
            onClose={() => setScanning(false)}
          />
        </div>
      </Show>

      <Show when={scannedRoom()}>
        <form
          class="mt-5 space-y-3 rounded-xl border border-teal-800/30 bg-teal-50 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            saveScanned();
          }}
        >
          <h3 class="text-lg font-bold text-teal-950">{t().teachers.addTitle}</h3>
          <label for="teacher-name" class="block text-base font-semibold text-teal-950">{t().teachers.nameLabel}</label>
          <input
            id="teacher-name"
            class="input w-full"
            value={name()}
            placeholder={t().teachers.namePlaceholder}
            onInput={(e) => setName(e.currentTarget.value)}
            autofocus
          />
          <div class="flex flex-wrap gap-3">
            <button type="submit" class="btn-primary">
              <Icon name="check" size={20} /> {t().common.save}
            </button>
            <button type="button" onClick={() => setScannedRoom("")} class="btn-secondary">{t().common.cancel}</button>
          </div>
        </form>
      </Show>

      <div class="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={() => { setScanning((s) => !s); setScannedRoom(""); }} class="btn-primary">
          <Icon name="scan" size={20} /> {t().teachers.scanQr}
        </button>
        {props.roomUrl && !findTeacherByRoom(teachers(), props.roomUrl) && (
          <button type="button" onClick={saveCurrent} class="btn-secondary">
            <Icon name="plus" size={20} /> {t().teachers.saveCurrent}
          </button>
        )}
      </div>
    </section>
  );
}
