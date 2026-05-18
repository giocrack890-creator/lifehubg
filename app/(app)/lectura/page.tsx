"use client";

import { useState } from "react";
import { Plus, BookOpen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLecturaStore } from "@/store/lecturaStore";
import type { MediaItem, MediaStatus } from "@/lib/types";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";

export default function LecturaPage() {
  const items = useLecturaStore((s) => s.items);
  const addItem = useLecturaStore((s) => s.addItem);
  const updateItem = useLecturaStore((s) => s.updateItem);
  const deleteItem = useLecturaStore((s) => s.deleteItem);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<MediaItem["type"]>("libro");
  const [filter, setFilter] = useState<string>("all");

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);

  const create = () => {
    if (!title.trim()) return;
    addItem({ title, type, status: "quiero" });
    setTitle(""); setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold">Lectura & Watchlist</h2>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Agregar</Button>
      </div>

      <div className="flex gap-2">
        {["all", "quiero", "en_progreso", "completado"].map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
            {f === "all" ? "Todos" : f.replace("_", " ")}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={BookOpen} title="Lista vacía" description="Agrega libros, series o películas" actionLabel="Agregar" onAction={() => setOpen(true)} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start gap-2">
                  <Badge variant="outline" className="capitalize">{item.type}</Badge>
                  <div className="flex gap-1">
                  <Select value={item.status} onValueChange={(v) => updateItem(item.id, { status: v as MediaStatus })}>
                    <SelectTrigger className="h-7 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quiero">Quiero</SelectItem>
                      <SelectItem value="en_progreso">En progreso</SelectItem>
                      <SelectItem value="completado">Completado</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive shrink-0" aria-label="Eliminar" onClick={() => deleteItem(item.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  </div>
                </div>
                <p className="font-semibold mt-2">{item.title}</p>
                {item.author && <p className="text-sm text-muted-foreground">{item.author}</p>}
                {item.platform && <p className="text-xs text-muted-foreground">{item.platform}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Agregar a la lista</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Select value={type} onValueChange={(v) => setType(v as MediaItem["type"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="libro">Libro</SelectItem>
                <SelectItem value="serie">Serie</SelectItem>
                <SelectItem value="pelicula">Película</SelectItem>
                <SelectItem value="podcast">Podcast</SelectItem>
                <SelectItem value="curso">Curso</SelectItem>
              </SelectContent>
            </Select>
            <Button className="w-full" onClick={create}>Agregar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
