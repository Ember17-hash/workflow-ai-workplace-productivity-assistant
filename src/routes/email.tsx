import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GenerateButton } from "@/components/generate-button";
import { OutputPanel } from "@/components/output-panel";
import { ToolPage } from "@/components/tool-page";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActivity } from "@/hooks/use-activity";
import { useAiStream } from "@/hooks/use-ai-stream";
import { LENGTHS, TONES } from "@/lib/ai-schema";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator – WorkFlow AI" },
      { name: "description", content: "Generate a professional email in a formal, friendly or persuasive tone, then edit and copy it." },
      { property: "og:title", content: "Smart Email Generator – WorkFlow AI" },
      { property: "og:description", content: "Generate a professional email in a formal, friendly or persuasive tone, then edit and copy it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

type Tone = (typeof TONES)[number];
type Length = (typeof LENGTHS)[number];

const TONE_HINT: Record<Tone, string> = {
  formal: "Polite and precise",
  friendly: "Warm and conversational",
  persuasive: "Benefit-led with a clear ask",
};

function EmailPage() {
  const ai = useAiStream();
  const { add } = useActivity();
  const [purpose, setPurpose] = useState("");
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [tone, setTone] = useState<Tone>("formal");
  const [length, setLength] = useState<Length>("medium");

  const generate = async () => {
    const result = await ai.run({ tool: "email", purpose, recipient, sender, tone, length });
    if (result) add("email", `${tone[0]?.toUpperCase()}${tone.slice(1)} email: ${purpose}`);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void generate();
  };

  return (
    <ToolPage
      tool="email"
      input={
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="purpose">What should the email say?</Label>
            <Textarea
              id="purpose"
              required
              maxLength={4000}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Ask my manager for two days of leave next week and offer to hand over my tasks"
              className="min-h-32"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="recipient">To (optional)</Label>
              <Input
                id="recipient"
                maxLength={200}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Ms Patel, my manager"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sender">Your name (optional)</Label>
              <Input
                id="sender"
                maxLength={200}
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Alex Morgan"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label id="tone-label">Tone</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-labelledby="tone-label"
              value={tone}
              onValueChange={(v) => v && setTone(v as Tone)}
              className="grid w-full grid-cols-3"
            >
              {TONES.map((t) => (
                <ToggleGroupItem
                  key={t}
                  value={t}
                  className="capitalize data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  {t}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <p className="text-xs text-muted-foreground">{TONE_HINT[tone]}</p>
          </div>
          <div className="space-y-2">
            <Label id="length-label">Length</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-labelledby="length-label"
              value={length}
              onValueChange={(v) => v && setLength(v as Length)}
              className="grid w-full grid-cols-3"
            >
              {LENGTHS.map((l) => (
                <ToggleGroupItem
                  key={l}
                  value={l}
                  className="capitalize data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  {l}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <GenerateButton loading={ai.status === "loading"} disabled={!purpose.trim()}>
            Generate email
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
          defaultView="edit"
          emptyHint="Describe your email and pick a tone. Your draft appears here, ready to edit and copy."
        />
      }
    />
  );
}
