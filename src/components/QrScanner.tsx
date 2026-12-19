import { createSignal, onCleanup, Show } from "solid-js";
import { useI18n } from "../i18n";
import { parseScannedQr } from "../lib/teachers";
import { Icon } from "./Icon";
import { InlineStatus } from "./ui";

type JsQr = (data: Uint8ClampedArray, width: number, height: number, opts?: { inversionAttempts?: string }) => { data: string } | null;

type Status = "idle" | "starting" | "scanning" | "denied" | "unsupported";

/**
 * Camera QR scanner. The jsQR library is lazy-loaded only when scanning
 * starts, so it never adds weight to the first load. Camera starts only
 * after a tap; the rear camera is preferred. An image upload is offered
 * as a fallback for a saved photo of a QR code.
 */
export function QrScanner(props: { onScanned: (roomUrl: string) => void; onClose: () => void }) {
  const { t } = useI18n();
  const [status, setStatus] = createSignal<Status>("idle");
  const [invalid, setInvalid] = createSignal(false);
  const [found, setFound] = createSignal(false);
  let videoRef: HTMLVideoElement | undefined;
  let canvasRef: HTMLCanvasElement | undefined;
  let fileInputRef: HTMLInputElement | undefined;
  let stream: MediaStream | null = null;
  let rafId = 0;
  let decode: JsQr | null = null;
  let stopped = false;
  let cooldownUntil = 0;

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if (status() === "scanning" || status() === "starting") setStatus("idle");
  };

  onCleanup(stop);

  const handleCode = (raw: string): boolean => {
    const roomUrl = parseScannedQr(raw);
    if (!roomUrl) {
      setInvalid(true);
      cooldownUntil = Date.now() + 1500;
      return false;
    }
    setFound(true);
    stop();
    props.onScanned(roomUrl);
    return true;
  };

  const decodeCanvas = (canvas: HTMLCanvasElement): boolean => {
    if (!decode) return false;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return false;
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = decode(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" });
    return code ? handleCode(code.data) : false;
  };

  const tick = () => {
    if (stopped) return;
    rafId = requestAnimationFrame(tick);
    if (Date.now() < cooldownUntil) return;
    const video = videoRef;
    const canvas = canvasRef;
    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) return;
    const scale = Math.min(1, 640 / video.videoWidth);
    canvas.width = Math.floor(video.videoWidth * scale);
    canvas.height = Math.floor(video.videoHeight * scale);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    decodeCanvas(canvas);
  };

  const startCamera = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }
    setStatus("starting");
    setInvalid(false);
    stopped = false;
    try {
      if (!decode) {
        const mod = await import("jsqr");
        decode = mod.default as JsQr;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      if (stopped) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      if (videoRef) {
        videoRef.srcObject = stream;
        await videoRef.play().catch(() => undefined);
      }
      setStatus("scanning");
      rafId = requestAnimationFrame(tick);
    } catch {
      setStatus("denied");
    }
  };

  const scanImageFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      if (!decode) {
        try {
          const mod = await import("jsqr");
          decode = mod.default as JsQr;
        } catch {
          setInvalid(true);
          URL.revokeObjectURL(url);
          return;
        }
      }
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 800 / img.width);
      canvas.width = Math.floor(img.width * scale);
      canvas.height = Math.floor(img.height * scale);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        if (!decodeCanvas(canvas)) setInvalid(true);
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setInvalid(true);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-3">
        <h3 class="flex items-center gap-2 text-lg font-bold text-teal-950">
          <Icon name="scan" size={22} /> {t().scan.title}
        </h3>
        <button type="button" onClick={props.onClose} class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-300 text-teal-800 transition-colors hover:bg-teal-50" aria-label={t().common.close}>
          <Icon name="x" size={20} />
        </button>
      </div>

      <Show when={status() === "scanning"}>
        <div class="relative overflow-hidden rounded-xl border border-slate-200 bg-black">
          <video ref={videoRef} autoplay playsinline muted class="w-full" />
          <span class="pointer-events-none absolute inset-6 rounded-lg border-2 border-dashed border-white/70" aria-hidden="true" />
          <span class="absolute inset-x-0 bottom-3 text-center text-sm font-semibold text-white/90">{t().scan.scanning}</span>
        </div>
      </Show>
      <canvas ref={canvasRef} class="hidden" />

      <Show when={status() === "starting"}>
        <div class="skeleton h-48 rounded-xl" role="status" aria-label={t().common.loading} />
      </Show>

      <Show when={status() === "denied"}>
        <InlineStatus kind="error">{t().scan.denied}</InlineStatus>
      </Show>
      <Show when={status() === "unsupported"}>
        <InlineStatus kind="error">{t().scan.unsupported}</InlineStatus>
      </Show>
      <Show when={invalid() && !found()}>
        <InlineStatus kind="error">{t().scan.invalid}</InlineStatus>
      </Show>
      <Show when={found()}>
        <InlineStatus kind="success">{t().scan.found}</InlineStatus>
      </Show>

      <p class="flex items-center gap-2 text-sm font-semibold text-slate-500">
        <Icon name="shield" size={16} /> {t().scan.httpsNote}
      </p>

      <div class="flex flex-wrap gap-3">
        {status() === "scanning" ? (
          <button type="button" onClick={stop} class="btn-secondary">
            <Icon name="stop" size={18} /> {t().scan.stop}
          </button>
        ) : (
          <button type="button" onClick={() => void startCamera()} class="btn-primary">
            <Icon name="camera" size={20} /> {t().scan.start}
          </button>
        )}
        <button type="button" onClick={() => fileInputRef?.click()} class="btn-secondary">
          <Icon name="image" size={20} /> {t().scan.upload}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          class="hidden"
          aria-label={t().scan.upload}
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            if (file) scanImageFile(file);
            e.currentTarget.value = "";
          }}
        />
      </div>
    </div>
  );
}
