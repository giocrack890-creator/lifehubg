"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { signInWithEmail, signUpWithEmail } from "@/lib/auth/actions";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      toast.error("Email válido y contraseña de al menos 6 caracteres");
      return;
    }

    setLoading(true);
    const result =
      mode === "login"
        ? await signInWithEmail(email.trim(), password)
        : await signUpWithEmail(email.trim(), password);
    setLoading(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    if ("needsConfirmation" in result && result.needsConfirmation) {
      toast.success("Revisa tu email para confirmar la cuenta");
      setMode("login");
      return;
    }

    toast.success(mode === "login" ? "Sesión iniciada" : "Cuenta creada");
    router.replace(redirect);
    router.refresh();
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">LifeHub</CardTitle>
        <CardDescription>
          {mode === "login"
            ? "Inicia sesión para sincronizar tus datos en todos tus dispositivos"
            : "Crea una cuenta para guardar tu vida en la nube"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!configured && (
          <div className="mb-4 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-100">
            <p className="font-medium">Supabase no configurado</p>
            <p className="mt-1 text-muted-foreground">
                {typeof window !== "undefined" && window.location.hostname.includes("netlify.app")
                  ? "Añade NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en Netlify → Site settings → Environment variables, ejecuta supabase/schema.sql y redeploy."
                  : "Copia .env.local.example a .env.local y ejecuta el SQL en supabase/schema.sql."}
              </p>
            <Button variant="link" className="mt-2 h-auto p-0" asChild>
              <Link href="/dashboard">Continuar solo en este dispositivo</Link>
            </Button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
              disabled={!configured || loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              minLength={6}
              required
              disabled={!configured || loading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={!configured || loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === "login" ? "Entrar" : "Crear cuenta"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          {mode === "login" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
          <button
            type="button"
            className="text-primary underline-offset-4 hover:underline"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? "Regístrate" : "Inicia sesión"}
          </button>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Suspense fallback={<div className="text-muted-foreground">Cargando...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
