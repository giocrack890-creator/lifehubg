"use client";

import { useState } from "react";
import { Plus, Lightbulb, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useIdeasStore } from "@/store/ideasStore";
import { useTareasStore } from "@/store/tareasStore";
import { useNotasStore } from "@/store/notasStore";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";

export default function IdeasPage() {
  const ideas = useIdeasStore((s) => s.ideas);
  const addIdea = useIdeasStore((s) => s.addIdea);
  const updateIdea = useIdeasStore((s) => s.updateIdea);
  const deleteIdea = useIdeasStore((s) => s.deleteIdea);
  const addTask = useTareasStore((s) => s.addTask);
  const addNote = useNotasStore((s) => s.addNote);
  const [text, setText] = useState("");
  const [sort, setSort] = useState("fecha");

  const sorted = [...ideas].sort((a, b) => {
    if (sort === "estado") return a.status.localeCompare(b.status);
    if (sort === "area") return a.area.localeCompare(b.area);
    return b.createdAt.localeCompare(a.createdAt);
  });

  const capture = () => {
    if (!text.trim()) return;
    addIdea(text.trim());
    setText("");
    toast.success("Idea capturada");
  };

  const toTask = (ideaId: string, ideaText: string) => {
    addTask({ title: ideaText, priority: "media", area: "personal", status: "pendiente", subtasks: [], recurrence: "none" });
    updateIdea(ideaId, { status: "convertida" });
    toast.success("Convertida en tarea");
  };

  const toNote = (ideaId: string, ideaText: string) => {
    addNote({ title: "Idea", content: `<p>${ideaText}</p>`, tags: ["idea"], pinned: false });
    updateIdea(ideaId, { status: "convertida" });
    toast.success("Convertida en nota");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Ideas / Brain Dump</h2>

      <div className="flex gap-2">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Captura una idea rápida..."
          className="min-h-[80px] flex-1"
          onKeyDown={(e) => e.key === "Enter" && e.metaKey && capture()}
        />
        <Button onClick={capture} className="self-end"><Plus className="h-4 w-4" /></Button>
      </div>

      <Select value={sort} onValueChange={setSort}>
        <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="fecha">Por fecha</SelectItem>
          <SelectItem value="estado">Por estado</SelectItem>
          <SelectItem value="area">Por área</SelectItem>
        </SelectContent>
      </Select>

      {sorted.length === 0 ? (
        <EmptyState icon={Lightbulb} title="Sin ideas" description="Tu espacio para pensar libremente" />
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {sorted.map((idea) => (
            <div
              key={idea.id}
              className={cn(
                "break-inside-avoid rounded-xl border p-4 shadow-sm rotate-0 hover:rotate-0",
                idea.status === "raw" && "bg-yellow-50 dark:bg-yellow-950/30",
                idea.status === "refinada" && "bg-blue-50 dark:bg-blue-950/30"
              )}
            >
              <p className="text-sm">{idea.text}</p>
              <div className="flex flex-wrap gap-1 mt-3">
                <span className="text-xs bg-muted rounded px-2 py-0.5 capitalize">{idea.status}</span>
                <span className="text-xs bg-muted rounded px-2 py-0.5">{idea.area}</span>
              </div>
              <div className="flex gap-1 mt-3">
                <Button size="sm" variant="outline" onClick={() => toTask(idea.id, idea.text)}>
                  <ArrowRight className="h-3 w-3" /> Tarea
                </Button>
                <Button size="sm" variant="outline" onClick={() => toNote(idea.id, idea.text)}>Nota</Button>
                <Button size="sm" variant="ghost" className="text-destructive ml-auto" onClick={() => deleteIdea(idea.id)}>×</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
