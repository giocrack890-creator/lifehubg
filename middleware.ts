import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/auth/middleware";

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
    "/api/auth/:path*",
    "/api/sync",
    "/dashboard",
    "/dashboard/:path*",
    "/tareas",
    "/tareas/:path*",
    "/habitos",
    "/habitos/:path*",
    "/metas",
    "/metas/:path*",
    "/agenda",
    "/agenda/:path*",
    "/recordatorios",
    "/recordatorios/:path*",
    "/notas",
    "/notas/:path*",
    "/diario",
    "/diario/:path*",
    "/ideas",
    "/ideas/:path*",
    "/finanzas",
    "/finanzas/:path*",
    "/lectura",
    "/lectura/:path*",
    "/configuracion",
    "/configuracion/:path*",
  ],
};
