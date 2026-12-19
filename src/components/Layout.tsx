import { useLocation } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { useI18n, type Language } from "../i18n";
import { Icon } from "./Icon";

function Wordmark() {
  const { t } = useI18n();
  return (
    <a href="/" class="flex items-center gap-3">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-lg font-black text-white ring-1 ring-inset ring-white/25" aria-hidden="true">
        W
      </span>
      <span class="min-w-0">
        <span class="block truncate text-lg font-bold leading-tight tracking-tight">{t().app.name}</span>
        <span class="block truncate text-xs font-medium text-teal-200/90">{t().app.tagline}</span>
      </span>
    </a>
  );
}

export function LanguageSwitcher(props: { variant?: "dark" | "light" }) {
  const { language, setLanguage } = useI18n();
  const dark = props.variant !== "light";
  return (
    <div
      class={`flex items-center gap-1.5 rounded-full p-1 ring-1 ring-inset ${
        dark ? "bg-teal-950/60 ring-white/15" : "bg-slate-100 ring-slate-200"
      }`}
      role="group"
      aria-label="Language"
    >
      <Icon name="globe" size={18} />
      {(["en", "es"] as Language[]).map((lang) => (
        <button
          type="button"
          onClick={() => setLanguage(lang)}
          aria-pressed={language() === lang ? "true" : "false"}
          class={`min-h-9 min-w-10 rounded-full px-3 text-sm font-bold transition-colors ${
            language() === lang
              ? dark
                ? "bg-white text-teal-950 shadow-sm"
                : "bg-teal-800 text-white shadow-sm"
              : dark
                ? "text-teal-100 hover:bg-white/10"
                : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Layout(props: { children: JSX.Element }) {
  const { t } = useI18n();
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  const linkClass = (path: string) =>
    `group relative flex min-h-12 items-center gap-3 rounded-xl px-4 text-base font-semibold transition-colors ${
      isActive(path) ? "bg-white text-teal-950 shadow-sm" : "text-teal-50 hover:bg-white/10 hover:text-white"
    }`;
  const secondaryClass = (path: string) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-colors ${
      isActive(path) ? "bg-white/15 text-white" : "text-teal-100/90 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div class="min-h-screen lg:flex">
      <aside class="hidden w-72 shrink-0 flex-col bg-teal-900 p-5 text-white lg:flex lg:sticky lg:top-0 lg:h-screen">
        <div class="px-1 pb-7 pt-1">
          <Wordmark />
        </div>
        <nav aria-label="Student screens" class="flex flex-col gap-1.5">
          <p class="px-4 pb-2 text-xs font-bold uppercase tracking-widest text-teal-300/80">{t().app.tagline}</p>
          <a href="/app" class={linkClass("/app")} aria-current={isActive("/app") ? "page" : undefined}>
            <span class={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-teal-400 ${isActive("/app") ? "" : "opacity-0"}`} aria-hidden="true" />
            <Icon name="class" /> {t().nav.class}
          </a>
          <a href="/app/speak" class={linkClass("/app/speak")} aria-current={isActive("/app/speak") ? "page" : undefined}>
            <span class={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-teal-400 ${isActive("/app/speak") ? "" : "opacity-0"}`} aria-hidden="true" />
            <Icon name="speak" /> {t().nav.speak}
          </a>
          <a href="/app/read" class={linkClass("/app/read")} aria-current={isActive("/app/read") ? "page" : undefined}>
            <span class={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-teal-400 ${isActive("/app/read") ? "" : "opacity-0"}`} aria-hidden="true" />
            <Icon name="read" /> {t().nav.read}
          </a>
        </nav>
        <div class="mt-auto flex flex-col gap-1 pt-6">
          <p class="px-4 pb-2 text-xs font-bold uppercase tracking-widest text-teal-300/70">WelcomeClass</p>
          <a href="/app/teacher" class={secondaryClass("/app/teacher")} aria-current={isActive("/app/teacher") ? "page" : undefined}>
            <Icon name="teacher" size={20} /> {t().nav.teacher}
          </a>
          <a href="/app/about" class={secondaryClass("/app/about")} aria-current={isActive("/app/about") ? "page" : undefined}>
            <Icon name="about" size={20} /> {t().nav.about}
          </a>
          <div class="mt-4 px-1">
            <LanguageSwitcher />
          </div>
        </div>
      </aside>

      <div class="flex min-h-screen flex-1 flex-col">
        <header class="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-teal-900/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur lg:hidden">
          <a href="/" class="flex items-center gap-2.5">
            <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-800 text-base font-black text-white" aria-hidden="true">W</span>
            <span class="text-lg font-bold tracking-tight text-teal-950">{t().app.name}</span>
          </a>
          <LanguageSwitcher />
        </header>
        <main class="mx-auto w-full max-w-3xl flex-1 px-4 pb-10 pt-6 sm:px-6 lg:pt-10">{props.children}</main>
        <footer class="mx-auto w-full max-w-3xl px-4 pb-2 pt-2 text-center text-sm text-slate-500 lg:hidden">
          <a href="/app/teacher" class="font-semibold text-teal-800 underline underline-offset-2">{t().nav.teacher}</a>
          <span class="mx-2 text-slate-300">·</span>
          <a href="/app/about" class="font-semibold text-teal-800 underline underline-offset-2">{t().nav.about}</a>
        </footer>
        <footer class="mx-auto hidden w-full max-w-3xl px-4 pb-6 pt-2 text-sm text-slate-500 lg:block">
          {t().app.name} · {t().app.tagline}
        </footer>
        <nav aria-label="Student screens" class="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/97 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(18_49_47/0.06)] lg:hidden">
          <div class="mx-auto grid max-w-md grid-cols-3 px-2 py-1.5">
            {([
              ["/app", "class", t().nav.class],
              ["/app/speak", "speak", t().nav.speak],
              ["/app/read", "read", t().nav.read],
            ] as const).map(([path, icon, label]) => (
              <a
                href={path}
                class={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold transition-colors ${
                  isActive(path) ? "text-teal-800" : "text-slate-500 hover:text-teal-800"
                }`}
                aria-current={isActive(path) ? "page" : undefined}
              >
                <Icon name={icon} size={22} />
                {label}
                <span class={`h-1 w-6 rounded-full ${isActive(path) ? "bg-teal-700" : "bg-transparent"}`} aria-hidden="true" />
              </a>
            ))}
          </div>
        </nav>
        {/* Spacer so content is never hidden behind the mobile nav */}
        <div class="h-20 lg:hidden" aria-hidden="true" />
      </div>
    </div>
  );
}
