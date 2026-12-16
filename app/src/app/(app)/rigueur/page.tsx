import Link from "next/link";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/shared/page-header";
import { ActionPill } from "@/components/pilotage/status-pill";
import { getExpenses, getLastJournalDates, getStudioProjects } from "@/lib/data";
import { shortDate, todayInZurich } from "@/lib/pilotage/dates";
import { RITUALS, RULES, SINGLE_SOURCES, runRigueur } from "@/lib/pilotage/rigueur";

export const metadata = { title: "Rigueur · Pilote" };
export const dynamic = "force-dynamic";

export default async function RigueurPage() {
  const [projects, lastJournal, expenses] = await Promise.all([
    getStudioProjects(),
    getLastJournalDates(),
    getExpenses(),
  ]);
  const checks = runRigueur({
    projects,
    lastJournal,
    unclassifiedExpenses: expenses.filter((e) => e.usage === "a_verifier").length,
    today: todayInZurich(),
  });
  const failing = checks.filter((c) => !c.ok);
  const passing = checks.filter((c) => c.ok);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Pilote"
        title="Rigueur"
        description={
          failing.length === 0
            ? "Tout est tenu. Les règles du studio, vérifiées sur les données du jour."
            : `${failing.length} ${failing.length > 1 ? "points" : "point"} à trancher sur ${checks.length}. Les règles du studio, vérifiées sur les données du jour.`
        }
        className="mb-0"
      />

      {failing.length > 0 ? (
        <section aria-labelledby="a-trancher" className="space-y-3">
          <h2 id="a-trancher" className="text-base font-medium">À trancher</h2>
          <ul className="grid items-start gap-4 lg:grid-cols-2">
            {failing.map((c, i) => (
              <li key={c.id} data-surface="card" className="surface-card rounded-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-medium">{c.title}</h3>
                    <p className="mt-0.5 text-sm">{c.result}</p>
                  </div>
                  {i === 0 ? <ActionPill /> : null}
                </div>
                <p className="mt-2 text-meta text-muted-foreground">{c.rule}</p>
                {c.items.length > 0 ? (
                  <ul className="mt-3 divide-y divide-border">
                    {c.items.map((item) => (
                      <li key={item.href + item.label} className="flex items-baseline justify-between gap-4 py-2 text-sm">
                        <Link
                          href={item.href}
                          className="min-w-0 truncate outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.label}
                        </Link>
                        {item.note ? (
                          <span className="shrink-0 tabular-nums text-muted-foreground">{shortDate(item.note)}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {passing.length > 0 ? (
        <section aria-labelledby="tenu" className="space-y-3">
          <h2 id="tenu" className="text-base font-medium">Tenu</h2>
          <ul className="rounded-card bg-muted/50 px-5">
            {passing.map((c) => (
              <li key={c.id} className="flex items-start gap-3 border-b border-border py-3 text-sm last:border-b-0">
                <CheckIcon size={18} weight="light" aria-hidden className="mt-0.5 shrink-0 text-ink-2" />
                <div className="min-w-0">
                  <span className="font-medium">{c.title}</span>
                  <span className="text-ink-2"> : {c.result.charAt(0).toLowerCase() + c.result.slice(1)}.</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="regles" className="space-y-3">
        <h2 id="regles" className="text-base font-medium">Les cinq règles</h2>
        <ol className="grid gap-4 md:grid-cols-2">
          {RULES.map((r, i) => (
            <li key={r.title} className="grid grid-cols-[2rem_1fr] gap-2 text-sm">
              <span className="tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-medium">{r.title}</p>
                <p className="text-ink-2">{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="sources" className="space-y-3">
          <h2 id="sources" className="text-base font-medium">Une info, un seul endroit</h2>
          <dl className="divide-y divide-border text-sm">
            {SINGLE_SOURCES.map((s) => (
              <div key={s.question} className="py-3">
                <dt className="text-ink-2">{s.question}</dt>
                <dd className="mt-0.5 font-medium">{s.place}</dd>
                <dd className="text-meta text-muted-foreground">Mis à jour par : {s.by.charAt(0).toLowerCase() + s.by.slice(1)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="rituels" className="space-y-3">
          <h2 id="rituels" className="text-base font-medium">Les rituels</h2>
          <dl className="divide-y divide-border text-sm">
            {RITUALS.map((r) => (
              <div key={r.when} className="py-3">
                <dt className="font-medium">{r.when}</dt>
                <dd className="mt-0.5 text-ink-2">{r.what}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
