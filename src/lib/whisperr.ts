export const WHISPER_ROOM_HOSTS = ["whisperr.co", "app.whisperr.co", "www.whisperr.co"] as const;

export function isWhisperrRoomUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (!WHISPER_ROOM_HOSTS.includes(url.hostname as (typeof WHISPER_ROOM_HOSTS)[number])) return false;
  const path = url.pathname.toLowerCase();
  const hasRoomPath = path.includes("/room") || path.includes("/app/room") || path.includes("/broadcast");
  const hasRoomId = url.searchParams.has("id") || url.searchParams.has("room") || url.searchParams.has("roomid");
  return hasRoomPath || hasRoomId;
}

export function normalizeRoomUrl(value: string): string {
  return value.trim();
}

export const ROOM_STORAGE_KEY = "welcomeclass:room-url";

export function loadRoomUrl(): string {
  try {
    return localStorage.getItem(ROOM_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveRoomUrl(url: string): boolean {
  if (!isWhisperrRoomUrl(url)) return false;
  try {
    localStorage.setItem(ROOM_STORAGE_KEY, normalizeRoomUrl(url));
    return true;
  } catch {
    return false;
  }
}

export function clearRoomUrl(): void {
  try {
    localStorage.removeItem(ROOM_STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function appUrlWithRoom(origin: string, roomUrl: string): string {
  const url = new URL("/app", origin);
  url.searchParams.set("room", roomUrl);
  return url.toString();
}

/**
 * Extract a validated Whisperr room URL from a scanned or pasted link.
 * Accepts, in order:
 * - a WelcomeClass app link carrying the room, e.g.
 *   https://welcomeclass.vercel.app/app?room=<encoded-whisperr-room-url>
 * - the same app link on the old root path, /?room=... (backwards compatible),
 * - a Whisperr room URL directly.
 * Returns null for anything else, so an unrelated link is never saved.
 */
export function parseAppRoomUrl(text: string): string | null {
  const value = text.trim();
  if (!value) return null;
  if (isWhisperrRoomUrl(value)) return value;
  const candidates = [value, value.startsWith("http") ? null : `https://${value}`].filter(
    (c): c is string => c !== null,
  );
  for (const candidate of candidates) {
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      continue;
    }
    if (url.pathname !== "/app" && url.pathname !== "/") continue;
    const room = url.searchParams.get("room");
    if (room && isWhisperrRoomUrl(room)) return room;
  }
  return null;
}
