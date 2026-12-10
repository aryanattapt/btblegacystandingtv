import Link from "next/link";
import { notFound } from "next/navigation";
import { TvScreen } from "../../_components/TvScreen";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface MenuPageProps {
  readonly params: Promise<{ slug: string }>;
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function MenuPage({ params, searchParams }: MenuPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(query.lang);
  const dictionary = getDictionary(locale);
  const menu = await getCatalogRepository().getMenu(slug);

  if (!menu) {
    notFound();
  }

  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      eyebrow="BTB Legacy"
      schoolName={schoolName}
      currentPath={`/kiosk/menu/${menu.slug}`}
      backHref={`/kiosk?lang=${locale}`}
      title={
        <>
          <p className="font-sans text-sm font-bold uppercase tracking-[0.22em] text-gold-ink">
            {String(menu.order).padStart(2, "0")} · {menu.title[locale]}
          </p>
          <h1 className="mt-2 font-display text-5xl leading-tight text-navy">{menu.tagline[locale]}</h1>
        </>
      }
    >
      {menu.collections.length === 0 ? (
        <div className="mt-6 rounded-[30px] border border-dashed border-line bg-card p-10 text-center">
          <p className="font-display text-3xl text-navy">{dictionary.menuEmpty}</p>
          <p className="mt-3 font-sans text-lg text-ink-muted">{dictionary.menuEmptyHint}</p>
          <Link
            href={`/kiosk?lang=${locale}`}
            data-kiosk-control="true"
            className="mt-6 inline-flex min-h-24 items-center justify-center rounded-[22px] bg-navy px-8 font-sans text-lg font-bold text-[color:#F7F3EA]"
          >
            {dictionary.menuBack}
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {menu.collections.map((collection) => (
            <li key={collection.slug}>
              <Link
                href={`/kiosk/menu/${menu.slug}/${collection.slug}?lang=${locale}`}
                data-kiosk-control="true"
                className="flex min-h-24 items-center justify-between gap-6 rounded-[22px] border border-line bg-card px-7 py-5 transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
              >
                <span className="font-display text-2xl text-navy">{collection.title[locale]}</span>
                <span
                  aria-hidden="true"
                  className="font-sans text-sm font-bold uppercase tracking-[0.12em] text-gold-ink"
                >
                  {collection.p1 ? dictionary.p1Badge : "→"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </TvScreen>
  );
}
