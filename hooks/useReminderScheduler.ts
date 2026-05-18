"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useRecordatoriosStore } from "@/store/recordatoriosStore";
import { useUIStore } from "@/store/uiStore";
import { isReminderDue } from "@/lib/reminders/scheduler";

function showBrowserNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification(title, { body, icon: "/favicon.ico" });
  } catch {
    /* ignore */
  }
}

export function useReminderScheduler() {
  const reminders = useRecordatoriosStore((s) => s.reminders);
  const markNotified = useRecordatoriosStore((s) => s.markNotified);
  const rescheduleRecurring = useRecordatoriosStore((s) => s.rescheduleRecurring);
  const completeReminder = useRecordatoriosStore((s) => s.completeReminder);
  const addNotification = useUIStore((s) => s.addNotification);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      for (const r of reminders) {
        if (!isReminderDue(r, now)) continue;

        const message = r.notes?.trim() || "Es hora de tu recordatorio";
        addNotification({
          type: "recordatorio",
          title: r.title,
          message,
          link: "/recordatorios",
        });
        showBrowserNotification(r.title, message);
        toast.info(r.title, { description: message, duration: 8000 });

        markNotified(r.id);
        if (r.recurrence === "none") {
          completeReminder(r.id);
        } else {
          rescheduleRecurring(r.id);
        }
      }
    };

    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [
    reminders,
    addNotification,
    markNotified,
    rescheduleRecurring,
    completeReminder,
  ]);
}
