import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GenerateButton } from "@/components/generate-button";
import { OutputPanel } from "@/components/output-panel";
import { ToolPage } from "@/components/tool-page";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActivity } from "@/hooks/use-activity";
import { useAiStream } from "@/hooks/use-ai-stream";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant – WorkFlow AI" },
      { name: "description", content: "Enter a topic or question to get a structured summary, key insights, recommendations and what to fact-check." },
      { property: "og:title", content: "AI Research Assistant – WorkFlow AI" },
      { property: "og:description", content: "Enter a topic or question to get a structured summary, key insights, recommendations and what to fact-check." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

type Depth = "brief" | "detailed";

function ResearchPage() {
  const ai = useAiStream();
  const { add } = useActivity();
  const [topic, setTopic] = useState("");
  const [depth, setDepth] = useState<Depth>("brief");

  const generate = async () => {
    const result = await ai.run({ tool: "research", topic, depth });
    if (result) add("research", `Research: ${topic}`);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void generate();
  };

  return (
    <ToolPage
      tool="research"
      input={
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="topic">Topic or question</Label>
            <Textarea
              id="topic"
              required
              maxLength={2000}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. How does remote work affect team productivity?"
              className="min-h-36"
            />
          </div>
          <div className="space-y-2">
            <Label id="depth-label">Depth</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-labelledby="depth-label"
              value={depth}
              onValueChange={(v) => v && setDepth(v as Depth)}
              className="grid w-full grid-cols-2"
            >
              {(["brief", "detailed"] as const).map((d) => (
                <ToggleGroupItem
                  key={d}
                  value={d}
                  className="capitalize data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  {d}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <p className="rounded-lg bg-primary-soft p-3 text-xs leading-relaxed text-accent-foreground">
            The assistant answers from what it already knows and does not search the web. Claims
            that need checking are tagged <strong>[Verify]</strong> and listed under “Needs
            fact-checking”.
          </p>
          <GenerateButton loading={ai.status === "loading"} disabled={!topic.trim()}>
            Research this
          </GenerateButton>
        </form>
      }
      output={
        <OutputPanel
          text={ai.text}
          onChange={ai.setText}
          status={ai.status}
          error={ai.error}
          onStop={ai.stop}
          onRetry={generate}
          emptyHint="Enter a topic to get an overview, key insights, recommendations and a list of points to fact-check."
        />
      }
    />
  );
}
