"use client";

import { Suspense, useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, FileText, Pin, Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotasStore } from "@/store/notasStore";
import dynamic from "next/dynamic";

const NoteEditor = dynamic(
  () =>
    import("@/components/features/notas/NoteEditor").then((m) => ({
      default: m.NoteEditor,
    })),
  { ssr: false, loading: () => <p className="p-4 text-sm text-muted-foreground">Cargando editor...</p> }
);
import { EmptyState } from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";
function useDebouncedNoteSave(
  updateNote: (id: string, partial: { content: string }) => void,
  delay: number
) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  return useCallback(
    (id: string, content: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => updateNote(id, { content }), delay);
    },
    [updateNote, delay]
  );
}

function NotasPageContent() {
  const notes = useNotasStore((s) => s.notes);
  const addNote = useNotasStore((s) => s.addNote);
  const updateNote = useNotasStore((s) => s.updateNote);
  const deleteNote = useNotasStore((s) => s.deleteNote);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const searchParams = useSearchParams();
  const router = useRouter();

  const sorted = [...notes]
    .filter((n) => !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt.localeCompare(a.updatedAt));

  const selected = sorted.find((n) => n.id === selectedId) ?? sorted[0];

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) setSelectedId(id);

    if (searchParams.get("new") === "1") {
      const n = useNotasStore.getState().addNote({
        title: "Sin título",
        content: "",
        tags: [],
        pinned: false,
      });
      setSelectedId(n.id);
      router.replace("/notas");
    }
  }, [searchParams, router]);

  useEffect(() => {
    const handler = () => {
      const n = useNotasStore.getState().addNote({
        title: "Sin título",
        content: "",
        tags: [],
        pinned: false,
      });
      setSelectedId(n.id);
    };
    window.addEventListener("lifehub:new-note", handler);
    return () => window.removeEventListener("lifehub:new-note", handler);
  }, []);

  const saveContent = useDebouncedNoteSave(updateNote, 1000);

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)]">
      <div className="lg:w-72 flex flex-col gap-2 shrink-0">
        <div className="flex gap-2">
          <Input placeholder="Buscar notas..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button size="icon" variant="outline" onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}>
            {viewMode === "grid" ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
          </Button>
        </div>
        <Button onClick={() => { const n = addNote({ title: "Nueva nota", content: "", tags: [], pinned: false }); setSelectedId(n.id); }}>
          <Plus className="h-4 w-4" /> Nueva
        </Button>
        <div className="flex-1 overflow-y-auto space-y-1">
          {sorted.length === 0 ? (
            <EmptyState icon={FileText} title="Sin notas" description="Crea tu primera nota" actionLabel="Nueva nota" onAction={() => { const n = addNote({ title: "Nueva nota", content: "", tags: [], pinned: false }); setSelectedId(n.id); }} />
          ) : sorted.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className={cn("w-full text-left rounded-lg p-3 text-sm hover:bg-muted transition-colors", selectedId === n.id && "bg-primary/10 border border-primary/30")}
            >
              {n.pinned && <Pin className="h-3 w-3 inline mr-1" />}
              {n.title}
            </button>
          ))}
        </div>
      </div>
      {selected && (
        <div className="flex-1 flex flex-col min-w-0 border rounded-xl overflow-hidden">
          <div className="flex gap-2 p-3 border-b">
            <Input
              value={selected.title}
              onChange={(e) => updateNote(selected.id, { title: e.target.value })}
              className="font-semibold border-0 text-lg focus-visible:ring-0"
            />
            <Button variant="ghost" size="sm" onClick={() => updateNote(selected.id, { pinned: !selected.pinned })}>
              <Pin className={cn("h-4 w-4", selected.pinned && "fill-primary text-primary")} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => {
                const remaining = sorted.filter((n) => n.id !== selected.id);
                deleteNote(selected.id);
                setSelectedId(remaining[0]?.id ?? null);
              }}
            >
              Eliminar
            </Button>
          </div>
          <NoteEditor
            content={selected.content}
            onChange={(html) => saveContent(selected.id, html)}
          />
        </div>
      )}
    </div>
  );
}

export default function NotasPage() {
  return (
    <Suspense fallback={<p className="p-6 text-muted-foreground">Cargando notas...</p>}>
      <NotasPageContent />
    </Suspense>
  );
}
