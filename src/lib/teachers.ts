import { isWhisperrRoomUrl, loadRoomUrl, saveRoomUrl } from "./whisperr";

export interface Teacher {
  id: string;
  name: string;
  roomUrl: string;
  createdAt: string;
}

export const TEACHERS_STORAGE_KEY = "welcomeclass:teachers";
export const ACTIVE_TEACHER_STORAGE_KEY = "welcomeclass:active-teacher-id";

/**
 * Extract a validated Whisperr room URL from scanned QR text.
 * Accepts, in order:
 * - a Whisperr room URL directly,
 * - a WelcomeClass app link carrying the room, e.g.
 *   https://welcomeclass.vercel.app/app?room=<encoded-whisperr-room-url>
 *   (any host is fine as long as the `room` param is a valid room URL,
 *   which covers the deployed domain and localhost),
 * - the same app link without a scheme.
 * Returns null for anything else, so an unrelated QR is never saved.
 */
export function parseScannedQr(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;
  if (isWhisperrRoomUrl(text)) return text;
  const candidates = [text, text.startsWith("http") ? null : `https://${text}`].filter(
    (c): c is string => c !== null,
  );
  for (const candidate of candidates) {
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      continue;
    }
    const room = url.searchParams.get("room");
    if (room && isWhisperrRoomUrl(room)) return room;
  }
  return null;
}

export function createTeacherId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `t-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

export function suggestTeacherName(teachers: Teacher[]): string {
  let n = teachers.length + 1;
  const used = new Set(teachers.map((t) => t.name.toLowerCase()));
  while (used.has(`teacher ${n}`.toLowerCase())) n += 1;
  return `Teacher ${n}`;
}

function isValidTeacher(value: unknown): value is Teacher {
  if (!value || typeof value !== "object") return false;
  const t = value as Partial<Teacher>;
  return typeof t.name === "string" && t.name.trim() !== "" && typeof t.roomUrl === "string" && isWhisperrRoomUrl(t.roomUrl);
}

/** Parse stored JSON into a clean list: drops invalid entries and dedupes by room URL. */
export function parseTeachers(raw: string | null): Teacher[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const out: Teacher[] = [];
  for (const item of parsed) {
    if (!isValidTeacher(item)) continue;
    const roomUrl = item.roomUrl.trim();
    if (seen.has(roomUrl)) continue;
    seen.add(roomUrl);
    out.push({
      id: typeof item.id === "string" && item.id ? item.id : createTeacherId(),
      name: item.name.trim(),
      roomUrl,
      createdAt: typeof item.createdAt === "string" && item.createdAt ? item.createdAt : new Date().toISOString(),
    });
  }
  return out;
}

export function serializeTeachers(teachers: Teacher[]): string {
  return JSON.stringify(teachers);
}

function storage(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

/**
 * Load saved teachers. If none are saved but a single room URL already
 * exists from the earlier single-room flow, seed one teacher from it so
 * nothing the student already had is lost.
 */
export function loadTeachers(): Teacher[] {
  const store = storage();
  if (!store) return [];
  const saved = parseTeachers(store.getItem(TEACHERS_STORAGE_KEY));
  if (saved.length > 0) return saved;
  const legacyRoom = loadRoomUrl();
  if (!legacyRoom) return [];
  const seeded: Teacher[] = [{ id: createTeacherId(), name: "Teacher 1", roomUrl: legacyRoom, createdAt: new Date().toISOString() }];
  saveTeachers(seeded);
  return seeded;
}

export function saveTeachers(teachers: Teacher[]): void {
  try {
    storage()?.setItem(TEACHERS_STORAGE_KEY, serializeTeachers(teachers));
  } catch {
    /* storage unavailable */
  }
}

/** Add a teacher; returns the existing entry instead of duplicating a room URL. */
export function addTeacher(teachers: Teacher[], name: string, roomUrl: string): { teachers: Teacher[]; teacher: Teacher } | null {
  const url = roomUrl.trim();
  if (!isWhisperrRoomUrl(url)) return null;
  const existing = teachers.find((t) => t.roomUrl === url);
  if (existing) return { teachers, teacher: existing };
  const teacher: Teacher = {
    id: createTeacherId(),
    name: name.trim() || suggestTeacherName(teachers),
    roomUrl: url,
    createdAt: new Date().toISOString(),
  };
  return { teachers: [...teachers, teacher], teacher };
}

export function renameTeacher(teachers: Teacher[], id: string, name: string): Teacher[] {
  const next = name.trim();
  if (!next) return teachers;
  return teachers.map((t) => (t.id === id ? { ...t, name: next } : t));
}

export function removeTeacher(teachers: Teacher[], id: string): Teacher[] {
  return teachers.filter((t) => t.id !== id);
}

export function findTeacherByRoom(teachers: Teacher[], roomUrl: string): Teacher | undefined {
  return teachers.find((t) => t.roomUrl === roomUrl.trim());
}

export function loadActiveTeacherId(): string {
  try {
    return storage()?.getItem(ACTIVE_TEACHER_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveActiveTeacherId(id: string): void {
  try {
    storage()?.setItem(ACTIVE_TEACHER_STORAGE_KEY, id);
  } catch {
    /* storage unavailable */
  }
}

/** Make a teacher the active class: persists the room URL (backwards compatible) and the teacher id. */
export function setActiveTeacher(teacher: Teacher): void {
  saveRoomUrl(teacher.roomUrl);
  saveActiveTeacherId(teacher.id);
}

export function clearActiveTeacher(): void {
  try {
    storage()?.removeItem(ACTIVE_TEACHER_STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** The active teacher: the one whose room matches the active room URL, else (no room) the stored active id. */
export function activeTeacher(teachers: Teacher[], roomUrl: string): Teacher | undefined {
  if (roomUrl) return findTeacherByRoom(teachers, roomUrl);
  const id = loadActiveTeacherId();
  return id ? teachers.find((t) => t.id === id) : undefined;
}
