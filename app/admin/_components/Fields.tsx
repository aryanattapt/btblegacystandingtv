import { MAIN_MENUS } from "@/lib/catalog/menus";
import { inputClass, labelClass } from "./ui";

interface BilingualFieldProps {
  readonly name: string;
  readonly label: string;
  readonly defaultEn?: string;
  readonly defaultId?: string;
  readonly multiline?: boolean;
  readonly maxLength?: number;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly hint?: string;
}

/** Satu field dwibahasa EN & ID berdampingan (BR-02: keduanya wajib diisi saat submit review). */
export function BilingualField({
  name,
  label,
  defaultEn = "",
  defaultId = "",
  multiline = false,
  maxLength,
  disabled = false,
  required = false,
  hint,
}: BilingualFieldProps) {
  return (
    <fieldset className="space-y-1">
      <legend className={labelClass}>
        {label} <span className="font-normal normal-case text-slate-400">(EN &amp; ID)</span>
      </legend>
      {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {(["en", "id"] as const).map((locale) => (
          <label key={locale} className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {locale === "en" ? "English" : "Indonesia"}
            </span>
            {multiline ? (
              <textarea
                name={`${name}.${locale}`}
                defaultValue={locale === "en" ? defaultEn : defaultId}
                maxLength={maxLength}
                rows={4}
                disabled={disabled}
                required={required}
                aria-label={`${label} (${locale.toUpperCase()})`}
                className={inputClass}
              />
            ) : (
              <input
                type="text"
                name={`${name}.${locale}`}
                defaultValue={locale === "en" ? defaultEn : defaultId}
                maxLength={maxLength}
                disabled={disabled}
                required={required}
                aria-label={`${label} (${locale.toUpperCase()})`}
                className={inputClass}
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface CollectionSelectProps {
  readonly defaultValue?: string;
  readonly disabled?: boolean;
}

export function CollectionSelect({ defaultValue, disabled = false }: CollectionSelectProps) {
  return (
    <label className="block space-y-1">
      <span className={labelClass}>Koleksi editorial</span>
      <select
        name="collectionSlug"
        defaultValue={defaultValue}
        disabled={disabled}
        className={inputClass}
        required
      >
        {MAIN_MENUS.map((menu) => (
          <optgroup key={menu.slug} label={menu.title.id}>
            {menu.collections.map((collection) => (
              <option key={collection.slug} value={collection.slug}>
                {collection.title.id}
                {collection.p1 ? " (P1)" : ""} — {collection.slug}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

interface KindSelectProps {
  readonly defaultValue?: "album" | "article";
  readonly disabled?: boolean;
}

export function KindSelect({ defaultValue = "article", disabled = false }: KindSelectProps) {
  return (
    <label className="block space-y-1">
      <span className={labelClass}>Jenis entri</span>
      <select name="kind" defaultValue={defaultValue} disabled={disabled} className={inputClass}>
        <option value="article">Artikel / cerita</option>
        <option value="album">Album foto</option>
      </select>
    </label>
  );
}

interface YearFieldProps {
  readonly defaultValue?: number | null;
  readonly disabled?: boolean;
}

export function YearField({ defaultValue, disabled = false }: YearFieldProps) {
  return (
    <label className="block space-y-1">
      <span className={labelClass}>Angkatan / tahun (opsional)</span>
      <input
        type="number"
        name="year"
        min={1900}
        max={2100}
        step={1}
        defaultValue={defaultValue ?? ""}
        disabled={disabled}
        placeholder="mis. 2006"
        className={inputClass}
      />
      <span className="block text-xs text-slate-500">
        Wajib untuk koleksi Class Photos dan Graduation Memories.
      </span>
    </label>
  );
}
