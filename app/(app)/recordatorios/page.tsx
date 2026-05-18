"use client";

import { useMemo, useState } from "react";
import { format, isToday, isTomorrow, parseISO, isPast } from "date-fns";
import { es } from "date-fns/locale/es";
import {
  Bell,
  BellRing,
  Check,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { ReminderFormDialog } from "@/components/features/recordatorios/ReminderFormDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRecordatoriosStore } from "@/store/recordatoriosStore";
import type { Reminder } from "@/lib/types";
import { AREAS } from "@/lib/constants";
import { sortRemindersByDate } from "@/lib/reminders/scheduler";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function formatWhen(iso: string) {
  const d = parseISO(iso);
  if (isToday(d)) return `Hoy, ${format(d, "HH:mm", { locale: es })}`;
  if (isTomorrow(d)) return `Mañana, ${format(d, "HH:mm", { locale: es })}`;
  return format(d, "EEE d MMM · HH:mm", { locale: es });
}

function ReminderCard({
  reminder,
  onEdit,
  onDelete,
  onComplete,
  onSnooze,
}: {
  reminder: Reminder;
  onEdit: () => void;
  onDelete: () => void;
  onComplete: () => void;
  onSnooze: (min: number) => void;
}) {
  const overdue =
    reminder.status === "pending" &&
    isPast(parseISO(reminder.dateTime)) &&
    !reminder.snoozedUntil;
  const area = AREAS.find((a) => a.id === reminder.area);

  return (
    <article
      className={cn(
        "glass-panel p-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        overdue && "border-destructive/40 metric-glow-amber"
      )}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-base truncate">{reminder.title}</h3>
          {reminder.status === "done" && (
            <Badge variant="secondary" className="shrink-0">
              Hecho
            </Badge>
          )}
          {overdue && (
            <Badge variant="destructive" className="shrink-0">
              Vencido
            </Badge>
          )}
          {reminder.recurrence !== "none" && (
            <Badge variant="outline" className="shrink-0 capitalize">
              {reminder.recurrence}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          {formatWhen(reminder.dateTime)}
        </p>
        {reminder.notes && (
          <p className="text-sm text-muted-foreground line-clamp-2">{reminder.notes}</p>
        )}
        {area && (
          <span
            className="inline-block text-xs rounded-full px-2 py-0.5"
            style={{ backgroundColor: `${area.color}22`, color: area.color }}
          >
            {area.label}
          </span>
        )}
      </div>
      {reminder.status === "pending" && (
        <div className="flex flex-wrap gap-1.5 shrink-0">
          <Button size="sm" variant="outline" onClick={() => onSnooze(10)}>
            +10m
          </Button>
          <Button size="sm" variant="outline" onClick={() => onSnooze(60)}>
            +1h
          </Button>
          <Button size="sm" variant="secondary" onClick={onComplete} aria-label="Completar">
            <Check className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={onEdit} aria-label="Editar">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={onDelete}
            aria-label="Eliminar"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </article>
  );
}

export default function RecordatoriosPage() {
  const reminders = useRecordatoriosStore((s) => s.reminders);
  const completeReminder = useRecordatoriosStore((s) => s.completeReminder);
  const snoozeReminder = useRecordatoriosStore((s) => s.snoozeReminder);
  const deleteReminder = useRecordatoriosStore((s) => s.deleteReminder);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [tab, setTab] = useState("proximos");

  const pending = useMemo(
    () => sortRemindersByDate(reminders.filter((r) => r.status === "pending")),
    [reminders]
  );
  const done = useMemo(
    () =>
      [...reminders]
        .filter((r) => r.status === "done")
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [reminders]
  );
  const todayList = useMemo(
    () => pending.filter((r) => isToday(parseISO(r.dateTime))),
    [pending]
  );
  const upcoming = useMemo(
    () => pending.filter((r) => !isPast(parseISO(r.dateTime)) || r.snoozedUntil),
    [pending]
  );

  const requestPush = async () => {
    if (!("Notification" in window)) {
      toast.error("Tu navegador no soporta notificaciones");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") toast.success("Notificaciones activadas");
    else if (perm === "denied") toast.error("Permiso denegado en el navegador");
  };

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (r: Reminder) => {
    setEditing(r);
    setFormOpen(true);
  };

  const listForTab =
    tab === "hoy" ? todayList : tab === "hechos" ? done : tab === "todos" ? pending : upcoming;

  return (
    <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto w-full">
      <PageHeader
        title="Recordatorios"
        description="Alertas programadas con repetición y posposición"
      >
        <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={requestPush}>
          <BellRing className="h-4 w-4 mr-1" />
          Activar push
        </Button>
        <Button size="sm" className="flex-1 sm:flex-none" onClick={openNew}>
          <Plus className="h-4 w-4 mr-1" />
          Nuevo
        </Button>
      </PageHeader>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="w-full grid grid-cols-2 h-auto sm:grid-cols-4 gap-1 p-1">
          <TabsTrigger value="proximos" className="text-xs sm:text-sm py-2">
            Próximos
          </TabsTrigger>
          <TabsTrigger value="hoy" className="text-xs sm:text-sm py-2">
            Hoy ({todayList.length})
          </TabsTrigger>
          <TabsTrigger value="todos" className="text-xs sm:text-sm py-2">
            Pendientes
          </TabsTrigger>
          <TabsTrigger value="hechos" className="text-xs sm:text-sm py-2">
            Hechos
          </TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4 space-y-3">
          {listForTab.length === 0 ? (
            <EmptyState
              icon={Bell}
              title={
                tab === "hechos"
                  ? "Sin recordatorios completados"
                  : "No hay recordatorios"
              }
              description={
                tab === "hechos"
                  ? "Los que marques como hechos aparecerán aquí"
                  : "Creá uno para no olvidar lo importante"
              }
              actionLabel={tab !== "hechos" ? "Crear recordatorio" : undefined}
              onAction={tab !== "hechos" ? openNew : undefined}
            />
          ) : (
            listForTab.map((r) => (
              <ReminderCard
                key={r.id}
                reminder={r}
                onEdit={() => openEdit(r)}
                onDelete={() => {
                  deleteReminder(r.id);
                  toast.success("Eliminado");
                }}
                onComplete={() => {
                  completeReminder(r.id);
                  toast.success("Marcado como hecho");
                }}
                onSnooze={(min) => {
                  snoozeReminder(r.id, min);
                  toast.success(`Pospuesto ${min} min`);
                }}
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      <ReminderFormDialog
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditing(null);
        }}
        editing={editing}
      />
    </div>
  );
}
