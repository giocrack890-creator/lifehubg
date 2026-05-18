"use client";

import { Suspense, useMemo, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, List, Columns, Calendar, Archive, CheckCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTareasStore, useTaskStats } from "@/store/tareasStore";
import { TaskFormDialog } from "@/components/features/tareas/TaskFormDialog";
import { TaskCard } from "@/components/features/tareas/TaskCard";
import dynamic from "next/dynamic";

const KanbanBoard = dynamic(
  () =>
    import("@/components/features/tareas/KanbanBoard").then((m) => ({
      default: m.KanbanBoard,
    })),
  { ssr: false, loading: () => <p className="text-sm text-muted-foreground p-4">Cargando tablero...</p> }
);
import { EmptyState } from "@/components/shared/EmptyState";
import type { Task } from "@/lib/types";
import { AREAS } from "@/lib/constants";
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isSameDay, parseISO,
} from "date-fns";
import { es } from "date-fns/locale/es";
import { cn } from "@/lib/utils";

type SortKey = "dueDate" | "priority" | "createdAt";
const priorityOrder = { alta: 0, media: 1, baja: 2 };

function TareasPageContent() {
  const tasks = useTareasStore((s) => s.tasks);
  const selectedIds = useTareasStore((s) => s.selectedIds);
  const bulkUpdateStatus = useTareasStore((s) => s.bulkUpdateStatus);
  const bulkArchive = useTareasStore((s) => s.bulkArchive);
  const deleteTasks = useTareasStore((s) => s.deleteTasks);
  const clearSelection = useTareasStore((s) => s.clearSelection);
  const stats = useTaskStats();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("dueDate");
  const [selectMode, setSelectMode] = useState(false);
  const [calMonth, setCalMonth] = useState(new Date());
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setFormOpen(true);
      router.replace("/tareas");
    }
  }, [searchParams, router]);

  useEffect(() => {
    const handler = () => setFormOpen(true);
    window.addEventListener("lifehub:new-task", handler);
    return () => window.removeEventListener("lifehub:new-task", handler);
  }, []);

  const filtered = useMemo(() => {
    const list = tasks.filter((t) => {
      if (statusFilter === "active" && (t.status === "archivada")) return false;
      if (statusFilter !== "all" && statusFilter !== "active" && t.status !== statusFilter) return false;
      if (areaFilter !== "all" && t.area !== areaFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    list.sort((a, b) => {
      if (sort === "priority") return priorityOrder[a.priority] - priorityOrder[b.priority];
      if (sort === "dueDate") {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
    return list;
  }, [tasks, search, areaFilter, statusFilter, priorityFilter, sort]);

  const openEdit = (t: Task) => { setEditing(t); setFormOpen(true); };
  const openNew = () => { setEditing(null); setFormOpen(true); };

  const monthDays = eachDayOfInterval({
    start: startOfMonth(calMonth),
    end: endOfMonth(calMonth),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Tareas</h2>
          <p className="text-sm text-muted-foreground">
            {stats.completedToday} completadas hoy · {stats.completedThisWeek} esta semana
          </p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-1" /> Nueva tarea</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
        <Select value={areaFilter} onValueChange={setAreaFilter}>
          <SelectTrigger className="w-[130px]"><SelectValue placeholder="Área" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {AREAS.map((a) => <SelectItem key={a.id} value={a.id}>{a.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Activas</SelectItem>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="en_progreso">En progreso</SelectItem>
            <SelectItem value="completada">Completada</SelectItem>
            <SelectItem value="archivada">Archivada</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-[120px]"><SelectValue placeholder="Prioridad" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
            <SelectItem value="media">Media</SelectItem>
            <SelectItem value="baja">Baja</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="dueDate">Por fecha</SelectItem>
            <SelectItem value="priority">Por prioridad</SelectItem>
            <SelectItem value="createdAt">Por creación</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => { setSelectMode(!selectMode); clearSelection(); }}>
          {selectMode ? "Cancelar" : "Seleccionar"}
        </Button>
      </div>

      {selectMode && selectedIds.length > 0 && (
        <div className="flex gap-2 p-2 rounded-lg bg-muted">
          <span className="text-sm self-center">{selectedIds.length} seleccionadas</span>
          <Button size="sm" variant="secondary" onClick={() => bulkUpdateStatus(selectedIds, "completada")}>
            <CheckCheck className="h-4 w-4" /> Completar
          </Button>
          <Button size="sm" variant="secondary" onClick={() => bulkArchive(selectedIds)}>
            <Archive className="h-4 w-4" /> Archivar
          </Button>
          <Button size="sm" variant="destructive" onClick={() => deleteTasks(selectedIds)}>
            <Trash2 className="h-4 w-4" /> Borrar
          </Button>
        </div>
      )}

      <Tabs defaultValue="lista">
        <TabsList>
          <TabsTrigger value="lista"><List className="h-4 w-4 mr-1" />Lista</TabsTrigger>
          <TabsTrigger value="kanban"><Columns className="h-4 w-4 mr-1" />Kanban</TabsTrigger>
          <TabsTrigger value="calendario"><Calendar className="h-4 w-4 mr-1" />Calendario</TabsTrigger>
        </TabsList>
        <TabsContent value="lista" className="space-y-2 mt-4">
          {filtered.length === 0 ? (
            <EmptyState icon={List} title="Sin tareas" description="Crea tu primera tarea" actionLabel="Nueva tarea" onAction={openNew} />
          ) : (
            filtered.map((t) => <TaskCard key={t.id} task={t} onEdit={openEdit} selectable={selectMode} />)
          )}
        </TabsContent>
        <TabsContent value="kanban" className="mt-4">
          <KanbanBoard tasks={filtered} onEdit={openEdit} />
        </TabsContent>
        <TabsContent value="calendario" className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1))}>←</Button>
            <span className="font-medium capitalize">{format(calMonth, "MMMM yyyy", { locale: es })}</span>
            <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1))}>→</Button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((day) => {
              const dayTasks = filtered.filter((t) => t.dueDate && isSameDay(parseISO(t.dueDate), day));
              return (
                <div key={day.toISOString()} className={cn("min-h-[80px] rounded-lg border p-1 text-xs", !isSameMonth(day, calMonth) && "opacity-40")}>
                  <span className={cn("font-medium", isSameDay(day, new Date()) && "text-primary")}>{format(day, "d")}</span>
                  {dayTasks.map((t) => (
                    <button key={t.id} type="button" onClick={() => openEdit(t)} className="block w-full truncate rounded bg-primary/10 px-1 mt-0.5 text-left hover:bg-primary/20">
                      {t.title}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editing} />
    </div>
  );
}

export default function TareasPage() {
  return (
    <Suspense fallback={<div className="p-6 text-muted-foreground">Cargando tareas...</div>}>
      <TareasPageContent />
    </Suspense>
  );
}
