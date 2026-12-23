import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { ArrowRight, Clock, Layers, Sparkles, Zap } from "lucide-react";
import { AiDisclaimer } from "@/components/ai-disclaimer";
import { Achievements, DailyMotivation, NameEditor } from "@/components/gamification-panels";
import { useActivity } from "@/hooks/use-activity";
import { useGamification } from "@/hooks/use-gamification";
import { greetingFor } from "@/lib/gamification";
import { TOOLS, toolById } from "@/lib/tools";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WorkFlow AI – Workplace Productivity Assistant" },
      { name: "description", content: "Your AI workspace: write emails, summarise meetings, plan tasks, research topics and chat with an assistant." },
      { property: "og:title", content: "WorkFlow AI – Workplace Productivity Assistant" },
      { property: "og:description", content: "Your AI workspace: write emails, summarise meetings, plan tasks, research topics and chat with an assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function timeAgo(at: number) {
  const mins = Math.floor((Date.now() - at) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)} h ago`;
}

function formatMinutes(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

function Dashboard() {
  const { items } = useActivity();
  const { state, ready } = useGamification();
  const hydrated = useHydrated();
  const greeting = hydrated ? greetingFor(new Date().getHours()) : null;
  const name = ready ? state.name : "";
  const counts = TOOLS.map((t) => ({
    tool: t,
    count: items.filter((i) => i.tool === t.id).length,
  }));
  const total = items.length;
  const saved = counts.reduce((sum, c) => sum + c.count * c.tool.minutesSaved, 0);
  const used = counts.filter((c) => c.count > 0).length;
  const max = Math.max(1, ...counts.map((c) => c.count));

  const stats = [
    { label: "Items created today", value: String(total), icon: Sparkles },
    { label: "Estimated time saved", value: formatMinutes(saved), icon: Clock },
    { label: "Tools used", value: `${used} of ${TOOLS.length}`, icon: Layers },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-card sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-20 size-64 rounded-full bg-primary-foreground/10"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 right-24 size-48 rounded-full bg-primary-foreground/10"
        />
        <div className="relative max-w-2xl">
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium">
            <Zap className="size-3.5" /> Workplace Productivity Assistant
          </p>
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            {name && greeting ? `${greeting}, ${name}!` : "Welcome to WorkFlow AI"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
            {name ? "Welcome back to WorkFlow AI. " : greeting ? `${greeting}! ` : ""}Save time on the busywork. Draft emails, summarise meetings, plan your week, research a
            topic or just ask a question.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              to="/email"
              className="inline-flex items-center gap-2 rounded-lg bg-primary-foreground px-4 py-2 text-sm font-semibold text-primary transition-transform hover:-translate-y-0.5"
            >
              Write an email <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 rounded-lg border border-primary-foreground/40 px-4 py-2 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              Ask the assistant
            </Link>
          </div>
          <NameEditor />
        </div>
      </section>

      <DailyMotivation />

      <section aria-labelledby="overview-heading" className="space-y-3">
        <h2 id="overview-heading" className="text-lg font-bold">
          Daily productivity overview
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <s.icon className="size-4" />
                </span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>
      </section>

      <Achievements />

      <section aria-labelledby="tools-heading" className="space-y-3">
        <h2 id="tools-heading" className="text-lg font-bold">
          Your productivity tools
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.id}
              to={tool.to}
              className="group flex flex-col rounded-xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/50"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <tool.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold">{tool.title}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">
                {tool.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Open tool
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="activity-heading" className="rounded-xl border bg-card shadow-card">
          <h2 id="activity-heading" className="border-b px-5 py-4 text-lg font-bold">
            Recent activity
          </h2>
          {items.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              Nothing yet. Everything you create in this visit will show up here.
            </p>
          ) : (
            <ul className="divide-y">
              {items.slice(0, 8).map((item) => {
                const tool = toolById(item.tool);
                return (
                  <li key={item.id}>
                    <Link
                      to={tool.to}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 transition-colors hover:bg-muted"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <tool.icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{item.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {tool.short}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {timeAgo(item.at)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="usage-heading" className="rounded-xl border bg-card p-5 shadow-card">
          <h2 id="usage-heading" className="text-lg font-bold">
            Usage by tool
          </h2>
          <ul className="mt-4 space-y-4">
            {counts.map(({ tool, count }) => (
              <li key={tool.id}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{tool.short}</span>
                  <span className="shrink-0 font-semibold">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-primary transition-all"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <AiDisclaimer />
    </div>
  );
}
