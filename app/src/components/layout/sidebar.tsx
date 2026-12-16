"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GearSixIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/shared/brand-mark";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "./theme-toggle";
import { NAV_SPACES, HOME_HREF, SETTINGS_HREF, activeSpace, isActive } from "./nav";

/* Pilote shell, Fedelo Outils pattern:
 *   rail (black in both themes) → spaces
 *   sidebar (on the canvas)     → pages of every space
 *   main panel (card surface)   → the page itself (see app layout). */

const railButton =
  "flex h-10 w-10 items-center justify-center rounded-[12px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-hot";

/** Black rail, desktop only. */
export function Rail() {
  const pathname = usePathname();
  const current = activeSpace(pathname);
  const onSettings = isActive(pathname, SETTINGS_HREF);

  return (
    <aside
      aria-label="Espaces"
      className="sticky top-0 hidden h-screen w-16 shrink-0 flex-col items-center gap-2 self-start bg-rail py-4 text-rail-ink md:flex"
    >
      <Link
        href={HOME_HREF}
        aria-label="Pilote, aujourd’hui"
        className={cn(railButton, "mb-4 text-rail-ink hover:opacity-80")}
      >
        <BrandMark size={22} />
      </Link>

      <nav aria-label="Espaces" className="flex flex-col items-center gap-1.5">
        {NAV_SPACES.map((space) => {
          const Icon = space.icon;
          const active = !onSettings && space.id === current.id;
          return (
            <Tooltip key={space.id}>
              <TooltipTrigger asChild>
                <Link
                  href={space.items[0].href}
                  aria-label={space.label}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    railButton,
                    active
                      ? "bg-rail-active text-rail-ink"
                      : "text-rail-ink-2 hover:bg-rail-active/60 hover:text-rail-ink",
                  )}
                >
                  <Icon size={22} weight="light" aria-hidden />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                {space.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-1.5">
        <ThemeToggle className={cn(railButton, "text-rail-ink-2 hover:bg-rail-active/60 hover:text-rail-ink")} />
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href={SETTINGS_HREF}
              aria-label="Réglages"
              aria-current={onSettings ? "page" : undefined}
              className={cn(
                railButton,
                onSettings
                  ? "bg-rail-active text-rail-ink"
                  : "text-rail-ink-2 hover:bg-rail-active/60 hover:text-rail-ink",
              )}
            >
              <GearSixIcon size={22} weight="light" aria-hidden />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={10}>
            Réglages
          </TooltipContent>
        </Tooltip>
      </div>
    </aside>
  );
}

interface SidebarProps {
  /** desktop = sticky column next to the rail; mobile = content of the sheet. */
  variant?: "desktop" | "mobile";
}

export function Sidebar({ variant = "desktop" }: SidebarProps) {
  const pathname = usePathname();
  const isDesktop = variant === "desktop";

  return (
    <aside
      aria-label="Navigation principale"
      className={cn(
        "flex shrink-0 flex-col",
        isDesktop
          ? "sticky top-0 hidden h-screen w-60 self-start px-3 py-4 md:flex"
          : "h-full w-full bg-card px-3 py-4",
      )}
    >
      <div className="flex h-10 items-center gap-2 px-2.5">
        {!isDesktop && <BrandMark size={18} />}
        <div className="leading-tight">
          <div className="text-sm font-medium">Pilote</div>
          <div className="text-meta text-muted-foreground">Fedelo Studio</div>
        </div>
      </div>

      <nav className="mt-4 flex flex-1 flex-col gap-6 overflow-y-auto scrollbar-thin" aria-label="Pages">
        {NAV_SPACES.map((space) => (
          <div key={space.id}>
            <div className="px-2.5 pb-1.5 text-meta font-medium text-muted-foreground">
              {space.label}
            </div>
            <ul className="space-y-0.5">
              {space.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-sm outline-none transition-colors",
                        "focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "bg-card font-medium text-foreground shadow-card"
                          : "text-ink-2 hover:bg-card/60 hover:text-foreground",
                      )}
                    >
                      <Icon size={20} weight="light" aria-hidden className="shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!isDesktop && (
        <div className="flex items-center gap-1 border-t border-border pt-3">
          <Link
            href={SETTINGS_HREF}
            className="flex h-9 flex-1 items-center gap-2.5 rounded-[10px] px-2.5 text-sm text-ink-2 hover:text-foreground"
          >
            <GearSixIcon size={20} weight="light" aria-hidden />
            Réglages
          </Link>
          <ThemeToggle />
        </div>
      )}
    </aside>
  );
}
