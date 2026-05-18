import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Transaction, Budget } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

interface FinanzasStore {
  transactions: Transaction[];
  budgets: Budget[];
  addTransaction: (t: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, partial: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  setBudget: (category: string, limit: number) => void;
  setTransactions: (transactions: Transaction[]) => void;
}

export const useFinanzasStore = create<FinanzasStore>()(
  persist(
    (set) => ({
      transactions: [],
      budgets: [],

      addTransaction: (data) => {
        const t: Transaction = { ...data, id: generateId() };
        set((s) => ({ transactions: [t, ...s.transactions] }));
      },

      updateTransaction: (id, partial) =>
        set((s) => ({
          transactions: s.transactions.map((t) =>
            t.id === id ? { ...t, ...partial } : t
          ),
        })),

      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        })),

      setBudget: (category, limit) =>
        set((s) => {
          const existing = s.budgets.find((b) => b.category === category);
          if (existing) {
            return {
              budgets: s.budgets.map((b) =>
                b.category === category ? { ...b, limit } : b
              ),
            };
          }
          return { budgets: [...s.budgets, { category, limit }] };
        }),

      setTransactions: (transactions) => set({ transactions }),
    }),
    { name: "lifehub-finanzas" }
  )
);

export function useFinanceStats() {
  const transactions = useFinanzasStore((s) => s.transactions);
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const monthTx = transactions.filter((t) =>
    isWithinInterval(parseISO(t.date), { start: monthStart, end: monthEnd })
  );

  const income = monthTx
    .filter((t) => t.type === "ingreso")
    .reduce((s, t) => s + t.amount, 0);
  const expenses = monthTx
    .filter((t) => t.type === "gasto")
    .reduce((s, t) => s + t.amount, 0);

  const totalBalance = transactions.reduce(
    (s, t) => s + (t.type === "ingreso" ? t.amount : -t.amount),
    0
  );

  const byCategory: Record<string, number> = {};
  monthTx
    .filter((t) => t.type === "gasto")
    .forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });

  return { income, expenses, totalBalance, monthBalance: income - expenses, byCategory };
}

export function getMonthlyData(transactions: Transaction[], months = 6) {
  const result: { month: string; ingresos: number; gastos: number }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const label = format(d, "MMM yyyy");
    const tx = transactions.filter((t) =>
      isWithinInterval(parseISO(t.date), { start, end })
    );
    result.push({
      month: label,
      ingresos: tx.filter((t) => t.type === "ingreso").reduce((s, t) => s + t.amount, 0),
      gastos: tx.filter((t) => t.type === "gasto").reduce((s, t) => s + t.amount, 0),
    });
  }
  return result;
}
