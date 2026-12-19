import { describe, expect, it } from "vitest";
import { appUrlWithRoom, parseAppRoomUrl } from "../src/lib/whisperr";
import { flattenKeys } from "../src/i18n";
import { landingEn, landingEs } from "../src/i18n/locales/landing";

const ROOM = "https://whisperr.co/app/room?id=abc123";

describe("app room URLs", () => {
  it("generates /app links with the room param", () => {
    const url = appUrlWithRoom("https://welcomeclass.vercel.app", ROOM);
    expect(url).toBe(`https://welcomeclass.vercel.app/app?room=${encodeURIComponent(ROOM)}`);
  });

  it("accepts new /app?room= links", () => {
    expect(parseAppRoomUrl(`https://welcomeclass.vercel.app/app?room=${encodeURIComponent(ROOM)}`)).toBe(ROOM);
    expect(parseAppRoomUrl(`http://localhost:5173/app?room=${encodeURIComponent(ROOM)}`)).toBe(ROOM);
  });

  it("still accepts the old /?room= links", () => {
    expect(parseAppRoomUrl(`https://welcomeclass.vercel.app/?room=${encodeURIComponent(ROOM)}`)).toBe(ROOM);
  });

  it("accepts a Whisperr room URL directly", () => {
    expect(parseAppRoomUrl(ROOM)).toBe(ROOM);
  });

  it("rejects unrelated links", () => {
    expect(parseAppRoomUrl("https://example.com/app?room=abc")).toBeNull();
    expect(parseAppRoomUrl("https://welcomeclass.vercel.app/app")).toBeNull();
    expect(parseAppRoomUrl("https://welcomeclass.vercel.app/app?room=https://example.com/room?id=1")).toBeNull();
    expect(parseAppRoomUrl("")).toBeNull();
    expect(parseAppRoomUrl("not a url")).toBeNull();
  });
});

describe("landing i18n key parity", () => {
  it("en and es landing locales have the same keys", () => {
    expect(flattenKeys(landingEs).sort()).toEqual(flattenKeys(landingEn).sort());
    expect(flattenKeys(landingEn).length).toBeGreaterThan(30);
  });

  it("every landing key has a non-empty string in both locales", () => {
    const get = (obj: unknown, path: string): unknown =>
      path.split(".").reduce<unknown>((acc, key) => (acc as Record<string, unknown>)?.[key], obj);
    for (const key of flattenKeys(landingEn)) {
      expect(typeof get(landingEn, key)).toBe("string");
      expect((get(landingEn, key) as string).length).toBeGreaterThan(0);
      expect(typeof get(landingEs, key)).toBe("string");
      expect((get(landingEs, key) as string).length).toBeGreaterThan(0);
    }
  });
});
