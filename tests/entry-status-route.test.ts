import { describe, expect, it } from "vitest";
import { GET } from "@/app/kiosk/api/entries/[id]/status/route";
import { SAMPLE_ENTRIES } from "@/lib/content/entries";

function requireSampleId(): string {
  const id = SAMPLE_ENTRIES[0]?.id;
  if (!id) throw new Error("Data contoh kosong");
  return id;
}

function call(id: string) {
  return GET(new Request(`http://localhost/kiosk/api/entries/${id}/status`), {
    params: Promise.resolve({ id }),
  });
}

describe("GET /kiosk/api/entries/[id]/status (AC-02.5)", () => {
  it("menyatakan entri yang ada masih tersedia", async () => {
    const response = await call(requireSampleId());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ available: true });
  });

  it("menyatakan entri yang tidak ada atau dicabut sebagai tidak tersedia", async () => {
    const response = await call("entri-dicabut-tidak-ada");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ available: false });
  });

  it("selalu mengirim Cache-Control no-store agar pencabutan tidak tertahan cache", async () => {
    const response = await call(requireSampleId());
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
