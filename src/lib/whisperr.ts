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
  const url = new URL(origin);
  url.searchParams.set("room", roomUrl);
  return url.toString();
}
