import { Badge } from "@/components/ui/badge";
import { getAreaColor } from "@/store/settingsStore";
import type { Area } from "@/lib/types";
import { AREAS } from "@/lib/constants";

export function AreaBadge({ area }: { area: Area }) {
  const label = AREAS.find((a) => a.id === area)?.label ?? area;
  const color = getAreaColor(area);
  return (
    <Badge
      variant="outline"
      className="border-0 font-normal"
      style={{ backgroundColor: `${color}20`, color }}
    >
      {label}
    </Badge>
  );
}
