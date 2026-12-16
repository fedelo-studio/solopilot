import type { Icon } from "@phosphor-icons/react";
import {
  SunHorizonIcon,
  FoldersIcon,
  ListChecksIcon,
  BellIcon,
  ClockIcon,
  KanbanIcon,
  FileTextIcon,
  UsersIcon,
  FolderSimpleIcon,
  UsersThreeIcon,
  ReceiptIcon,
  CreditCardIcon,
  WalletIcon,
  ChartLineUpIcon,
  BankIcon,
  ChartBarIcon,
  CoinsIcon,
  HandshakeIcon,
} from "@phosphor-icons/react";

/** Single source of truth for Pilote's navigation: rail, sidebar,
 *  command palette and "g x" shortcuts all read from here. */

export interface NavItem {
  label: string;
  href: string;
  icon: Icon;
  /** Second key of the "g x" sequence. */
  shortcut?: string;
}

export interface NavSpace {
  id: "pilote" | "ventes" | "argent";
  label: string;
  icon: Icon;
  items: NavItem[];
}

export const NAV_SPACES: NavSpace[] = [
  {
    id: "pilote",
    label: "Pilote",
    icon: SunHorizonIcon,
    items: [
      { label: "Aujourd’hui", href: "/aujourdhui", icon: SunHorizonIcon, shortcut: "a" },
      { label: "Projets du studio", href: "/studio", icon: FoldersIcon, shortcut: "o" },
      { label: "Rigueur", href: "/rigueur", icon: ListChecksIcon, shortcut: "u" },
      { label: "Alertes", href: "/alertes", icon: BellIcon, shortcut: "l" },
      { label: "Temps", href: "/temps", icon: ClockIcon, shortcut: "t" },
    ],
  },
  {
    id: "ventes",
    label: "Ventes",
    icon: HandshakeIcon,
    items: [
      { label: "Pipeline", href: "/pipeline", icon: KanbanIcon, shortcut: "p" },
      { label: "Devis", href: "/devis", icon: FileTextIcon },
      { label: "Clients", href: "/clients", icon: UsersIcon },
      { label: "Projets clients", href: "/projets", icon: FolderSimpleIcon },
      { label: "Équipe", href: "/equipe", icon: UsersThreeIcon, shortcut: "e" },
    ],
  },
  {
    id: "argent",
    label: "Argent",
    icon: CoinsIcon,
    items: [
      { label: "Vue d’ensemble", href: "/dashboard", icon: CoinsIcon, shortcut: "d" },
      { label: "Factures", href: "/factures", icon: ReceiptIcon, shortcut: "f" },
      { label: "Dépenses", href: "/depenses", icon: CreditCardIcon },
      { label: "Budgets", href: "/budgets", icon: WalletIcon },
      { label: "Trésorerie", href: "/cashflow", icon: ChartLineUpIcon, shortcut: "c" },
      { label: "Comptes", href: "/comptes", icon: BankIcon },
      { label: "Rapports", href: "/rapports", icon: ChartBarIcon, shortcut: "r" },
    ],
  },
];

export const SETTINGS_HREF = "/parametres";
export const HOME_HREF = "/aujourdhui";

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

export function activeSpace(pathname: string): NavSpace {
  return (
    NAV_SPACES.find((s) => s.items.some((i) => isActive(pathname, i.href))) ?? NAV_SPACES[0]
  );
}

/** "g x" → route, built from the items above plus settings. */
export const SHORTCUT_ROUTES: Record<string, string> = Object.fromEntries([
  ...NAV_SPACES.flatMap((s) => s.items)
    .filter((i) => i.shortcut)
    .map((i) => [i.shortcut as string, i.href]),
  ["s", SETTINGS_HREF],
]);
