import { createSignal } from "solid-js";
import { useI18n } from "../i18n";
import { isWhisperrRoomUrl, saveRoomUrl } from "../lib/whisperr";

export function RoomLinkForm(props: { initialValue: string; onSaved: (url: string) => void }) {
  const { t } = useI18n();
  const [value, setValue] = createSignal(props.initialValue);
  const [error, setError] = createSignal("");
  const [saved, setSaved] = createSignal(false);

  const submit = (event: Event) => {
    event.preventDefault();
    const url = value().trim();
    if (!isWhisperrRoomUrl(url)) {
      setError(t().classScreen.roomInvalid);
      setSaved(false);
      return;
    }
    if (saveRoomUrl(url)) {
      setError("");
      setSaved(true);
      props.onSaved(url);
    } else {
      setError(t().classScreen.roomInvalid);
      setSaved(false);
    }
  };

  return (
    <form onSubmit={submit} class="space-y-3">
      <label for="room-url" class="block text-base font-semibold">
        {t().classScreen.roomLabel}
      </label>
      <input
        id="room-url"
        type="url"
        inputmode="url"
        autocomplete="off"
        class="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-base"
        placeholder={t().classScreen.roomPlaceholder}
        value={value()}
        onInput={(e) => setValue(e.currentTarget.value)}
        aria-invalid={error() ? "true" : "false"}
        aria-describedby={error() ? "room-url-error" : undefined}
      />
      {error() && (
        <p id="room-url-error" role="alert" class="text-base font-medium text-red-700">
          {error()}
        </p>
      )}
      {saved() && (
        <p role="status" class="text-base font-medium text-teal-800">
          {t().classScreen.roomSaved}
        </p>
      )}
      <button type="submit" class="min-h-12 rounded-lg bg-teal-800 px-6 text-base font-semibold text-white hover:bg-teal-900">
        {t().common.save}
      </button>
    </form>
  );
}
