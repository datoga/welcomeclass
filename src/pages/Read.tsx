import { createSignal, For, onCleanup, Show } from "solid-js";
import { useI18n } from "../i18n";
import { translateText } from "../lib/translate";
import { Icon } from "../components/Icon";

interface OcrBlock {
  text: string;
  translation: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function ReadPage() {
  const { t } = useI18n();
  const [stream, setStream] = createSignal<MediaStream | null>(null);
  const [photo, setPhoto] = createSignal("");
  const [blocks, setBlocks] = createSignal<OcrBlock[]>([]);
  const [running, setRunning] = createSignal(false);
  const [error, setError] = createSignal("");
  const [hasCoords, setHasCoords] = createSignal(false);
  let videoRef: HTMLVideoElement | undefined;
  let canvasRef: HTMLCanvasElement | undefined;

  onCleanup(() => stopCamera());

  const stopCamera = () => {
    stream()?.getTracks().forEach((track) => track.stop());
    setStream(null);
  };

  const startCamera = async () => {
    setError("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setStream(media);
      if (videoRef) videoRef.srcObject = media;
    } catch {
      setError(t().readScreen.cameraDenied);
    }
  };

  const runOcr = async (image: string, imageWidth: number, imageHeight: number) => {
    setRunning(true);
    setBlocks([]);
    setError("");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(["spa", "eng"]);
      const result = await worker.recognize(image);
      await worker.terminate();
      const found: OcrBlock[] = [];
      for (const block of result.data.blocks ?? []) {
        for (const paragraph of block.paragraphs ?? []) {
        const text = paragraph.text.trim();
        if (!text) continue;
        const bbox = paragraph.bbox;
        const translated = await translateText(text, "es", "ru");
        found.push({
          text,
          translation: translated.translation,
          x: bbox ? (bbox.x0 / imageWidth) * 100 : 0,
          y: bbox ? (bbox.y0 / imageHeight) * 100 : 0,
          width: bbox ? ((bbox.x1 - bbox.x0) / imageWidth) * 100 : 0,
          height: bbox ? ((bbox.y1 - bbox.y0) / imageHeight) * 100 : 0,
        });
        }
      }
      setHasCoords(found.some((b) => b.width > 0 && b.height > 0));
      setBlocks(found);
      if (found.length === 0) setError(t().readScreen.noText);
    } catch {
      setError(t().readScreen.noText);
    } finally {
      setRunning(false);
    }
  };

  const capture = () => {
    if (!videoRef || !canvasRef) return;
    const video = videoRef;
    canvasRef.width = video.videoWidth;
    canvasRef.height = video.videoHeight;
    const ctx = canvasRef.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvasRef.toDataURL("image/png");
    setPhoto(dataUrl);
    stopCamera();
    void runOcr(dataUrl, video.videoWidth, video.videoHeight);
  };

  const samplePage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = "#12312f";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText(t().readScreen.sampleLine1, 60, 140);
    ctx.fillText(t().readScreen.sampleLine2, 60, 280);
    ctx.fillText(t().readScreen.sampleLine3, 60, 420);
    const dataUrl = canvas.toDataURL("image/png");
    setPhoto(dataUrl);
    void runOcr(dataUrl, 800, 600);
  };

  return (
    <div class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">{t().readScreen.title}</h1>
        <p class="mt-1 text-lg text-slate-600">{t().readScreen.subtitle}</p>
      </header>

      <section class="rounded-xl bg-white p-5 shadow-sm">
        <div class="flex flex-wrap gap-3">
          {!stream() && (
            <button type="button" onClick={() => void startCamera()} class="flex min-h-12 items-center gap-2 rounded-lg bg-teal-800 px-6 text-base font-semibold text-white hover:bg-teal-900">
              <Icon name="camera" /> {t().readScreen.startCamera}
            </button>
          )}
          {stream() && (
            <>
              <button type="button" onClick={capture} class="min-h-12 rounded-lg bg-teal-800 px-6 text-base font-semibold text-white hover:bg-teal-900">
                {t().readScreen.capture}
              </button>
              <button type="button" onClick={stopCamera} class="min-h-12 rounded-lg border border-teal-800 px-6 text-base font-semibold text-teal-800 hover:bg-teal-50">
                {t().readScreen.stopCamera}
              </button>
            </>
          )}
          <button type="button" onClick={samplePage} class="flex min-h-12 items-center gap-2 rounded-lg border border-teal-800 px-6 text-base font-semibold text-teal-800 hover:bg-teal-50">
            <Icon name="book" /> {t().readScreen.samplePage}
          </button>
        </div>
        <p class="mt-3 text-base text-slate-600">{t().readScreen.cameraHint}</p>
        <p class="mt-1 text-base text-slate-600">{t().readScreen.sampleHint}</p>
        <p class="mt-1 text-base text-slate-600">{t().readScreen.httpsNote}</p>

        {stream() && (
          <video ref={videoRef} autoplay playsinline muted class="mt-4 w-full rounded-lg border border-slate-300 bg-black" />
        )}
        <canvas ref={canvasRef} class="hidden" />

        {photo() && (
          <div class="mt-4">
            <div class="relative">
              <img src={photo()} alt={t().readScreen.originalText} class="w-full rounded-lg border border-slate-300" />
              <Show when={hasCoords()}>
                <For each={blocks()}>
                  {(block) =>
                    block.translation ? (
                      <div
                        class="absolute rounded bg-teal-900/85 px-2 py-1 text-sm font-semibold text-white"
                        style={{ left: `${block.x}%`, top: `${block.y}%`, width: `${Math.max(block.width, 20)}%` }}
                      >
                        {block.translation}
                      </div>
                    ) : null
                  }
                </For>
              </Show>
            </div>
            <button type="button" onClick={() => { setPhoto(""); setBlocks([]); }} class="mt-3 min-h-12 rounded-lg border border-teal-800 px-5 text-base font-semibold text-teal-800 hover:bg-teal-50">
              {t().readScreen.retake}
            </button>
          </div>
        )}

        {running() && (
          <p role="status" class="mt-4 text-lg font-medium text-teal-800">
            {t().readScreen.ocrRunning}
          </p>
        )}
        {error() && (
          <p role="alert" class="mt-4 text-base font-medium text-red-700">
            {error()}
          </p>
        )}
      </section>

      <Show when={blocks().length > 0}>
        <section class="rounded-xl bg-white p-5 shadow-sm">
          <h2 class="text-xl font-bold">{t().readScreen.blocksTitle}</h2>
          <p class="mt-1 text-base text-slate-600">{t().readScreen.overlayNote}</p>
          <div class="mt-4 flex flex-col gap-4">
            <For each={blocks()}>
              {(block) => (
                <div class="rounded-lg border border-slate-200 p-4">
                  <p class="text-sm font-semibold uppercase tracking-wide text-slate-500">{t().readScreen.originalText}</p>
                  <p class="mt-1 text-lg">{block.text}</p>
                  <p class="mt-2 text-sm font-semibold uppercase tracking-wide text-slate-500">{t().readScreen.translatedText}</p>
                  <p class="mt-1 text-lg font-semibold text-teal-900">{block.translation ?? t().speakScreen.noOffline}</p>
                </div>
              )}
            </For>
          </div>
        </section>
      </Show>
    </div>
  );
}
