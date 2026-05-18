"use client";

import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { TaskCard } from "./TaskCard";
import type { Task, TaskStatus } from "@/lib/types";
import { useTareasStore } from "@/store/tareasStore";
import { cn } from "@/lib/utils";

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: "pendiente", label: "Pendiente" },
  { id: "en_progreso", label: "En progreso" },
  { id: "completada", label: "Completada" },
];

const ITEM_TYPE = "TASK";

function KanbanColumn({
  status,
  label,
  tasks,
  onEdit,
}: {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onEdit: (t: Task) => void;
}) {
  const updateTask = useTareasStore((s) => s.updateTask);

  const [{ isOver }, drop] = useDrop({
    accept: ITEM_TYPE,
    drop: (item: { id: string }) => updateTask(item.id, { status }),
    collect: (m) => ({ isOver: m.isOver() }),
  });

  return (
    <section
      ref={(node) => {
        drop(node);
      }}
      className={cn(
        "flex flex-col rounded-xl border bg-muted/30 min-h-[300px]",
        isOver && "ring-2 ring-primary"
      )}
    >
      <header className="p-3 border-b font-medium text-sm flex justify-between">
        <span>{label}</span>
        <span className="text-muted-foreground">{tasks.length}</span>
      </header>
      <ul className="flex-1 p-2 space-y-2 overflow-y-auto list-none m-0">
        {tasks.map((t) => (
          <li key={t.id}>
            <DraggableTask task={t} onEdit={onEdit} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function DraggableTask({ task, onEdit }: { task: Task; onEdit: (t: Task) => void }) {
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { id: task.id },
    collect: (m) => ({ isDragging: m.isDragging() }),
  });
  return (
    <article
      ref={(node) => {
        drag(node);
      }}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <TaskCard task={task} onEdit={onEdit} />
    </article>
  );
}

export function KanbanBoard({ tasks, onEdit }: { tasks: Task[]; onEdit: (t: Task) => void }) {
  const filtered = tasks.filter((t) => t.status !== "archivada");
  return (
    <DndProvider backend={HTML5Backend}>
      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            status={col.id}
            label={col.label}
            tasks={filtered.filter((t) => t.status === col.id)}
            onEdit={onEdit}
          />
        ))}
      </div>
    </DndProvider>
  );
}
