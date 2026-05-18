"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useTareasStore } from "@/store/tareasStore";
import { useNotasStore } from "@/store/notasStore";
import { useAgendaStore } from "@/store/agendaStore";
import { useIdeasStore } from "@/store/ideasStore";
import { useRecordatoriosStore } from "@/store/recordatoriosStore";
import { CheckSquare, FileText, Calendar, Lightbulb, Bell } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function GlobalSearchPanel({ open, onOpenChange }: Props) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const tasks = useTareasStore((s) => s.tasks);
  const notes = useNotasStore((s) => s.notes);
  const events = useAgendaStore((s) => s.events);
  const ideas = useIdeasStore((s) => s.ideas);
  const reminders = useRecordatoriosStore((s) => s.reminders);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return { tasks: [], notes: [], events: [], ideas: [], reminders: [] };
    return {
      tasks: tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 5),
      notes: notes
        .filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
        .slice(0, 5),
      events: events.filter((e) => e.title.toLowerCase().includes(q)).slice(0, 5),
      ideas: ideas.filter((i) => i.text.toLowerCase().includes(q)).slice(0, 5),
      reminders: reminders
        .filter((r) => r.title.toLowerCase().includes(q) || r.notes?.toLowerCase().includes(q))
        .slice(0, 5),
    };
  }, [query, tasks, notes, events, ideas, reminders]);

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
        <Command className="rounded-lg border-0" shouldFilter={false}>
          <Command.Input
            placeholder="Buscar tareas, notas, recordatorios..."
            value={query}
            onValueChange={setQuery}
            className="h-12 border-0 border-b px-4 text-base"
          />
          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
              Sin resultados
            </Command.Empty>
            {results.tasks.length > 0 && (
              <Command.Group heading="Tareas">
                {results.tasks.map((t) => (
                  <Command.Item key={t.id} onSelect={() => go("/tareas")} className="gap-2">
                    <CheckSquare className="h-4 w-4" /> {t.title}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {results.notes.length > 0 && (
              <Command.Group heading="Notas">
                {results.notes.map((n) => (
                  <Command.Item key={n.id} onSelect={() => go(`/notas?id=${n.id}`)} className="gap-2">
                    <FileText className="h-4 w-4" /> {n.title}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {results.events.length > 0 && (
              <Command.Group heading="Eventos">
                {results.events.map((e) => (
                  <Command.Item key={e.id} onSelect={() => go("/agenda")} className="gap-2">
                    <Calendar className="h-4 w-4" /> {e.title}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {results.ideas.length > 0 && (
              <Command.Group heading="Ideas">
                {results.ideas.map((i) => (
                  <Command.Item key={i.id} onSelect={() => go("/ideas")} className="gap-2">
                    <Lightbulb className="h-4 w-4" /> {i.text.slice(0, 60)}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {results.reminders.length > 0 && (
              <Command.Group heading="Recordatorios">
                {results.reminders.map((r) => (
                  <Command.Item key={r.id} onSelect={() => go("/recordatorios")} className="gap-2">
                    <Bell className="h-4 w-4" /> {r.title}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
          <div className="border-t px-3 py-2 text-xs text-muted-foreground flex gap-4">
            <span>↑↓ navegar</span>
            <span>↵ abrir</span>
            <span>esc cerrar</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
