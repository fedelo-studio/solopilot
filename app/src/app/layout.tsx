import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/layout/theme-provider";
import "./globals.css";

/**
 * Strawford, seule police du studio. Trois graisses : Light 300 pour lire
 * et pour les grands chiffres, Regular 400 pour opérer, Medium 500 au
 * maximum. Jamais d'italique ni de gras.
 */
const strawford = localFont({
  src: [
    { path: "../../public/fonts/strawford-light-webfont.woff2", weight: "300", style: "normal" },
    { path: "../../public/fonts/strawford-regular-webfont.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/strawford-medium-webfont.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-strawford",
  display: "swap",
  fallback: ["-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Pilote · Fedelo Studio",
  description:
    "L'outil de pilotage de Fedelo Studio : la journée, les projets, les ventes et l'argent au même endroit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={strawford.variable}
    >
      <body className="bg-background font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
