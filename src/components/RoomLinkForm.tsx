import { createSignal } from "solid-js";
import { useI18n } from "../i18n";
import { isWhisperrRoomUrl, saveRoomUrl } from "../lib/whisperr";
import { InlineStatus } from "./ui";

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
    <form onSubmit={submit} class="space-y-3" novalidate>
      <label for="room-url" class="block text-base font-semibold text-teal-950">
        {t().classScreen.roomLabel}
      </label>
      <div class="flex flex-col gap-3 sm:flex-row">
        <input
          id="room-url"
          type="url"
          inputmode="url"
          autocomplete="off"
          class="input flex-1"
          placeholder={t().classScreen.roomPlaceholder}
          value={value()}
          onInput={(e) => {
            setValue(e.currentTarget.value);
            setSaved(false);
          }}
          aria-invalid={error() ? "true" : "false"}
          aria-describedby={error() ? "room-url-error" : undefined}
        />
        <button type="submit" class="btn-primary shrink-0">
          {t().common.save}
        </button>
      </div>
      {error() && <InlineStatus kind="error">{error()}</InlineStatus>}
      {saved() && <InlineStatus kind="success">{t().classScreen.roomSaved}</InlineStatus>}
    </form>
  );
}
