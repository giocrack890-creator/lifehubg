"use client";

import { useState } from "react";
import { Plus, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFinanzasStore, useFinanceStats, getMonthlyData } from "@/store/finanzasStore";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useSettingsStore } from "@/store/settingsStore";
import { FINANCE_CATEGORIES } from "@/lib/constants";
import dynamic from "next/dynamic";
import { dateKey } from "@/lib/dateHelpers";
import type { TransactionType, AccountType } from "@/lib/types";

const FinanceCharts = dynamic(
  () =>
    import("@/components/features/finanzas/FinanceCharts").then((m) => ({
      default: m.FinanceCharts,
    })),
  { ssr: false, loading: () => <p className="text-sm text-muted-foreground">Cargando gráficos...</p> }
);

export default function FinanzasPage() {
  const transactions = useFinanzasStore((s) => s.transactions ?? []);
  const addTransaction = useFinanzasStore((s) => s.addTransaction);
  const deleteTransaction = useFinanzasStore((s) => s.deleteTransaction);
  const stats = useFinanceStats();
  const currency = useSettingsStore((s) => s.settings.currency);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<TransactionType>("gasto");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("comida");
  const [description, setDescription] = useState("");
  const [account] = useState<AccountType>("banco");

  const pieData = Object.entries(stats.byCategory).map(([name, value]) => ({ name, value }));
  const barData = getMonthlyData(transactions);

  const fmt = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency }).format(n);

  const create = () => {
    const value = parseFloat(amount);
    if (!description.trim() || !amount || Number.isNaN(value) || value <= 0) {
      toast.error("Ingresá un monto y descripción válidos");
      return;
    }
    addTransaction({ type, amount: value, category, description: description.trim(), date: dateKey(new Date()), account });
    setAmount(""); setDescription(""); setOpen(false);
    toast.success("Movimiento guardado");
  };

  const exportCsv = () => {
    const header = "tipo,monto,categoria,descripcion,fecha,cuenta\n";
    const rows = transactions.map((t) => `${t.type},${t.amount},${t.category},${t.description},${t.date},${t.account}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "lifehub-finanzas.csv"; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold">Finanzas</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> CSV</Button>
          <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Movimiento</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Balance total</p><p className="text-2xl font-bold">{fmt(stats.totalBalance)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Este mes</p><p className="text-2xl font-bold">{fmt(stats.monthBalance)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Gastos mes</p><p className="text-2xl font-bold text-red-500">{fmt(stats.expenses)}</p></CardContent></Card>
      </div>

      <FinanceCharts pieData={pieData} barData={barData} fmt={fmt} />

      <Card>
        <CardHeader><CardTitle className="text-base">Movimientos</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Sin movimientos aún</p>
          ) : (
            transactions.map((t) => (
              <div key={t.id} className="flex justify-between items-center gap-2 border-b pb-2 text-sm">
                <span className="min-w-0 truncate">
                  {t.description} <span className="text-muted-foreground">· {t.category}</span>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={t.type === "ingreso" ? "text-green-600" : "text-red-500"}>
                    {t.type === "ingreso" ? "+" : "-"}{fmt(t.amount)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive"
                    aria-label="Eliminar movimiento"
                    onClick={() => {
                      deleteTransaction(t.id);
                      toast.success("Movimiento eliminado");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo movimiento</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ingreso">Ingreso</SelectItem>
                <SelectItem value="gasto">Gasto</SelectItem>
              </SelectContent>
            </Select>
            <Input type="number" placeholder="Monto" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Input placeholder="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FINANCE_CATEGORIES.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button className="w-full" onClick={create}>Guardar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
