"use client";

import { useUIStore } from "@/store/uiStore";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/dateHelpers";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function NotificationsPanel({ open, onClose }: Props) {
  const notifications = useUIStore((s) => s.notifications);
  const markNotificationRead = useUIStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useUIStore((s) => s.markAllNotificationsRead);

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-50"
        aria-label="Cerrar notificaciones"
        onClick={onClose}
      />
      <div
        className="fixed sm:absolute right-2 sm:right-0 left-2 sm:left-auto top-14 sm:top-full z-50 sm:mt-2 w-auto sm:w-80 max-h-[min(24rem,70vh)] overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg"
        role="dialog"
        aria-label="Notificaciones"
      >
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="font-medium text-sm">Notificaciones</span>
          {notifications.length > 0 && (
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={markAllNotificationsRead}>
              Marcar todas
            </Button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {notifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Sin notificaciones</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                className={cn(
                  "w-full rounded-lg p-2 text-left text-sm hover:bg-muted transition-colors",
                  !n.read && "bg-primary/5"
                )}
                onClick={() => markNotificationRead(n.id)}
              >
                <p className="font-medium">{n.title}</p>
                {n.message && <p className="text-muted-foreground text-xs mt-0.5">{n.message}</p>}
                <p className="text-[10px] text-muted-foreground mt-1">
                  {formatDate(n.createdAt, "d MMM, HH:mm")}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}
