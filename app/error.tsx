"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    error.message.includes("ChunkLoadError") ||
    error.message.includes("Loading chunk");

  useEffect(() => {
    console.error(error);
    if (!isChunkError) return;
    const key = "lifehub-chunk-reload";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      window.location.reload();
    }
  }, [error, isChunkError]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="text-xl font-semibold">Algo salió mal</h2>
      <p className="text-sm text-muted-foreground max-w-md">
        {isChunkError
          ? "El navegador tiene archivos viejos en caché. Limpiá la caché y recargá."
          : "Ocurrió un error al cargar la aplicación."}
      </p>
      <div className="flex gap-2">
        <Button onClick={() => reset()}>Reintentar</Button>
        <Button
          variant="outline"
          onClick={() => {
            if ("caches" in window) {
              void caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
            }
            window.location.href = "/dashboard";
          }}
        >
          Ir al inicio
        </Button>
      </div>
    </div>
  );
}
