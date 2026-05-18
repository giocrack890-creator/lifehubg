import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { getSession } from "@/lib/auth/session";
import { storage } from "@/lib/storage";
import type { StoredUser } from "@/lib/auth/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const name = String(body.name ?? "").trim() || email.split("@")[0];

    if (!email.includes("@") || password.length < 6) {
      return NextResponse.json(
        { error: "Email válido y contraseña de al menos 6 caracteres" },
        { status: 400 }
      );
    }

    const existing = await storage.getUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Ya existe una cuenta con ese email" }, { status: 409 });
    }

    const user: StoredUser = {
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    await storage.createUser(user);

    const session = await getSession();
    session.user = { id: user.id, email: user.email, name: user.name };
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({ ok: true, user: session.user });
  } catch (e) {
    if (e instanceof Error && e.message === "EMAIL_EXISTS") {
      return NextResponse.json({ error: "Ya existe una cuenta con ese email" }, { status: 409 });
    }
    return NextResponse.json({ error: "Error al crear la cuenta" }, { status: 500 });
  }
}
