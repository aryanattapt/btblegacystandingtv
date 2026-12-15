import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_TTL_MS, verifySessionToken } from "./session";
import { getCmsStore } from "./store";
import type { StaffUser } from "./types";

/** Staf yang sedang masuk, atau null bila belum masuk / akun dinonaktifkan (AC-06.3). */
export async function getCurrentStaff(): Promise<StaffUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const staffId = verifySessionToken(token, Date.now());
  if (!staffId) return null;

  const state = await getCmsStore().read();
  const staff = state.staff.find((user) => user.id === staffId);
  if (!staff || !staff.active) return null;
  return staff;
}

/** Untuk halaman CMS: arahkan ke login bila belum masuk. */
export async function requireStaffPage(): Promise<StaffUser> {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}

/** Untuk server action: kembalikan null bila belum masuk agar pemanggil bisa membalas galat. */
export async function requireStaffAction(): Promise<StaffUser | null> {
  return getCurrentStaff();
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production" && process.env.ADMIN_INSECURE_COOKIES !== "true",
    path: "/admin",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
