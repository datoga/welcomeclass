import { useI18n } from "../i18n";
import { Icon } from "../components/Icon";

export function AboutPage() {
  const { t } = useI18n();
  const rows = () => [
    { icon: "shield" as const, text: t().about.noAccounts },
    { icon: "shield" as const, text: t().about.noStored },
    { icon: "shield" as const, text: t().about.noAnalytics },
    { icon: "alert" as const, text: t().about.limit1 },
    { icon: "alert" as const, text: t().about.limit2 },
    { icon: "alert" as const, text: t().about.limit3 },
  ];
  return (
    <div class="space-y-5">
      <h1 class="text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">{t().about.title}</h1>
      <section class="card animate-fade-up p-5 sm:p-6">
        <ul class="space-y-3">
          {rows().map((row) => (
            <li class="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-lg font-semibold leading-snug text-teal-950 ring-1 ring-inset ring-slate-200/60">
              <span class="shrink-0 text-teal-800" aria-hidden="true"><Icon name={row.icon} size={20} /></span>
              {row.text}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
