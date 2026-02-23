import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const GSID_COOKIE = "gsid";
const MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function generateSessionId(): string {
  return crypto.randomUUID();
}

export async function GET() {
  const cookieStore = await cookies();
  let gsid = cookieStore.get(GSID_COOKIE)?.value;

  if (!gsid) {
    gsid = generateSessionId();
  }

  const response = NextResponse.json({ ok: true, sessionId: gsid });
  if (!cookieStore.get(GSID_COOKIE)?.value && gsid) {
    response.cookies.set(GSID_COOKIE, gsid!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: MAX_AGE,
      path: "/",
    });
  }
  return response;
}
