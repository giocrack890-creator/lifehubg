"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { es } from "date-fns/locale/es";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAgendaStore } from "@/store/agendaStore";
import { useTareasStore } from "@/store/tareasStore";
import { dateKey, getWeekDays } from "@/lib/dateHelpers";
import { useSettingsStore } from "@/store/settingsStore";
import { cn } from "@/lib/utils";
export default function AgendaPage() {
  const events = useAgendaStore((s) => s.events);
  const addEvent = useAgendaStore((s) => s.addEvent);
  const deleteEvent = useAgendaStore((s) => s.deleteEvent);
  const tasks = useTareasStore((s) => s.tasks);
  const [month, setMonth] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(dateKey(new Date()));
  const [startTime, setStartTime] = useState("09:00");
  const [view, setView] = useState("mes");
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const weekDays = getWeekDays(weekStartsOn);

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const tasksWithDate = tasks.filter((t) => t.dueDate);

  const create = () => {
    if (!title.trim()) return;
    addEvent({ title, date, startTime, category: "personal", color: "#6366f1", recurrence: "none" });
    setTitle(""); setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold">Agenda</h2>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Evento</Button>
      </div>

      <Tabs value={view} onValueChange={setView}>
        <TabsList>
          <TabsTrigger value="mes">Mes</TabsTrigger>
          <TabsTrigger value="semana">Semana</TabsTrigger>
          <TabsTrigger value="dia">Día</TabsTrigger>
        </TabsList>
        <TabsContent value="mes" className="mt-4">
          <div className="flex justify-between mb-4">
            <Button variant="outline" size="sm" onClick={() => setMonth(subMonths(month, 1))}>←</Button>
            <span className="font-medium capitalize">{format(month, "MMMM yyyy", { locale: es })}</span>
            <Button variant="outline" size="sm" onClick={() => setMonth(addMonths(month, 1))}>→</Button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {["L","M","X","J","V","S","D"].map((d) => <div key={d} className="text-center text-xs text-muted-foreground p-1">{d}</div>)}
            {days.map((day) => {
              const dk = dateKey(day);
              const dayEvents = events.filter((e) => e.date === dk);
              const dayTasks = tasksWithDate.filter((t) => t.dueDate === dk);
              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => { setDate(dk); setOpen(true); }}
                  className={cn("min-h-[90px] rounded-lg border p-1 text-left text-xs hover:bg-muted/50", !isSameMonth(day, month) && "opacity-40", isSameDay(day, new Date()) && "ring-2 ring-primary")}
                >
                  <span className="font-medium">{format(day, "d")}</span>
                  {dayEvents.map((e) => (
                    <div key={e.id} className="truncate rounded px-1 mt-0.5 text-white" style={{ backgroundColor: e.color }}>{e.title}</div>
                  ))}
                  {dayTasks.map((t) => (
                    <div key={t.id} className="truncate rounded px-1 mt-0.5 bg-amber-500/20 text-amber-700 dark:text-amber-300">📋 {t.title}</div>
                  ))}
                </button>
              );
            })}
          </div>
        </TabsContent>
        <TabsContent value="dia" className="mt-4">
          <Card>
            <CardContent className="p-4 space-y-2">
              {events.filter((e) => e.date === dateKey(new Date())).map((e) => (
                <div key={e.id} className="flex justify-between items-center border-b pb-2">
                  <span><strong>{e.startTime}</strong> — {e.title}</span>
                  <Button variant="ghost" size="sm" onClick={() => deleteEvent(e.id)}>×</Button>
                </div>
              ))}
              {events.filter((e) => e.date === dateKey(new Date())).length === 0 && (
                <p className="text-muted-foreground text-sm">Sin eventos hoy</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="semana" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-7">
            {weekDays.map((day) => {
              const dk = dateKey(day);
              const dayEvents = events.filter((e) => e.date === dk);
              const dayTasks = tasksWithDate.filter((t) => t.dueDate === dk);
              return (
                <Card key={dk} className={cn(isSameDay(day, new Date()) && "ring-2 ring-primary")}>
                  <CardContent className="p-2 space-y-1">
                    <p className="text-xs font-medium capitalize">{format(day, "EEE d", { locale: es })}</p>
                    {dayEvents.map((e) => (
                      <div key={e.id} className="text-xs truncate rounded px-1 py-0.5 text-white" style={{ backgroundColor: e.color }}>
                        {e.startTime ? `${e.startTime} ` : ""}{e.title}
                      </div>
                    ))}
                    {dayTasks.map((t) => (
                      <p key={t.id} className="text-xs truncate text-amber-700 dark:text-amber-300">📋 {t.title}</p>
                    ))}
                    {dayEvents.length === 0 && dayTasks.length === 0 && (
                      <p className="text-[10px] text-muted-foreground">—</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo evento</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Título</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div><Label>Fecha</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div><Label>Hora</Label><Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} /></div>
            <Button className="w-full" onClick={create}>Crear</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
