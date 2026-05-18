import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { getSession } from "@/lib/auth/session";
import { storage } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || password.length < 6) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 400 });
    }

    const user = await storage.getUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Email o contraseña incorrectos" }, { status: 401 });
    }

    const session = await getSession();
    session.user = { id: user.id, email: user.email, name: user.name };
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({
      ok: true,
      user: session.user,
    });
  } catch {
    return NextResponse.json({ error: "Error al iniciar sesión" }, { status: 500 });
  }
}
