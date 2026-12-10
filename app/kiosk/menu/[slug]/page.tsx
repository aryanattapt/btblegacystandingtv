import Link from "next/link";
import { notFound } from "next/navigation";
import { KioskHeader } from "../../_components/KioskHeader";
import { KioskNavBar } from "../../_components/KioskNavBar";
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
    <div className="flex min-h-screen flex-col bg-canvas">
      <KioskHeader locale={locale} eyebrow="BTB Legacy" schoolName={schoolName} />

      <main className="flex-1 px-10 py-8">
        <p className="font-sans text-sm font-bold uppercase tracking-[0.22em] text-gold-ink">
          {String(menu.order).padStart(2, "0")} · {menu.title[locale]}
        </p>
        <h1 className="mt-2 font-display text-5xl leading-tight text-navy">{menu.tagline[locale]}</h1>

        {menu.collections.length === 0 ? (
          <div className="mt-10 rounded-[30px] border border-dashed border-line bg-card p-10 text-center">
            <p className="font-display text-3xl text-navy">{dictionary.menuEmpty}</p>
            <p className="mt-3 font-sans text-lg text-ink-muted">{dictionary.menuEmptyHint}</p>
            <Link
              href={`/kiosk?lang=${locale}`}
              data-kiosk-control="true"
              className="mt-6 inline-flex items-center justify-center rounded-[22px] bg-navy px-8 py-4 font-sans text-lg font-bold text-[color:#F7F3EA]"
            >
              {dictionary.menuBack}
            </Link>
          </div>
        ) : (
          <ul className="mt-8 space-y-4">
            {menu.collections.map((collection) => (
              <li key={collection.slug}>
                <Link
                  href={`/kiosk/menu/${menu.slug}/${collection.slug}?lang=${locale}`}
                  data-kiosk-control="true"
                  className="flex min-h-[5.5rem] items-center justify-between gap-6 rounded-[22px] border border-line bg-card px-7 py-5 transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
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
      </main>

      <KioskNavBar
        locale={locale}
        dictionary={dictionary}
        currentPath={`/kiosk/menu/${menu.slug}`}
        backHref={`/kiosk?lang=${locale}`}
      />
    </div>
  );
}
