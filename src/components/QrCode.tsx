import { createEffect, createSignal } from "solid-js";
import QRCode from "qrcode";
import { useI18n } from "../i18n";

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
    <>
      {dataUrl() ? (
        <img src={dataUrl()} alt={t().classScreen.qrTitle} width={props.size ?? 256} height={props.size ?? 256} class="mx-auto h-auto w-56 rounded-lg border border-teal-900/10 bg-white p-2" />
      ) : (
        <p class="text-slate-500">{t().common.loading}</p>
      )}
    </>
  );
}
