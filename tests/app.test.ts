import { describe, expect, it } from "vitest";
import { en } from "../src/i18n/locales/en";
import { es } from "../src/i18n/locales/es";
import { flattenKeys } from "../src/i18n";
import { isWhisperrRoomUrl } from "../src/lib/whisperr";
import { findPhraseTranslation, PHRASES } from "../src/lib/phrasebook";
import { DEMO_CAPTIONS, DEMO_PHRASE_IDS, demoCaption } from "../src/lib/demo";
import {
  activeTeacher,
  addTeacher,
  loadTeachers,
  parseScannedQr,
  parseTeachers,
  removeTeacher,
  renameTeacher,
  saveTeachers,
  setActiveTeacher,
  suggestTeacherName,
  TEACHERS_STORAGE_KEY,
} from "../src/lib/teachers";
import { ROOM_STORAGE_KEY } from "../src/lib/whisperr";

const ROOM = "https://whisperr.co/app/room?id=abc123";
const ROOM2 = "https://app.whisperr.co/app/room?id=xyz789";

describe("QR scanning", () => {
  it("accepts a Whisperr room URL directly", () => {
    expect(parseScannedQr(ROOM)).toBe(ROOM);
  });

  it("accepts a WelcomeClass app link carrying a room", () => {
    const app = `https://welcomeclass.vercel.app/?room=${encodeURIComponent(ROOM)}`;
    expect(parseScannedQr(app)).toBe(ROOM);
    expect(parseScannedQr(`http://localhost:5173/?room=${encodeURIComponent(ROOM2)}`)).toBe(ROOM2);
  });

  it("accepts an app link without a scheme", () => {
    expect(parseScannedQr(`welcomeclass.vercel.app/?room=${encodeURIComponent(ROOM)}`)).toBe(ROOM);
  });

  it("rejects unrelated QR content", () => {
    expect(parseScannedQr("https://example.com/hello")).toBeNull();
    expect(parseScannedQr("https://welcomeclass.vercel.app/")).toBeNull();
    expect(parseScannedQr("https://welcomeclass.vercel.app/?room=https://example.com/room?id=1")).toBeNull();
    expect(parseScannedQr("")).toBeNull();
    expect(parseScannedQr("not a url at all")).toBeNull();
  });
});

describe("teachers (localStorage only)", () => {
  const mockStorage = () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
      get length() {
        return store.size;
      },
      key: (i: number) => [...store.keys()][i] ?? null,
    };
    Object.assign(globalThis, { localStorage: storage });
    return store;
  };

  it("parses, dedupes and drops invalid stored teachers", () => {
    const parsed = parseTeachers(
      JSON.stringify([
        { id: "1", name: "Ana", roomUrl: ROOM, createdAt: "2026-01-01T00:00:00.000Z" },
        { id: "2", name: "Ana again", roomUrl: ROOM, createdAt: "2026-01-01T00:00:00.000Z" },
        { id: "3", name: "Bad", roomUrl: "https://example.com", createdAt: "" },
        { name: "No room" },
      ]),
    );
    expect(parsed).toHaveLength(1);
    expect(parsed[0].name).toBe("Ana");
    expect(parseTeachers("not json")).toEqual([]);
    expect(parseTeachers(null)).toEqual([]);
  });

  it("adds, dedupes by room, renames and removes", () => {
    const first = addTeacher([], "Ana", ROOM);
    expect(first).not.toBeNull();
    const list = first!.teachers;
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe("Ana");
    const dup = addTeacher(list, "Someone else", ROOM);
    expect(dup!.teachers).toHaveLength(1);
    expect(dup!.teacher.name).toBe("Ana");
    expect(addTeacher(list, "Bad", "https://example.com")).toBeNull();
    const renamed = renameTeacher(list, list[0].id, "  Ana García  ");
    expect(renamed[0].name).toBe("Ana García");
    expect(renameTeacher(list, list[0].id, "   ")).toEqual(list);
    expect(removeTeacher(renamed, list[0].id)).toEqual([]);
  });

  it("suggests unused default names", () => {
    expect(suggestTeacherName([])).toBe("Teacher 1");
    const added = addTeacher([], "", ROOM)!;
    expect(added.teacher.name).toBe("Teacher 1");
    expect(suggestTeacherName(added.teachers)).toBe("Teacher 2");
  });

  it("persists to localStorage and resolves the active teacher by room", () => {
    mockStorage();
    const added = addTeacher([], "Ana", ROOM)!;
    saveTeachers(added.teachers);
    const loaded = loadTeachers();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe("Ana");
    setActiveTeacher(loaded[0]);
    expect(activeTeacher(loadTeachers(), ROOM)?.name).toBe("Ana");
    expect(activeTeacher(loadTeachers(), ROOM2)).toBeUndefined();
  });

  it("seeds one teacher from a legacy single room URL", () => {
    const store = mockStorage();
    store.set(ROOM_STORAGE_KEY, ROOM);
    const loaded = loadTeachers();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe("Teacher 1");
    expect(loaded[0].roomUrl).toBe(ROOM);
    expect(JSON.parse(store.get(TEACHERS_STORAGE_KEY)!)).toHaveLength(1);
  });
});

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
