"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Reminder, ReminderRecurrence, Area } from "@/lib/types";
import { AREAS } from "@/lib/constants";
import { useRecordatoriosStore } from "@/store/recordatoriosStore";
import { toast } from "sonner";

function toLocalInputValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInputValue(value: string) {
  return new Date(value).toISOString();
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: Reminder | null;
}

export function ReminderFormDialog({ open, onOpenChange, editing }: Props) {
  const addReminder = useRecordatoriosStore((s) => s.addReminder);
  const updateReminder = useRecordatoriosStore((s) => s.updateReminder);

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [recurrence, setRecurrence] = useState<ReminderRecurrence>("none");
  const [area, setArea] = useState<Area>("personal");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setNotes(editing.notes ?? "");
      setDateTime(toLocalInputValue(editing.dateTime));
      setRecurrence(editing.recurrence);
      setArea(editing.area);
    } else {
      const inOneHour = new Date(Date.now() + 60 * 60_000);
      setTitle("");
      setNotes("");
      setDateTime(toLocalInputValue(inOneHour.toISOString()));
      setRecurrence("none");
      setArea("personal");
    }
  }, [open, editing]);

  const save = () => {
    if (!title.trim() || !dateTime) {
      toast.error("Título y fecha son obligatorios");
      return;
    }
    const iso = fromLocalInputValue(dateTime);
    if (editing) {
      updateReminder(editing.id, {
        title: title.trim(),
        notes: notes.trim() || undefined,
        dateTime: iso,
        recurrence,
        area,
        status: "pending",
        notifiedAt: undefined,
        snoozedUntil: undefined,
      });
      toast.success("Recordatorio actualizado");
    } else {
      addReminder({
        title: title.trim(),
        notes: notes.trim() || undefined,
        dateTime: iso,
        recurrence,
        area,
      });
      toast.success("Recordatorio creado");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar recordatorio" : "Nuevo recordatorio"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="rem-title">Título</Label>
            <Input
              id="rem-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Llamar al médico"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rem-when">Fecha y hora</Label>
            <Input
              id="rem-when"
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="space-y-2">
            <Label>Repetir</Label>
            <Select value={recurrence} onValueChange={(v) => setRecurrence(v as ReminderRecurrence)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Una vez</SelectItem>
                <SelectItem value="diaria">Diaria</SelectItem>
                <SelectItem value="semanal">Semanal</SelectItem>
                <SelectItem value="mensual">Mensual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Área</Label>
            <Select value={area} onValueChange={(v) => setArea(v as Area)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AREAS.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="rem-notes">Notas (opcional)</Label>
            <Textarea
              id="rem-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Detalles adicionales..."
            />
          </div>
          <Button className="w-full" onClick={save}>
            {editing ? "Guardar cambios" : "Crear recordatorio"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
