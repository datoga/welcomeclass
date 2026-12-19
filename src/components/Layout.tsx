import { useLocation } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { useI18n, type Language } from "../i18n";
import { Icon } from "./Icon";

function LanguageSwitcher() {
  const { language, setLanguage } = useI18n();
  const set = (lang: Language) => (event: Event) => {
    event.preventDefault();
    setLanguage(lang);
  };
  return (
    <div class="flex items-center gap-1 rounded-lg bg-teal-950/60 p-1" role="group" aria-label="Language">
      {(["en", "es"] as Language[]).map((lang) => (
        <button
          type="button"
          onClick={set(lang)}
          aria-pressed={language() === lang ? "true" : "false"}
          class={`min-h-10 min-w-11 rounded-md px-3 text-base font-bold ${
            language() === lang ? "bg-white text-teal-950" : "text-white hover:bg-white/10"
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
    `flex min-h-12 items-center gap-3 rounded-lg px-4 text-lg font-semibold ${
      isActive(path) ? "bg-white text-teal-950" : "text-teal-50 hover:bg-white/10"
    }`;

  return (
    <div class="min-h-screen lg:flex">
      <aside class="hidden w-64 shrink-0 flex-col bg-teal-900 p-4 text-white lg:flex">
        <div class="px-2 pb-6 pt-2">
          <p class="text-xl font-bold leading-tight">{t().app.name}</p>
          <p class="mt-1 text-sm text-teal-100">{t().app.tagline}</p>
        </div>
        <nav aria-label="Student screens" class="flex flex-col gap-2">
          <a href="/" class={linkClass("/")} aria-current={isActive("/") ? "page" : undefined}>
            <Icon name="class" /> {t().nav.class}
          </a>
          <a href="/speak" class={linkClass("/speak")} aria-current={isActive("/speak") ? "page" : undefined}>
            <Icon name="speak" /> {t().nav.speak}
          </a>
          <a href="/read" class={linkClass("/read")} aria-current={isActive("/read") ? "page" : undefined}>
            <Icon name="read" /> {t().nav.read}
          </a>
        </nav>
        <div class="mt-auto flex flex-col gap-2 pt-6">
          <a href="/teacher" class="flex min-h-12 items-center gap-3 rounded-lg px-4 text-base font-semibold text-teal-100 hover:bg-white/10">
            <Icon name="teacher" /> {t().nav.teacher}
          </a>
          <a href="/about" class="flex min-h-12 items-center gap-3 rounded-lg px-4 text-base font-semibold text-teal-100 hover:bg-white/10">
            <Icon name="about" /> {t().nav.about}
          </a>
          <LanguageSwitcher />
        </div>
      </aside>

      <div class="flex min-h-screen flex-1 flex-col">
        <header class="flex items-center justify-between gap-3 bg-teal-900 px-4 py-3 text-white lg:hidden">
          <p class="text-lg font-bold">{t().app.name}</p>
          <LanguageSwitcher />
        </header>
        <main class="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 lg:pb-10">{props.children}</main>
        <footer class="mx-auto w-full max-w-3xl px-4 pb-28 pt-4 lg:hidden">
          <a href="/teacher" class="text-base font-semibold text-teal-800 underline">{t().nav.teacher}</a>
          <span class="mx-2 text-slate-400">·</span>
          <a href="/about" class="text-base font-semibold text-teal-800 underline">{t().nav.about}</a>
        </footer>
        <nav aria-label="Student screens" class="fixed inset-x-0 bottom-0 z-10 flex border-t border-teal-900/10 bg-white lg:hidden">
          <a href="/" class={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold ${isActive("/") ? "text-teal-800" : "text-slate-600"}`} aria-current={isActive("/") ? "page" : undefined}>
            <Icon name="class" size={22} /> {t().nav.class}
          </a>
          <a href="/speak" class={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold ${isActive("/speak") ? "text-teal-800" : "text-slate-600"}`} aria-current={isActive("/speak") ? "page" : undefined}>
            <Icon name="speak" size={22} /> {t().nav.speak}
          </a>
          <a href="/read" class={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold ${isActive("/read") ? "text-teal-800" : "text-slate-600"}`} aria-current={isActive("/read") ? "page" : undefined}>
            <Icon name="read" size={22} /> {t().nav.read}
          </a>
        </nav>
      </div>
    </div>
  );
}
