import { describe, expect, it } from "vitest";
import { en } from "../src/i18n/locales/en";
import { es } from "../src/i18n/locales/es";
import { flattenKeys } from "../src/i18n";
import { isWhisperrRoomUrl } from "../src/lib/whisperr";
import { findPhraseTranslation, PHRASES } from "../src/lib/phrasebook";
import { DEMO_CAPTIONS, DEMO_PHRASE_IDS, demoCaption } from "../src/lib/demo";

describe("i18n key parity", () => {
  it("en and es have the same keys", () => {
    const enKeys = flattenKeys(en).sort();
    const esKeys = flattenKeys(es).sort();
    expect(esKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(50);
  });

  it("every key has a non-empty string in both locales", () => {
    const get = (obj: unknown, path: string): unknown =>
      path.split(".").reduce<unknown>((acc, key) => (acc as Record<string, unknown>)?.[key], obj);
    for (const key of flattenKeys(en)) {
      expect(typeof get(en, key)).toBe("string");
      expect((get(en, key) as string).length).toBeGreaterThan(0);
      expect(typeof get(es, key)).toBe("string");
      expect((get(es, key) as string).length).toBeGreaterThan(0);
    }
  });
});

describe("Whisperr URL validation", () => {
  it("accepts real Whisperr room URLs", () => {
    expect(isWhisperrRoomUrl("https://whisperr.co/app/room?id=abc123")).toBe(true);
    expect(isWhisperrRoomUrl("https://app.whisperr.co/app/room?id=abc123")).toBe(true);
    expect(isWhisperrRoomUrl("https://whisperr.co/app/room/abc123")).toBe(true);
  });

  it("rejects other URLs", () => {
    expect(isWhisperrRoomUrl("https://example.com/room?id=1")).toBe(false);
    expect(isWhisperrRoomUrl("https://whisperr.co/")).toBe(false);
    expect(isWhisperrRoomUrl("http://whisperr.co/app/room?id=1")).toBe(false);
    expect(isWhisperrRoomUrl("not a url")).toBe(false);
    expect(isWhisperrRoomUrl("")).toBe(false);
    expect(isWhisperrRoomUrl("https://evilwhisperr.co/app/room?id=1")).toBe(false);
  });
});

describe("demo content", () => {
  it("has a realistic caption stream in Spanish with Russian translation", () => {
    expect(DEMO_CAPTIONS.length).toBeGreaterThanOrEqual(4);
    for (const caption of DEMO_CAPTIONS) {
      expect(caption.es.trim()).not.toBe("");
      expect(caption.ru.trim()).not.toBe("");
    }
    expect(demoCaption(0)).toEqual(DEMO_CAPTIONS[0]);
    expect(demoCaption(DEMO_CAPTIONS.length)).toEqual(DEMO_CAPTIONS[0]);
  });

  it("demo phrases all exist in the phrasebook", () => {
    for (const id of DEMO_PHRASE_IDS) {
      expect(PHRASES.some((p) => p.id === id)).toBe(true);
    }
  });
});

describe("phrasebook translation", () => {
  it("translates known phrases Russian to Spanish and back", () => {
    expect(findPhraseTranslation("Я не понимаю", "ru", "es")).toBe("No entiendo");
    expect(findPhraseTranslation("No entiendo", "es", "ru")).toBe("Я не понимаю");
    expect(findPhraseTranslation("Спасибо", "ru", "es")).toBe("Gracias");
    expect(findPhraseTranslation("Abrid el libro", "es", "ru")).toBe("Откройте учебник");
  });

  it("is case and punctuation tolerant", () => {
    expect(findPhraseTranslation("спасибо!", "ru", "es")).toBe("Gracias");
  });

  it("returns null for unknown phrases", () => {
    expect(findPhraseTranslation("The mitochondria is the powerhouse", "en", "ru")).toBeNull();
  });

  it("has phrases for students and teachers", () => {
    expect(PHRASES.filter((p) => p.category === "student").length).toBeGreaterThanOrEqual(10);
    expect(PHRASES.filter((p) => p.category === "teacher").length).toBeGreaterThanOrEqual(8);
    for (const phrase of PHRASES) {
      expect(phrase.ru.trim()).not.toBe("");
      expect(phrase.es.trim()).not.toBe("");
      expect(phrase.en.trim()).not.toBe("");
    }
  });
});
