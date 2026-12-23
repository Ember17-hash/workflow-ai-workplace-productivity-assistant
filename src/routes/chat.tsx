import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Copy, Loader2, RotateCcw, Send, Square } from "lucide-react";
import { AiDisclaimer } from "@/components/ai-disclaimer";
import { Markdown } from "@/components/markdown";
import { copyText } from "@/components/output-panel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/hooks/use-activity";
import { useAiStream } from "@/hooks/use-ai-stream";
import type { ChatMessage } from "@/lib/ai-schema";
import { toolById } from "@/lib/tools";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chatbot – WorkFlow AI" },
      { name: "description", content: "Chat with a helpful AI assistant about work, study and everyday productivity questions." },
      { property: "og:title", content: "AI Chatbot – WorkFlow AI" },
      { property: "og:description", content: "Chat with a helpful AI assistant about work, study and everyday productivity questions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How do I prepare for a job interview?",
  "Explain the Pomodoro technique",
  "Help me write a polite follow-up message",
  "Give me tips for a clear presentation",
];

function ChatPage() {
  const tool = toolById("chat");
  const ai = useAiStream();
  const { add } = useActivity();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const loading = ai.status === "loading";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, ai.text, ai.error]);

  const ask = async (history: ChatMessage[]) => {
    const reply = await ai.run({ tool: "chat", messages: history.slice(-60) });
    if (reply) {
      setMessages([...history, { role: "assistant", content: reply }]);
      ai.reset();
    }
  };

  const send = (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    if (messages.length === 0) add("chat", `Chat: ${content}`);
    setMessages(history);
    setDraft("");
    void ask(history);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-card">
          <tool.icon className="size-6" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">{tool.title}</h1>
          <p className="truncate text-sm text-muted-foreground">{tool.description}</p>
        </div>
        {messages.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => {
              ai.reset();
              setMessages([]);
            }}
          >
            <RotateCcw /> New chat
          </Button>
        )}
      </div>

      <section
        aria-label="Conversation"
        className="flex h-[calc(100dvh-19rem)] min-h-96 flex-col rounded-xl border bg-card shadow-card"
      >
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
          {messages.length === 0 && !loading && (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div>
                <h2 className="text-lg font-bold">How can I help today?</h2>
                <p className="text-sm text-muted-foreground">
                  Ask a question or start with one of these.
                </p>
              </div>
              <div className="grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-lg border bg-background px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/50 hover:bg-primary-soft"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                  {m.content}
                </p>
              </div>
            ) : (
              <div key={i} className="group max-w-[92%]">
                <div className="w-fit max-w-full rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
                  <Markdown>{m.content}</Markdown>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  className="mt-1 text-muted-foreground"
                  onClick={() => void copyText(m.content)}
                >
                  <Copy /> Copy
                </Button>
              </div>
            ),
          )}

          {loading && (
            <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
              {ai.text ? (
                <Markdown>{ai.text}</Markdown>
              ) : (
                <span role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Thinking…
                </span>
              )}
            </div>
          )}

          {ai.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="min-w-0 flex-1">
                <p>{ai.error}</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => void ask(messages)}
                >
                  Try again
                </Button>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 border-t p-3">
          <Textarea
            aria-label="Your message"
            rows={1}
            maxLength={12000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type your message…"
            className="max-h-40 min-h-11 resize-none"
          />
          {loading ? (
            <Button type="button" variant="outline" size="lg" onClick={ai.stop}>
              <Square /> Stop
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={!draft.trim()}>
              <Send /> Send
            </Button>
          )}
        </form>
      </section>

      <AiDisclaimer />
    </div>
  );
}
