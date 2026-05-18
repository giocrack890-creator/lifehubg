"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUIStore } from "@/store/uiStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useTareasStore } from "@/store/tareasStore";
import { useNotasStore } from "@/store/notasStore";
import { useAgendaStore } from "@/store/agendaStore";
import { toast } from "sonner";
import { dateKey } from "@/lib/dateHelpers";

export function QuickAddFab() {
  const open = useUIStore((s) => s.quickAddOpen);
  const setQuickAddOpen = useUIStore((s) => s.setQuickAddOpen);
  const addTask = useTareasStore((s) => s.addTask);
  const addNote = useNotasStore((s) => s.addNote);
  const addEvent = useAgendaStore((s) => s.addEvent);
  const [taskTitle, setTaskTitle] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [eventTitle, setEventTitle] = useState("");

  const reset = () => {
    setTaskTitle("");
    setNoteTitle("");
    setNoteContent("");
    setEventTitle("");
  };

  return (
    <>
      <Button
        size="icon"
        className="fixed bottom-20 right-4 z-50 h-14 w-14 rounded-full shadow-lg md:bottom-6"
        onClick={() => setQuickAddOpen(true)}
        aria-label="Agregar rápido"
      >
        <Plus className="h-6 w-6" />
      </Button>
      <Dialog open={open} onOpenChange={(v) => { setQuickAddOpen(v); if (!v) reset(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar rápido</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="tarea">
            <TabsList className="w-full">
              <TabsTrigger value="tarea" className="flex-1">Tarea</TabsTrigger>
              <TabsTrigger value="nota" className="flex-1">Nota</TabsTrigger>
              <TabsTrigger value="evento" className="flex-1">Evento</TabsTrigger>
            </TabsList>
            <TabsContent value="tarea" className="space-y-3 pt-2">
              <div>
                <Label>Título</Label>
                <Input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Nueva tarea..." />
              </div>
              <Button className="w-full" onClick={() => {
                if (!taskTitle.trim()) return;
                addTask({ title: taskTitle, priority: "media", area: "personal", status: "pendiente", subtasks: [], recurrence: "none" });
                toast.success("Tarea creada");
                setQuickAddOpen(false);
                reset();
              }}>Crear tarea</Button>
            </TabsContent>
            <TabsContent value="nota" className="space-y-3 pt-2">
              <Input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Título" />
              <Textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} placeholder="Contenido..." />
              <Button className="w-full" onClick={() => {
                if (!noteTitle.trim()) return;
                addNote({ title: noteTitle, content: noteContent ? `<p>${noteContent}</p>` : "", tags: [], pinned: false });
                toast.success("Nota creada");
                setQuickAddOpen(false);
                reset();
              }}>Crear nota</Button>
            </TabsContent>
            <TabsContent value="evento" className="space-y-3 pt-2">
              <Input value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Título del evento" />
              <Button className="w-full" onClick={() => {
                if (!eventTitle.trim()) return;
                addEvent({ title: eventTitle, date: dateKey(new Date()), category: "personal", color: "#6366f1", recurrence: "none" });
                toast.success("Evento creado");
                setQuickAddOpen(false);
                reset();
              }}>Crear evento</Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}
