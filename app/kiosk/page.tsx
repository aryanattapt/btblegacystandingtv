import { MenuCard } from "./_components/MenuCard";
import { TvScreen } from "./_components/TvScreen";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getDictionary } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface KioskHomePageProps {
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function KioskHomePage({ searchParams }: KioskHomePageProps) {
  const params = await searchParams;
  const locale = resolveLocale(params.lang);
  const dictionary = getDictionary(locale);
  const menus = await getCatalogRepository().listMenus();
  const schoolName = process.env.SCHOOL_NAME ?? "Bina Tunas Bangsa School";

  return (
    <TvScreen
      locale={locale}
      dictionary={dictionary}
      eyebrow="BTB Legacy"
      schoolName={schoolName}
      currentPath="/kiosk"
      title={
        <>
          <p className="font-sans text-sm font-bold uppercase tracking-[0.22em] text-gold-ink">
            {dictionary.homeEyebrow}
          </p>
          <h1 className="mt-2 font-display text-6xl leading-none text-navy">{dictionary.homeTitle}</h1>
          <p className="mt-3 font-sans text-xl text-ink-muted">{dictionary.homeSubtitle}</p>
          <p className="mt-1 font-sans text-lg text-ink-muted">{dictionary.homeIntro}</p>
        </>
      }
    >
      <ul className="mt-2 grid flex-1 grid-cols-2 grid-rows-3 gap-5">
        {menus.map((menu) => (
          <li key={menu.slug} className="flex h-full">
            <div className="flex w-full">
              <MenuCard menu={menu} locale={locale} dictionary={dictionary} />
            </div>
          </li>
        ))}
      </ul>
    </TvScreen>
  );
}
