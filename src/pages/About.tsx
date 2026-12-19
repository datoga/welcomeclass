import { useI18n } from "../i18n";
import { Icon } from "../components/Icon";
import { CardHeading, PageHeader } from "../components/ui";

export function AboutPage() {
  const { t } = useI18n();
  const limits = () => [t().about.limit1, t().about.limit2, t().about.limit3];
  return (
    <div class="space-y-5">
      <PageHeader eyebrow={t().about.eyebrow} title={t().about.title} />
      <section class="card animate-fade-up space-y-4 p-5 text-lg leading-relaxed sm:p-6">
        <p>{t().about.text1}</p>
        <p>{t().about.text2}</p>
        <div class="flex items-start gap-3 rounded-xl bg-teal-50 px-4 py-3 text-base ring-1 ring-inset ring-teal-800/10">
          <span class="mt-0.5 shrink-0 text-teal-800" aria-hidden="true">
            <Icon name="shield" size={20} />
          </span>
          <p>{t().about.text3}</p>
        </div>
      </section>
      <section class="card animate-fade-up p-5 sm:p-6">
        <CardHeading icon="alert" title={t().about.limitsTitle} />
        <ul class="mt-4 space-y-3">
          {limits().map((limit) => (
            <li class="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3 text-base leading-relaxed ring-1 ring-inset ring-slate-200/60">
              <span class="mt-0.5 shrink-0 text-slate-400" aria-hidden="true">
                <Icon name="check" size={18} />
              </span>
              {limit}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
