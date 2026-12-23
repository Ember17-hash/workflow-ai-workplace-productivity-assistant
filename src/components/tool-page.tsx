import type { ReactNode } from "react";
import { AiDisclaimer } from "@/components/ai-disclaimer";
import { toolById, type ToolId } from "@/lib/tools";

/** Shared page frame for the AI tools: heading, input column, output column, disclaimer. */
export function ToolPage({
  tool,
  input,
  output,
}: {
  tool: ToolId;
  input: ReactNode;
  output: ReactNode;
}) {
  const t = toolById(tool);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-card">
          <t.icon className="size-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
          <p className="text-sm text-muted-foreground">{t.description}</p>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section aria-label="Input" className="rounded-xl border bg-card p-5 shadow-card">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Input
          </h2>
          {input}
        </section>
        <div className="min-w-0 space-y-3">
          {output}
          <AiDisclaimer />
        </div>
      </div>
    </div>
  );
}
