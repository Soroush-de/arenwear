import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, readSessionToken, SESSION_LIFETIME_SECONDS } from "./session-token";

const SESSION_COOKIE_NAME = "aren_staff_session";
const PANEL_PATH = "/panel";

export const LOGIN_PATH = `${PANEL_PATH}/login`;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: PANEL_PATH,
};

export async function getStaffSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return token ? readSessionToken(token) : null;
}

export async function requireStaffSession() {
  const session = await getStaffSession();
  if (!session) redirect(LOGIN_PATH);
  return session;
}

export async function startStaffSession(account) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, createSessionToken(account), {
    ...cookieOptions,
    maxAge: SESSION_LIFETIME_SECONDS,
  });
}

export async function endStaffSession() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", { ...cookieOptions, maxAge: 0 });
}
