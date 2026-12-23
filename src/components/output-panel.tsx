import { useEffect, useState } from "react";
import { AlertCircle, Check, Copy, Eye, Loader2, Pencil, Sparkles, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/markdown";
import type { AiStatus } from "@/hooks/use-ai-stream";

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
    return true;
  } catch {
    toast.error("Couldn't copy. Select the text and copy it manually.");
    return false;
  }
}

type Props = {
  text: string;
  onChange: (text: string) => void;
  status: AiStatus;
  error: string | null;
  onStop: () => void;
  onRetry?: () => void;
  emptyHint: string;
  /** "edit" opens the result as editable plain text; "preview" as formatted text. */
  defaultView?: "preview" | "edit";
};

export function OutputPanel({
  text,
  onChange,
  status,
  error,
  onStop,
  onRetry,
  emptyHint,
  defaultView = "preview",
}: Props) {
  const [view, setView] = useState<"preview" | "edit">(defaultView);
  const [copied, setCopied] = useState(false);
  const loading = status === "loading";
  const plain = defaultView === "edit";

  useEffect(() => {
    if (loading) setView(defaultView);
  }, [loading, defaultView]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  const editing = view === "edit" && !loading;

  return (
    <section aria-label="Output" className="rounded-xl border bg-card shadow-card">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b px-5 py-3">
        <h2 className="flex min-w-0 items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <span className="truncate">Output</span>
          {loading && (
            <span
              role="status"
              className="flex items-center gap-1.5 normal-case tracking-normal text-primary"
            >
              <Loader2 className="size-3.5 animate-spin" /> Generating…
            </span>
          )}
        </h2>
        <div className="flex shrink-0 items-center gap-1.5">
          {loading ? (
            <Button size="sm" variant="outline" onClick={onStop}>
              <Square className="size-3.5" /> Stop
            </Button>
          ) : (
            text && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setView(editing ? "preview" : "edit")}
                >
                  {editing ? <Eye className="size-3.5" /> : <Pencil className="size-3.5" />}
                  {editing ? "Preview" : "Edit"}
                </Button>
                <Button
                  size="sm"
                  onClick={async () => {
                    if (await copyText(text)) setCopied(true);
                  }}
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </>
            )
          )}
        </div>
      </div>

      <div className="p-5">
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-foreground"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="min-w-0 flex-1">
              <p>{error}</p>
              {onRetry && (
                <Button size="sm" variant="outline" className="mt-2" onClick={onRetry}>
                  Try again
                </Button>
              )}
            </div>
          </div>
        )}

        {!text && loading && (
          <div className="space-y-3" aria-hidden="true">
            {["w-2/3", "w-full", "w-11/12", "w-4/5", "w-full", "w-1/2"].map((w, i) => (
              <div key={i} className={`h-3.5 animate-pulse rounded bg-muted ${w}`} />
            ))}
          </div>
        )}

        {!text && !loading && !error && (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Sparkles className="size-5" />
            </div>
            <p className="max-w-xs text-sm text-muted-foreground">{emptyHint}</p>
          </div>
        )}

        {text &&
          (editing ? (
            <Textarea
              aria-label="Edit generated content"
              value={text}
              onChange={(e) => onChange(e.target.value)}
              className="min-h-96 resize-y text-sm leading-relaxed"
            />
          ) : plain ? (
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{text}</p>
          ) : (
            <Markdown>{text}</Markdown>
          ))}
      </div>
    </section>
  );
}
