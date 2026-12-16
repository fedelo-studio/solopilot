import { Rail, Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { KeyboardNav } from "@/components/layout/keyboard-nav";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getCompanySettings } from "@/lib/data";

/* Fedelo Outils shell: black rail, sidebar on the grey canvas, and the page
 * in one panel (panel surface, 24 px radius, panel shadow). Cards sit on it. */
export default async function AppShell({ children }: { children: React.ReactNode }) {
  const settings = await getCompanySettings();

  return (
    <TooltipProvider delayDuration={200}>
      <KeyboardNav />
      <div className="flex min-h-screen bg-canvas">
        <Rail />
        <Sidebar />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col md:py-3 md:pr-3">
          <div className="flex min-h-full flex-1 flex-col bg-background md:rounded-panel md:shadow-panel">
            <Topbar companyName={settings.companyName} ownerName={settings.ownerName} />
            <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
