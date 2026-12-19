import type { JSX } from "@solidjs/web";
import { Icon, type IconName } from "./Icon";

/** Page title block used by every screen: eyebrow, title, subtitle. */
export function PageHeader(props: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <header class="animate-fade-up">
      <p class="eyebrow">{props.eyebrow}</p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">{props.title}</h1>
      {props.subtitle && <p class="mt-2 max-w-2xl text-lg leading-relaxed text-slate-600">{props.subtitle}</p>}
    </header>
  );
}

/** Small status pill: dot + label, in a restrained tone. */
export function StatusChip(props: { tone: "live" | "idle" | "demo" | "warn"; label: string }) {
  const tones = {
    live: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    idle: "bg-slate-100 text-slate-600 ring-slate-500/20",
    demo: "bg-amber-50 text-amber-800 ring-amber-600/25",
    warn: "bg-amber-50 text-amber-800 ring-amber-600/25",
  } as const;
  const dots = {
    live: "bg-emerald-500",
    idle: "bg-slate-400",
    demo: "bg-amber-500",
    warn: "bg-amber-500",
  } as const;
  return (
    <span class={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${tones[props.tone]}`}>
      <span class={`relative flex h-2 w-2`}>
        {props.tone === "live" && <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
        <span class={`relative inline-flex h-2 w-2 rounded-full ${dots[props.tone]}`} />
      </span>
      {props.label}
    </span>
  );
}

/** Numbered step badge for guided flows and setup cards. */
export function StepBadge(props: { n: number; done?: boolean }) {
  return (
    <span
      class={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-bold ${
        props.done ? "bg-teal-800 text-white" : "bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-800/20"
      }`}
      aria-hidden="true"
    >
      {props.done ? <Icon name="check" size={18} /> : props.n}
    </span>
  );
}

/** Inline confirmation pill shown after save/copy (replaces bare text). */
export function InlineStatus(props: { kind: "success" | "error"; children: JSX.Element }) {
  return (
    <p
      role={props.kind === "error" ? "alert" : "status"}
      class={`flex items-center gap-2 rounded-lg px-3 py-2 text-base font-medium ${
        props.kind === "success" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
      }`}
    >
      <Icon name={props.kind === "success" ? "check" : "alert"} size={18} />
      <span>{props.children}</span>
    </p>
  );
}

/** Section heading inside a card, with an optional icon. */
export function CardHeading(props: { icon?: IconName; title: string; hint?: string }) {
  return (
    <div>
      <h2 class="flex items-center gap-2 text-xl font-bold tracking-tight text-teal-950">
        {props.icon && <Icon name={props.icon} size={22} />}
        {props.title}
      </h2>
      {props.hint && <p class="mt-1 text-base leading-relaxed text-slate-600">{props.hint}</p>}
    </div>
  );
}
