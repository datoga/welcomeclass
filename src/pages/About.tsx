import { useI18n } from "../i18n";

export function AboutPage() {
  const { t } = useI18n();
  return (
    <div class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">{t().about.title}</h1>
      </header>
      <section class="space-y-4 rounded-xl bg-white p-5 text-lg leading-relaxed shadow-sm">
        <p>{t().about.text1}</p>
        <p>{t().about.text2}</p>
        <p>{t().about.text3}</p>
      </section>
      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-bold">{t().about.limitsTitle}</h2>
        <ul class="mt-2 list-disc space-y-2 pl-6 text-base leading-relaxed">
          <li>{t().about.limit1}</li>
          <li>{t().about.limit2}</li>
          <li>{t().about.limit3}</li>
        </ul>
      </section>
    </div>
  );
}
