"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AreaBadge } from "@/components/shared/AreaBadge";
import type { Task } from "@/lib/types";
import { isOverdue, isDueToday, formatRelative } from "@/lib/dateHelpers";
import { cn } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";
import { useTareasStore } from "@/store/tareasStore";

const priorityColors = {
  alta: "border-l-red-500",
  media: "border-l-yellow-500",
  baja: "border-l-slate-300",
};

interface Props {
  task: Task;
  onEdit: (t: Task) => void;
  selectable?: boolean;
}

export function TaskCard({ task, onEdit, selectable }: Props) {
  const toggle = useTareasStore((s) => s.toggleTaskStatus);
  const deleteTask = useTareasStore((s) => s.deleteTask);
  const toggleSelected = useTareasStore((s) => s.toggleSelected);
  const selectedIds = useTareasStore((s) => s.selectedIds);
  const overdue = isOverdue(task.dueDate, task.status);
  const dueToday = isDueToday(task.dueDate);

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-lg border border-l-4 bg-card p-3 transition-shadow hover:shadow-sm",
        priorityColors[task.priority],
        overdue && "border-red-300 bg-red-50/50 dark:bg-red-950/20",
        dueToday && !overdue && "border-yellow-300 bg-yellow-50/30 dark:bg-yellow-950/10"
      )}
    >
      {selectable ? (
        <Checkbox checked={selectedIds.includes(task.id)} onCheckedChange={() => toggleSelected(task.id)} />
      ) : (
        <Checkbox
          checked={task.status === "completada"}
          onCheckedChange={() => toggle(task.id)}
          className="mt-0.5"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className={cn("font-medium", task.status === "completada" && "line-through text-muted-foreground")}>
          {task.title}
        </p>
        {task.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{task.description}</p>}
        <div className="flex flex-wrap gap-1.5 mt-2">
          <AreaBadge area={task.area} />
          {task.dueDate && (
            <Badge variant={overdue ? "destructive" : dueToday ? "secondary" : "outline"} className="text-xs font-normal">
              {overdue ? "Vencida" : dueToday ? "Hoy" : formatRelative(task.dueDate)}
            </Badge>
          )}
          {task.recurrence !== "none" && <Badge variant="outline" className="text-xs">↻ {task.recurrence}</Badge>}
        </div>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(task)} aria-label="Editar">
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteTask(task.id)} aria-label="Eliminar">
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
