export type IconName =
  | "class"
  | "speak"
  | "read"
  | "teacher"
  | "about"
  | "mic"
  | "camera"
  | "qr"
  | "external"
  | "play"
  | "pause"
  | "stop"
  | "volume"
  | "copy"
  | "check"
  | "timer"
  | "book"
  | "globe"
  | "search"
  | "download"
  | "chevron"
  | "phone"
  | "laptop"
  | "refresh"
  | "alert"
  | "arrow"
  | "shield"
  | "scan"
  | "edit"
  | "trash"
  | "plus"
  | "image"
  | "x";

const PATHS: Record<IconName, string> = {
  class: "M4 5h16v14H4z M4 9h16 M8 5v14",
  speak: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3",
  read: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19a2 2 0 0 1 2-2h13",
  teacher: "M12 3l9 5-9 5-9-5z M5 13v4c0 1.5 3 3 7 3s7-1.5 7-3v-4 M22 8v6",
  about: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 8h.01",
  mic: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3",
  camera: "M4 8h3l2-3h6l2 3h3v11H4z M12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  qr: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h3v3h-3z M20 14v6h-6",
  external: "M14 4h6v6 M20 4l-9 9 M18 13v6H5V6h6",
  play: "M7 4l13 8-13 8z",
  pause: "M8 5v14 M16 5v14",
  stop: "M6 6h12v12H6z",
  volume: "M4 9v6h4l5 4V5L8 9z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11",
  copy: "M9 9h11v11H9z M5 15V4h11",
  check: "M4 12l5 5L20 6",
  timer: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19a2 2 0 0 1 2-2h13",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3a15 15 0 0 1 0 18 M12 3a15 15 0 0 0 0 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-4.5-4.5",
  download: "M12 3v12 M6 11l6 6 6-6 M4 21h16",
  chevron: "M6 9l6 6 6-6",
  phone: "M7 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 5 5a2 2 0 0 1 2-2z",
  laptop: "M4 6h16v10H4z M2 19h20",
  refresh: "M20 12a8 8 0 1 1-2.3-5.6 M20 3v5h-5",
  alert: "M12 3l10 18H2z M12 10v5 M12 18.5h.01",
  arrow: "M4 12h16 M14 6l6 6-6 6",
  shield: "M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z M9 12l2 2 4-4",
  scan: "M4 8V4h4 M16 4h4v4 M20 16v4h-4 M8 20H4v-4 M4 12h16",
  edit: "M4 20h4L20 8l-4-4L4 16z M13 7l4 4",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6",
  plus: "M12 5v14 M5 12h14",
  image: "M4 5h16v14H4z M4 16l4-4 4 4 3-3 5 5",
  x: "M6 6l12 12 M18 6L6 18",
};

export function Icon(props: { name: IconName; size?: number; label?: string }) {
  const size = props.size ?? 24;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      role={props.label ? "img" : "presentation"}
      aria-label={props.label}
    >
      <path d={PATHS[props.name]} />
    </svg>
  );
}
