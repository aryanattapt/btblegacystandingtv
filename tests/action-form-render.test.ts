import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
}));

import { ActionForm } from "@/app/admin/_components/ActionForm";
import { IDLE_ACTION_STATE, type ActionState } from "@/lib/cms/action-state";

const action = async (): Promise<ActionState> => IDLE_ACTION_STATE;

describe("B-05: formulir memakai POST dan tombol nonaktif sebelum siap", () => {
  it("elemen form memiliki method=post", () => {
    const html = renderToStaticMarkup(
      createElement(ActionForm, { action, submitLabel: "Terbitkan" }),
    );
    expect(html).toMatch(/<form[^>]*method="post"/i);
  });

  it("tombol kirim utama nonaktif pada render server sebelum hidrasi", () => {
    const html = renderToStaticMarkup(
      createElement(ActionForm, { action, submitLabel: "Terbitkan" }),
    );
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Terbitkan<\/button>/);
  });

  it("tombol submit kedua (Ajukan review) juga nonaktif sebelum hidrasi", () => {
    const html = renderToStaticMarkup(
      createElement(ActionForm, {
        action,
        submitLabel: "Simpan draf",
        extraSubmit: { name: "intent", value: "submit", label: "Ajukan review" },
      }),
    );
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Ajukan review<\/button>/);
  });

  it("dialog konfirmasi memakai elemen dialog native dan tombol konfirmasi nonaktif sebelum siap", () => {
    const html = renderToStaticMarkup(
      createElement(
        ActionForm,
        {
          action,
          submitLabel: "Cabut izin kiosk",
          tone: "danger",
          confirm: {
            title: "Tarik dari semua kanal & arsipkan?",
            description: "Layar aktif bersih dalam ≤60 detik.",
            confirmLabel: "Konfirmasi tarik tayang",
          },
        },
        createElement("input", { name: "reason", type: "text" }),
      ),
    );
    expect(html).toContain("<dialog");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Cabut izin kiosk<\/button>/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Konfirmasi tarik tayang<\/button>/);
  });
});
