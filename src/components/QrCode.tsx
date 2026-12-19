import { createEffect, createSignal, Show } from "solid-js";
import QRCode from "qrcode";
import { useI18n } from "../i18n";
import { Icon } from "./Icon";

export function QrCode(props: { value: string; size?: number }) {
  const { t } = useI18n();
  const [dataUrl, setDataUrl] = createSignal("");
  createEffect(
    () => props.value,
    (value) => {
      if (!value) {
        setDataUrl("");
        return;
      }
      QRCode.toDataURL(value, { width: props.size ?? 256, margin: 1 })
        .then(setDataUrl)
        .catch(() => setDataUrl(""));
    },
  );
  return (
    <div>
      <Show
        when={dataUrl()}
        fallback={
          <div class="skeleton mx-auto h-56 w-56 rounded-xl" role="status" aria-label={t().common.loading} />
        }
      >
        <img
          src={dataUrl()}
          alt={t().classScreen.qrTitle}
          width={props.size ?? 256}
          height={props.size ?? 256}
          class={`mx-auto h-auto rounded-xl border border-slate-200 bg-white p-3 shadow-sm ${
            (props.size ?? 256) >= 320 ? "w-72 sm:w-80" : "w-56"
          }`}
        />
        <a
          href={dataUrl()}
          download="welcomeclass-qr.png"
          class="btn-secondary mx-auto mt-4"
        >
          <Icon name="download" size={20} /> {t().classScreen.qrDownload}
        </a>
      </Show>
    </div>
  );
}
