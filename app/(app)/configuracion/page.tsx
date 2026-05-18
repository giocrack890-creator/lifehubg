"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettingsStore, useUserSettings } from "@/store/settingsStore";
import { exportAllData, importAllData, clearAllData } from "@/lib/dataPersistence";
import { pushUserData, pullUserData } from "@/lib/sync/cloudSync";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { useUIStore } from "@/store/uiStore";
import { Cloud, CloudOff, RefreshCw } from "lucide-react";

export default function ConfiguracionPage() {
  const settings = useUserSettings();
  const { updateSettings, resetSettings } = useSettingsStore();
  const { setTheme } = useTheme();
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const fileRef = useRef<HTMLInputElement>(null);
  const user = useAuthStore((s) => s.user);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const syncError = useAuthStore((s) => s.syncError);
  const setSyncStatus = useAuthStore((s) => s.setSyncStatus);
  const cloudEnabled = isSupabaseConfigured();

  const syncLabel =
    syncStatus === "syncing"
      ? "Sincronizando…"
      : syncStatus === "synced"
        ? "Sincronizado"
        : syncStatus === "error"
          ? `Error: ${syncError ?? "desconocido"}`
          : "En espera";

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const ok = await importAllData(reader.result as string);
      toast[ok ? "success" : "error"](ok ? "Datos importados" : "Error al importar");
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold">Configuración</h2>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Perfil</CardTitle>
          <p className="text-sm text-muted-foreground font-normal">
            {cloudEnabled && user
              ? "Con sesión activa, tus datos se sincronizan entre dispositivos."
              : "Tu nombre y preferencias se guardan en este navegador. Inicia sesión para sincronizar entre dispositivos."}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Nombre</Label><Input value={settings.name} onChange={(e) => updateSettings({ name: e.target.value })} /></div>
          <div><Label>Avatar (emoji)</Label><Input value={settings.avatar} onChange={(e) => updateSettings({ avatar: e.target.value })} maxLength={4} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Preferencias</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Tema</Label>
            <Select value={settings.theme} onValueChange={(v) => { updateSettings({ theme: v as typeof settings.theme }); setTheme(v); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Claro</SelectItem>
                <SelectItem value="dark">Oscuro</SelectItem>
                <SelectItem value="system">Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Moneda</Label>
            <Select value={settings.currency} onValueChange={(v) => updateSettings({ currency: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ARS">ARS</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Semana empieza en</Label>
            <Select value={String(settings.weekStartsOn)} onValueChange={(v) => updateSettings({ weekStartsOn: Number(v) as 0 | 1 })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Lunes</SelectItem>
                <SelectItem value="0">Domingo</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label>Sidebar compacta</Label>
            <Switch checked={sidebarCollapsed} onCheckedChange={toggleSidebar} />
          </div>
        </CardContent>
      </Card>

      {cloudEnabled && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              {user ? <Cloud className="h-4 w-4" /> : <CloudOff className="h-4 w-4" />}
              Nube
            </CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              {user
                ? `Cuenta: ${user.email} · Estado: ${syncLabel}`
                : "Inicia sesión para guardar y recuperar tus datos en cualquier dispositivo."}
            </p>
          </CardHeader>
          {user && (
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full"
                disabled={syncStatus === "syncing"}
                onClick={async () => {
                  setSyncStatus("syncing");
                  const push = await pushUserData(user.id);
                  if (push.ok) {
                    setSyncStatus("synced");
                    toast.success("Datos subidos a la nube");
                  } else {
                    setSyncStatus("error", push.error);
                    toast.error(push.error ?? "Error al subir");
                  }
                }}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${syncStatus === "syncing" ? "animate-spin" : ""}`} />
                Subir ahora
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={syncStatus === "syncing"}
                onClick={async () => {
                  if (!confirm("¿Descargar datos de la nube? Se reemplazará el contenido local.")) return;
                  setSyncStatus("syncing");
                  const pull = await pullUserData(user.id);
                  if (pull.ok) {
                    setSyncStatus("synced");
                    toast.success(pull.hadCloudData ? "Datos descargados" : "No hay datos en la nube aún");
                  } else {
                    setSyncStatus("error", pull.error);
                    toast.error(pull.error ?? "Error al descargar");
                  }
                }}
              >
                Descargar de la nube
              </Button>
            </CardContent>
          )}
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Datos</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full" onClick={async () => {
            const json = await exportAllData();
            const blob = new Blob([json], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `lifehub-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
            toast.success("Backup exportado");
          }}>Exportar JSON</Button>
          <Button variant="outline" className="w-full" onClick={() => fileRef.current?.click()}>Importar JSON</Button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <Button variant="destructive" className="w-full" onClick={async () => {
            if (confirm("¿Borrar TODOS los datos? Esta acción no se puede deshacer.")) {
              await clearAllData();
              resetSettings();
              toast.success("Datos borrados");
            }
          }}>Borrar todos los datos</Button>
        </CardContent>
      </Card>
    </div>
  );
}
