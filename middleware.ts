import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const APP_ROUTES = [
  "dashboard",
  "tareas",
  "habitos",
  "metas",
  "agenda",
  "notas",
  "diario",
  "ideas",
  "finanzas",
  "lectura",
  "configuracion",
] as const;

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/auth/:path*",
    ...APP_ROUTES.map((r) => `/${r}`),
    ...APP_ROUTES.map((r) => `/${r}/:path*`),
  ],
};
