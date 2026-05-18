"use client";

import { useState } from "react";
import { Plus, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useHabitosStore, getStreak, getLongestStreak, getMonthCompletionRate, useHabitStats } from "@/store/habitosStore";
import { dateKey, getWeekDays } from "@/lib/dateHelpers";
import { useSettingsStore } from "@/store/settingsStore";
import { format } from "date-fns";
import { EmptyState } from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";

export default function HabitosPage() {
  const habits = useHabitosStore((s) => s.habits);
  const addHabit = useHabitosStore((s) => s.addHabit);
  const toggleCompletion = useHabitosStore((s) => s.toggleCompletion);
  const deleteHabit = useHabitosStore((s) => s.deleteHabit);
  const stats = useHabitStats();
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const weekDays = getWeekDays(weekStartsOn);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("✨");
  const [color, setColor] = useState("#6366f1");

  const create = () => {
    if (!name.trim()) return;
    addHabit({ name, icon, frequency: { type: "daily" }, color, category: "general" });
    setName(""); setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Hábitos</h2>
          <p className="text-sm text-muted-foreground">Mejor racha: {stats.bestStreak} días · {stats.completedToday}/{stats.total} hoy</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Nuevo hábito</Button>
      </div>

      {habits.length === 0 ? (
        <EmptyState icon={Flame} title="Sin hábitos" description="Empieza a construir buenos hábitos" actionLabel="Crear hábito" onAction={() => setOpen(true)} />
      ) : (
        <Card>
          <CardHeader><CardTitle className="text-base">Vista semanal</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr>
                  <th className="text-left p-2 text-sm">Hábito</th>
                  {weekDays.map((d) => (
                    <th key={d.toISOString()} className="p-2 text-xs text-muted-foreground w-10">
                      {format(d, "EEEEE")}
                    </th>
                  ))}
                  <th className="p-2 text-xs">Racha</th>
                  <th className="p-2 text-xs">Mes %</th>
                </tr>
              </thead>
              <tbody>
                {habits.map((h) => (
                  <tr key={h.id} className="border-t">
                    <td className="p-2">
                      <span className="flex items-center gap-2">
                        <span>{h.icon}</span>
                        <span className="font-medium text-sm">{h.name}</span>
                      </span>
                    </td>
                    {weekDays.map((d) => {
                      const key = dateKey(d);
                      return (
                        <td key={key} className="p-2 text-center">
                          <Checkbox
                            checked={!!h.completions[key]}
                            onCheckedChange={() => toggleCompletion(h.id, key)}
                          />
                        </td>
                      );
                    })}
                    <td className="p-2 text-center text-sm">🔥 {getStreak(h)}</td>
                    <td className="p-2 text-center text-sm">{getMonthCompletionRate(h)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {habits.map((h) => (
          <Card key={h.id}>
            <CardContent className="p-4">
              <div className="flex justify-between">
                <span className="text-2xl">{h.icon}</span>
                <Button variant="ghost" size="sm" className="text-destructive h-7" onClick={() => deleteHabit(h.id)}>×</Button>
              </div>
              <p className="font-semibold mt-2">{h.name}</p>
              <p className="text-xs text-muted-foreground mt-1">Racha: {getStreak(h)} · Record: {getLongestStreak(h)}</p>
              <div className="flex gap-0.5 mt-3 flex-wrap">
                {Array.from({ length: 28 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (27 - i));
                  const key = dateKey(d);
                  return (
                    <div
                      key={key}
                      title={key}
                      className={cn("h-3 w-3 rounded-sm", h.completions[key] ? "opacity-100" : "opacity-20")}
                      style={{ backgroundColor: h.color }}
                    />
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo hábito</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nombre</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><Label>Emoji</Label><Input value={icon} onChange={(e) => setIcon(e.target.value)} maxLength={2} /></div>
            <div><Label>Color</Label><Input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></div>
            <Button className="w-full" onClick={create}>Crear</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
