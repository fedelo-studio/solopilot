import { Badge } from "@/components/ui/badge";
import type { StudioStatus } from "@/lib/pilotage";

const VARIANT: Record<StudioStatus, "confirmed" | "default" | "warning" | "danger"> = {
  "En cours": "confirmed",
  Récurrent: "default",
  "En veille": "warning",
  Livré: "default",
  Refusé: "danger",
};

/** Status pill in sentence case (never capitals, studio rule). */
export function StudioStatusPill({ status }: { status: StudioStatus }) {
  return <Badge variant={VARIANT[status]}>{status}</Badge>;
}

/** The one orange pill of a zone: "à toi d'agir". */
export function ActionPill({ children = "À toi" }: { children?: React.ReactNode }) {
  return <Badge variant="hot">{children}</Badge>;
}
