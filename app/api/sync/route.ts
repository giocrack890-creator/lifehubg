import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { storage } from "@/lib/storage";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const data = await storage.getUserData(user.id);
  return NextResponse.json({ data: data ?? null });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    await storage.setUserData(user.id, body.data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Error al guardar datos" }, { status: 500 });
  }
}
