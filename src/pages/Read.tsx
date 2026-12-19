import { createSignal, For, onCleanup, Show } from "solid-js";
import { useI18n } from "../i18n";
import { translateText } from "../lib/translate";
import { Icon } from "../components/Icon";
import { CardHeading, InlineStatus, PageHeader, StepBadge } from "../components/ui";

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
  const [denied, setDenied] = createSignal(false);
  const [hasCoords, setHasCoords] = createSignal(false);
  let videoRef: HTMLVideoElement | undefined;
  let canvasRef: HTMLCanvasElement | undefined;

  onCleanup(() => stopCamera());

  const step = () => (blocks().length > 0 || photo() ? 3 : stream() ? 2 : 1);

  const stopCamera = () => {
    stream()?.getTracks().forEach((track) => track.stop());
    setStream(null);
  };

  const startCamera = async () => {
    setError("");
    setDenied(false);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setStream(media);
      if (videoRef) videoRef.srcObject = media;
    } catch {
      setDenied(true);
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

  const reset = () => {
    setPhoto("");
    setBlocks([]);
    setError("");
    setDenied(false);
  };

  const steps = () => [
    { n: 1, label: t().readScreen.stepCapture },
    { n: 2, label: t().readScreen.stepRead },
    { n: 3, label: t().readScreen.stepTranslate },
  ];

  return (
    <div class="space-y-5">
      <PageHeader eyebrow={t().readScreen.eyebrow} title={t().readScreen.title} subtitle={t().readScreen.subtitle} />

      <ol class="card animate-fade-up flex items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5" aria-label={t().readScreen.title}>
        {steps().map((s, i) => (
          <>
            <li class="flex min-w-0 items-center gap-2">
              <StepBadge n={s.n} done={step() > s.n} />
              <span class={`truncate text-sm font-semibold ${step() >= s.n ? "text-teal-950" : "text-slate-400"}`}>{s.label}</span>
            </li>
            {i < steps().length - 1 && <li class="h-px min-w-3 flex-1 bg-slate-200" aria-hidden="true" />}
          </>
        ))}
      </ol>

      <section class="card animate-fade-up p-5 sm:p-6">
        <div class="flex flex-wrap gap-3">
          {!stream() && (
            <button type="button" onClick={() => void startCamera()} class="btn-primary">
              <Icon name="camera" size={20} /> {t().readScreen.startCamera}
            </button>
          )}
          {stream() && (
            <>
              <button type="button" onClick={capture} class="btn-primary">
                {t().readScreen.capture}
              </button>
              <button type="button" onClick={stopCamera} class="btn-secondary">
                {t().readScreen.stopCamera}
              </button>
            </>
          )}
          <button type="button" onClick={samplePage} class="btn-secondary">
            <Icon name="book" size={20} /> {t().readScreen.samplePage}
          </button>
        </div>
        <div class="mt-4 flex flex-col gap-1 text-base text-slate-600">
          <p>{t().readScreen.cameraHint}</p>
          <p>{t().readScreen.sampleHint}</p>
          <p class="flex items-center gap-2 text-sm text-slate-500">
            <Icon name="shield" size={16} /> {t().readScreen.httpsNote}
          </p>
        </div>

        {stream() && (
          <div class="relative mt-5 overflow-hidden rounded-xl border border-slate-200 bg-black">
            <video ref={videoRef} autoplay playsinline muted class="w-full" />
            <span class="absolute inset-3 rounded-lg border-2 border-dashed border-white/50" aria-hidden="true" />
          </div>
        )}
        <canvas ref={canvasRef} class="hidden" />

        {photo() && (
          <div class="mt-5">
            <div class="relative overflow-hidden rounded-xl border border-slate-200">
              <img src={photo()} alt={t().readScreen.originalText} class="w-full" />
              <Show when={hasCoords() && !running()}>
                <For each={blocks()}>
                  {(block) =>
                    block.translation ? (
                      <div
                        class="absolute rounded-md bg-teal-950/90 px-2 py-1 text-sm font-semibold leading-snug text-white shadow-md backdrop-blur-sm"
                        style={{ left: `${block.x}%`, top: `${block.y}%`, width: `${Math.max(block.width, 20)}%` }}
                      >
                        {block.translation}
                      </div>
                    ) : null
                  }
                </For>
              </Show>
              <Show when={running()}>
                <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-sm" role="status">
                  <div class="h-2 w-48 overflow-hidden rounded-full bg-slate-200">
                    <div class="skeleton h-full w-full rounded-full" />
                  </div>
                  <p class="text-base font-semibold text-teal-900">{t().readScreen.ocrRunning}</p>
                </div>
              </Show>
            </div>
            <button type="button" onClick={reset} class="btn-secondary mt-4">
              <Icon name="refresh" size={18} /> {t().readScreen.retake}
            </button>
          </div>
        )}

        {running() && !photo() && (
          <div class="mt-5 flex items-center gap-3 rounded-xl bg-teal-50 px-4 py-3" role="status">
            <div class="h-2 flex-1 overflow-hidden rounded-full bg-teal-100">
              <div class="skeleton h-full w-full rounded-full" />
            </div>
            <p class="text-base font-semibold text-teal-900">{t().readScreen.ocrRunning}</p>
          </div>
        )}
        {denied() && (
          <div class="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p class="flex items-center gap-2 text-lg font-bold text-amber-900">
              <Icon name="alert" size={20} /> {t().readScreen.cameraDeniedTitle}
            </p>
            <p class="mt-1 text-base text-amber-800">{error()}</p>
            <button type="button" onClick={samplePage} class="btn-secondary mt-3">
              <Icon name="book" size={20} /> {t().readScreen.samplePage}
            </button>
          </div>
        )}
        {error() && !denied() && (
          <div class="mt-4"><InlineStatus kind="error">{error()}</InlineStatus></div>
        )}
      </section>

      <Show when={blocks().length > 0}>
        <section class="card animate-fade-up p-5 sm:p-6">
          <CardHeading icon="read" title={t().readScreen.blocksTitle} hint={t().readScreen.overlayNote} />
          <div class="mt-4 flex flex-col gap-3">
            <For each={blocks()}>
              {(block, i) => (
                <article class="rounded-xl border border-slate-200 p-4 transition-shadow hover:shadow-md">
                  <div class="flex items-start gap-3">
                    <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-800 ring-1 ring-inset ring-teal-800/15" aria-hidden="true">
                      {i() + 1}
                    </span>
                    <div class="min-w-0">
                      <p class="eyebrow">{t().readScreen.originalText}</p>
                      <p class="mt-1 text-lg leading-snug">{block.text}</p>
                      <p class="eyebrow mt-3">{t().readScreen.translatedText}</p>
                      <p class="mt-1 text-lg font-semibold leading-snug text-teal-900">{block.translation ?? t().speakScreen.noOffline}</p>
                    </div>
                  </div>
                </article>
              )}
            </For>
          </div>
        </section>
      </Show>
    </div>
  );
}
