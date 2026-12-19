import { describe, expect, it } from "vitest";
import { flattenKeys } from "../src/i18n";
import { teachEn, teachEs } from "../src/i18n/locales/teach";
import { landingEn, landingEs } from "../src/i18n/locales/landing";

describe("teacher portal i18n key parity", () => {
  it("en and es teacher locales have the same keys", () => {
    expect(flattenKeys(teachEs).sort()).toEqual(flattenKeys(teachEn).sort());
    expect(flattenKeys(teachEn).length).toBeGreaterThan(25);
  });

  it("every teacher key has a non-empty string in both locales", () => {
    const get = (obj: unknown, path: string): unknown =>
      path.split(".").reduce<unknown>((acc, key) => (acc as Record<string, unknown>)?.[key], obj);
    for (const key of flattenKeys(teachEn)) {
      expect(typeof get(teachEn, key)).toBe("string");
      expect((get(teachEn, key) as string).length).toBeGreaterThan(0);
      expect(typeof get(teachEs, key)).toBe("string");
      expect((get(teachEs, key) as string).length).toBeGreaterThan(0);
    }
  });
});

describe("teacher area links on the landing page", () => {
  it("both locales offer the teacher area from the hero, teacher section, and footer", () => {
    expect(landingEn.hero.teacherArea).toBe("Teacher area");
    expect(landingEs.hero.teacherArea).toBe("Área docente");
    expect(landingEn.teacher.openTeach).toBe("Open teacher area");
    expect(landingEs.teacher.openTeach).toBe("Abrir el área docente");
    expect(landingEn.footer.teacherArea).toBe("Teacher area");
    expect(landingEs.footer.teacherArea).toBe("Área docente");
    expect(flattenKeys(landingEs).sort()).toEqual(flattenKeys(landingEn).sort());
  });
});
