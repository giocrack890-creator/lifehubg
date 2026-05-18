import { NextResponse, type NextRequest } from "next/server";
import { unsealData } from "iron-session";
import type { SessionData } from "@/lib/auth/session";
import { getSessionOptions } from "@/lib/auth/session";

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  const options = getSessionOptions();
  const cookie = request.cookies.get(options.cookieName);

  let session: SessionData = { isLoggedIn: false };
  if (cookie?.value) {
    try {
      session = await unsealData<SessionData>(cookie.value, {
        password: options.password,
        ttl: options.cookieOptions?.maxAge,
      });
    } catch {
      session = { isLoggedIn: false };
    }
  }

  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname === "/login";
  const isPublicApi =
    pathname === "/api/auth/login" || pathname === "/api/auth/register";

  if (!session.isLoggedIn && !isAuthPage && !isPublicApi) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.isLoggedIn && isAuthPage) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}
