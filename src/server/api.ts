import { Hono } from "hono";
import { findPhraseTranslation } from "../lib/phrasebook.js";

export const APP_NAME = "WelcomeClass";
export const APP_VERSION = "0.1.0";

type TranslateBody = {
  text?: unknown;
  sourceLanguage?: unknown;
  targetLanguage?: unknown;
};

export function createApp() {
  const app = new Hono();

  app.get("/api/health", (c) =>
    c.json({
      ok: true,
      app: APP_NAME,
      version: APP_VERSION,
      timestamp: new Date().toISOString(),
    }),
  );

  app.get("/api/config", (c) =>
    c.json({
      app: APP_NAME,
      version: APP_VERSION,
      translationProviderConfigured: Boolean(
        process.env.TRANSLATION_PROVIDER_URL && process.env.TRANSLATION_PROVIDER_KEY,
      ),
      translationProviderName: process.env.TRANSLATION_PROVIDER_NAME ?? null,
      features: {
        phrasebook: true,
        demoCaptions: true,
        ocr: true,
      },
    }),
  );

  app.post("/api/translate", async (c) => {
    let body: TranslateBody;
    try {
      body = (await c.req.json()) as TranslateBody;
    } catch {
      return c.json({ error: "Invalid JSON body." }, 400);
    }
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const sourceLanguage = typeof body.sourceLanguage === "string" ? body.sourceLanguage : "";
    const targetLanguage = typeof body.targetLanguage === "string" ? body.targetLanguage : "";
    if (!text || text.length > 2000) {
      return c.json({ error: "Field 'text' must be a non-empty string of at most 2000 characters." }, 400);
    }
    if (!sourceLanguage || !targetLanguage) {
      return c.json({ error: "Fields 'sourceLanguage' and 'targetLanguage' are required." }, 400);
    }
    if (sourceLanguage === targetLanguage) {
      return c.json({ translation: text, provider: "none", confidence: 1, fallbackReason: null });
    }

    const offline = findPhraseTranslation(text, sourceLanguage, targetLanguage);
    if (offline) {
      return c.json({ translation: offline, provider: "phrasebook", confidence: 0.95, fallbackReason: null });
    }

    const providerUrl = process.env.TRANSLATION_PROVIDER_URL;
    const providerKey = process.env.TRANSLATION_PROVIDER_KEY;
    if (providerUrl && providerKey) {
      try {
        const response = await fetch(providerUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${providerKey}` },
          body: JSON.stringify({ text, sourceLanguage, targetLanguage }),
        });
        if (!response.ok) throw new Error(`Provider returned ${response.status}.`);
        const data = (await response.json()) as { translation?: unknown };
        if (typeof data.translation !== "string" || !data.translation.trim()) {
          throw new Error("Provider returned no translation.");
        }
        return c.json({
          translation: data.translation,
          provider: process.env.TRANSLATION_PROVIDER_NAME ?? "provider",
          confidence: 0.8,
          fallbackReason: null,
        });
      } catch (error) {
        return c.json({
          translation: null,
          provider: "none",
          confidence: 0,
          fallbackReason: `Translation provider failed: ${error instanceof Error ? error.message : "unknown error"}`,
        }, 502);
      }
    }

    return c.json({
      translation: null,
      provider: "none",
      confidence: 0,
      fallbackReason: "No offline translation for this phrase yet",
    });
  });

  app.notFound((c) => c.json({ error: "Not found." }, 404));
  app.onError((error, c) => {
    console.error(error);
    return c.json({ error: "Internal error." }, 500);
  });

  return app;
}
