import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

const ZONE = "Europe/Zurich";

/** Today in Zurich as YYYY-MM-DD (the studio's clock, whatever the server's). */
export function todayInZurich(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** "Mercredi 16 décembre, 15:40" in Zurich time. */
export function longNowInZurich(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("fr-CH", {
    timeZone: ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = get("weekday");
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${get("day")} ${get("month")}, ${get("hour")}:${get("minute")}`;
}

/** "15.12" for a deadline. */
export function shortDate(iso: string): string {
  return format(parseISO(iso), "dd.MM", { locale: fr });
}

/** "4 nov." for the journal. */
export function journalDate(iso: string): string {
  return format(parseISO(iso), "d MMM", { locale: fr });
}
