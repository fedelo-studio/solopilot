"use client";

import { useEffect, useState } from "react";
import {
  BellIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  CaretDownIcon,
  SignOutIcon,
  GearSixIcon,
  QuestionIcon,
} from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { NAV_SPACES, isActive, SETTINGS_HREF } from "./nav";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MobileNav } from "./mobile-nav";
import { CommandPalette } from "./command-palette";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopbarProps {
  companyName: string;
  ownerName: string;
}

export function Topbar({ companyName, ownerName }: TopbarProps) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pathname = usePathname();
  const crumb = (() => {
    if (isActive(pathname, SETTINGS_HREF)) return { space: "Réglages", page: "" };
    for (const space of NAV_SPACES) {
      const item = space.items.find((i) => isActive(pathname, i.href));
      if (item) return { space: space.label, page: item.label };
    }
    return null;
  })();
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    }
  }, []);

  // Global Cmd+K / Ctrl+K — opens the palette from anywhere in the app shell.
  // Also handles `?` to navigate to /aide (Raycast-style).
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (
        e.key === "?" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        e.preventDefault();
        window.location.assign("/aide");
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const initials = ownerName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="flex h-16 items-center gap-3 border-b border-border px-4 md:px-6">
        <MobileNav />

        {crumb ? (
          <nav aria-label="Fil d’Ariane" className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex">
            <span className="text-muted-foreground">{crumb.space}</span>
            {crumb.page ? (
              <>
                <span aria-hidden className="text-muted-foreground">/</span>
                <span className="truncate font-medium">{crumb.page}</span>
              </>
            ) : null}
          </nav>
        ) : null}

        {/* Search trigger — opens command palette. Mimics the Input primitive's
            visual rest state so the topbar reads as "ready to type". */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="group inline-flex h-9 flex-1 items-center gap-2 rounded-[10px] bg-muted px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:ml-auto md:max-w-xs"
          aria-label="Rechercher (⌘K)"
        >
          <MagnifyingGlassIcon size={18} weight="light" aria-hidden />
          <span className="flex-1 text-left">Chercher</span>
          <kbd className="kbd hidden sm:inline-flex">
            <span aria-hidden>{isMac ? "⌘" : "Ctrl"}</span>
            <span>K</span>
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button variant="ghost" size="sm" className="hidden gap-2 sm:inline-flex" asChild>
            <Link href="/factures/nouvelle">
              <PlusIcon size={18} weight="light" aria-hidden />
              <span className="hidden lg:inline">Nouvelle facture</span>
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Alertes">
            <Link href="/alertes">
              <BellIcon size={20} weight="light" aria-hidden />
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Compte de ${ownerName}`}
                className="ml-2 flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
              >
                <Avatar className="h-7 w-7">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="hidden text-right leading-tight sm:block">
                  <div className="text-xs font-medium">{companyName}</div>
                  <div className="text-meta text-muted-foreground">{ownerName}</div>
                </div>
                <CaretDownIcon size={14} weight="light" className="text-muted-foreground" aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>{companyName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/parametres">
                  <GearSixIcon size={16} weight="light" aria-hidden />
                  Réglages
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/aide">
                  <QuestionIcon size={16} weight="light" aria-hidden />
                  Aide & raccourcis
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/login">
                  <SignOutIcon size={16} weight="light" aria-hidden />
                  Se déconnecter
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
