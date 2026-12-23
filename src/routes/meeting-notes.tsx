import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GenerateButton } from "@/components/generate-button";
import { OutputPanel } from "@/components/output-panel";
import { ToolPage } from "@/components/tool-page";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/hooks/use-activity";
import { useAiStream } from "@/hooks/use-ai-stream";

export const Route = createFileRoute("/meeting-notes")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer – WorkFlow AI" },
      { name: "description", content: "Paste meeting notes and get a concise summary with action items, decisions and deadlines." },
      { property: "og:title", content: "Meeting Notes Summarizer – WorkFlow AI" },
      { property: "og:description", content: "Paste meeting notes and get a concise summary with action items, decisions and deadlines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotesPage,
});

const MAX = 30000;
const SAMPLE = `Project sync, Tuesday. Present: Priya, Tom, Lena, Sam.
- Website redesign is two weeks behind because the brand colours changed. Agreed to drop the animated homepage banner to catch up.
- Tom will send the updated wireframes to the client by Friday.
- Lena needs the final copy from marketing before she can finish the pricing page. Priya to chase marketing, no date set.
- Decided to launch on 14 March instead of 1 March.
- Sam raised that nobody owns accessibility testing. Not resolved.
- Next sync: Tuesday 10am.`;

function NotesPage() {
  const ai = useAiStream();
  const { add } = useActivity();
  const [notes, setNotes] = useState("");

  const generate = async () => {
    const result = await ai.run({ tool: "notes", notes });
    if (result) add("notes", `Summary: ${notes}`);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void generate();
  };

  return (
    <ToolPage
      tool="notes"
      input={
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="notes">Meeting notes</Label>
              <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => setNotes(SAMPLE)}>
                Try an example
              </Button>
            </div>
            <Textarea
              id="notes"
              required
              maxLength={MAX}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste your notes or transcript here…"
              className="min-h-72"
            />
            <p className="text-right text-xs text-muted-foreground">
              {notes.length.toLocaleString("en")} / {MAX.toLocaleString("en")} characters
            </p>
          </div>
          <GenerateButton loading={ai.status === "loading"} disabled={!notes.trim()}>
            Summarise notes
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
          emptyHint="Paste your notes to get a summary, key decisions, action items and deadlines."
        />
      }
    />
  );
}
