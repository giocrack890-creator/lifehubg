"use client";

import { useState } from "react";
import { Plus, Target, PartyPopper, Trash2 } from "lucide-react";
import { fireConfetti } from "@/lib/confetti";
import { useUIStore } from "@/store/uiStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useMetasStore, getGoalProgress } from "@/store/metasStore";
import type { Goal, GoalMeasurement } from "@/lib/types";
import { EmptyState } from "@/components/shared/EmptyState";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const CATEGORIES = ["personal", "profesional", "salud", "financiero", "aprendizaje"];

export default function MetasPage() {
  const goals = useMetasStore((s) => s.goals);
  const addGoal = useMetasStore((s) => s.addGoal);
  const toggleMilestone = useMetasStore((s) => s.toggleMilestone);
  const completeGoal = useMetasStore((s) => s.completeGoal);
  const deleteGoal = useMetasStore((s) => s.deleteGoal);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("personal");
  const [measureType, setMeasureType] = useState<"binary" | "numeric" | "percentage">("percentage");
  const [target, setTarget] = useState(100);
  const [filter, setFilter] = useState("all");

  const filtered = goals.filter((g) => filter === "all" || g.category === filter);
  const completed = goals.filter((g) => g.status === "completada");

  const create = () => {
    if (!title.trim()) return;
    let measurement: GoalMeasurement;
    if (measureType === "binary") measurement = { type: "binary" };
    else if (measureType === "numeric") measurement = { type: "numeric", target, current: 0 };
    else measurement = { type: "percentage", current: 0 };
    addGoal({ title, category, measurement, status: "activa", milestones: [] });
    setTitle(""); setOpen(false);
  };

  const addNotification = useUIStore((s) => s.addNotification);

  const handleComplete = (g: Goal) => {
    completeGoal(g.id);
    fireConfetti({ particleCount: 150, origin: { y: 0.6 } });
    addNotification({ title: "Meta completada", message: g.title, type: "meta" });
    toast.success("¡Meta completada!");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div>
          <h2 className="text-2xl font-bold">Metas</h2>
          <p className="text-sm text-muted-foreground">{completed.length} completadas histórico</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Nueva meta</Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>Todas</Button>
        {CATEGORIES.map((c) => (
          <Button key={c} variant={filter === c ? "default" : "outline"} size="sm" onClick={() => setFilter(c)} className="capitalize">{c}</Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Target} title="Sin metas" description="Define tus objetivos" actionLabel="Nueva meta" onAction={() => setOpen(true)} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((g) => (
            <Card key={g.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-base">{g.title}</CardTitle>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="capitalize">{g.status}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      aria-label="Eliminar meta"
                      onClick={() => {
                        if (confirm("¿Eliminar esta meta?")) deleteGoal(g.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Progreso</span>
                  <span>{getGoalProgress(g)}%</span>
                </div>
                <Progress value={getGoalProgress(g)} />
                {g.milestones.length > 0 && (
                  <div className="space-y-1">
                    {g.milestones.map((m) => (
                      <label key={m.id} className="flex items-center gap-2 text-sm">
                        <Checkbox checked={m.completed} onCheckedChange={() => toggleMilestone(g.id, m.id)} />
                        <span className={m.completed ? "line-through text-muted-foreground" : ""}>{m.title}</span>
                      </label>
                    ))}
                  </div>
                )}
                {g.status === "activa" && (
                  <Button size="sm" className="w-full" onClick={() => handleComplete(g)}>
                    <PartyPopper className="h-4 w-4 mr-1" /> Completar meta
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nueva meta</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Título</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={measureType} onValueChange={(v) => setMeasureType(v as typeof measureType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="binary">Sí / No</SelectItem>
                <SelectItem value="numeric">Numérico</SelectItem>
                <SelectItem value="percentage">Porcentaje</SelectItem>
              </SelectContent>
            </Select>
            {measureType === "numeric" && <Input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} placeholder="Objetivo" />}
            <Button className="w-full" onClick={create}>Crear</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
