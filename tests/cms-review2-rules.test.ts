import { afterEach, describe, expect, it } from "vitest";
import { describeField } from "@/lib/cms/validation";
import { isMockOidcEnabled } from "@/lib/cms/oidc";

const ORIGINAL_MOCK = process.env.ADMIN_MOCK_OIDC;
const ORIGINAL_ENV = process.env.NODE_ENV;

afterEach(() => {
  const env = process.env as Record<string, string | undefined>;
  if (ORIGINAL_MOCK === undefined) delete env.ADMIN_MOCK_OIDC;
  else env.ADMIN_MOCK_OIDC = ORIGINAL_MOCK;
  if (ORIGINAL_ENV === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = ORIGINAL_ENV;
});

describe("suggestion nit: label field foto dinamis", () => {
  it("menerjemahkan images.0.alt.en menjadi label ramah staf", () => {
    const label = describeField("images.0.alt.en");
    expect(label).toContain("Teks alternatif foto 1");
    expect(label).toContain("EN");
    expect(label).not.toContain("images.0");
  });

  it("menerjemahkan caption dan src foto", () => {
    expect(describeField("images.2.caption.id")).toContain("Caption foto 3");
    expect(describeField("images.2.caption.id")).toContain("ID");
    expect(describeField("images.1.src")).toContain("Alamat foto 2");
    expect(describeField("images.1.src")).not.toContain("images.");
  });

  it("tetap memakai label lama dan meneruskan field tak dikenal", () => {
    expect(describeField("title.en")).toBe("Judul (EN)");
    expect(describeField("fieldAneh")).toBe("fieldAneh");
  });
});

describe("suggestion: mock OIDC hanya aktif bila env true di luar produksi", () => {
  it("mati bila env tidak diisi walau bukan produksi", () => {
    const env = process.env as Record<string, string | undefined>;
    env.NODE_ENV = "development";
    delete env.ADMIN_MOCK_OIDC;
    expect(isMockOidcEnabled()).toBe(false);
  });

  it("aktif hanya bila ADMIN_MOCK_OIDC persis true di luar produksi", () => {
    const env = process.env as Record<string, string | undefined>;
    env.NODE_ENV = "development";
    env.ADMIN_MOCK_OIDC = "true";
    expect(isMockOidcEnabled()).toBe(true);
    env.ADMIN_MOCK_OIDC = "1";
    expect(isMockOidcEnabled()).toBe(false);
  });
});
