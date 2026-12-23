import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { GenerateButton } from "@/components/generate-button";
import { OutputPanel } from "@/components/output-panel";
import { ToolPage } from "@/components/tool-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActivity } from "@/hooks/use-activity";
import { useAiStream } from "@/hooks/use-ai-stream";
import { IMPORTANCE } from "@/lib/ai-schema";

export const Route = createFileRoute("/task-planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner – WorkFlow AI" },
      { name: "description", content: "Enter your tasks and deadlines to get them prioritised, with a schedule for today and the week." },
      { property: "og:title", content: "AI Task Planner – WorkFlow AI" },
      { property: "og:description", content: "Enter your tasks and deadlines to get them prioritised, with a schedule for today and the week." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlannerPage,
});

type Importance = (typeof IMPORTANCE)[number];
type Task = { id: number; title: string; deadline: string; importance: Importance };

const MAX_TASKS = 40;
const blank = (id: number): Task => ({ id, title: "", deadline: "", importance: "medium" });

function PlannerPage() {
  const ai = useAiStream();
  const { add } = useActivity();
  const [tasks, setTasks] = useState<Task[]>([blank(1), blank(2), blank(3)]);
  const [nextId, setNextId] = useState(4);
  const [hours, setHours] = useState("6");

  const filled = tasks.filter((t) => t.title.trim());
  const update = (id: number, patch: Partial<Task>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const generate = async () => {
    const today = new Date().toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const hoursPerDay = Math.min(16, Math.max(1, Number(hours) || 6));
    const result = await ai.run({
      tool: "planner",
      today,
      hoursPerDay,
      tasks: filled.map(({ title, deadline, importance }) => ({ title, deadline, importance })),
    });
    if (result)
      add("planner", `Plan for ${filled.length} task${filled.length === 1 ? "" : "s"}: ${filled[0]?.title ?? ""}`);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void generate();
  };

  return (
    <ToolPage
      tool="planner"
      input={
        <form onSubmit={onSubmit} className="space-y-5">
          <ul className="space-y-3">
            {tasks.map((task, i) => (
              <li key={task.id} className="rounded-lg border bg-muted/50 p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <Input
                    aria-label={`Task ${i + 1}`}
                    maxLength={300}
                    value={task.title}
                    onChange={(e) => update(task.id, { title: e.target.value })}
                    placeholder={`Task ${i + 1}, e.g. Finish the quarterly report`}
                    className="bg-card"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove task ${i + 1}`}
                    disabled={tasks.length === 1}
                    onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Input
                    type="date"
                    aria-label={`Deadline for task ${i + 1}`}
                    value={task.deadline}
                    onChange={(e) => update(task.id, { deadline: e.target.value })}
                    className="bg-card"
                  />
                  <Select
                    value={task.importance}
                    onValueChange={(v) => update(task.id, { importance: v as Importance })}
                  >
                    <SelectTrigger aria-label={`Importance of task ${i + 1}`} className="bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High importance</SelectItem>
                      <SelectItem value="medium">Medium importance</SelectItem>
                      <SelectItem value="low">Low importance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={tasks.length >= MAX_TASKS}
            onClick={() => {
              setTasks((prev) => [...prev, blank(nextId)]);
              setNextId((n) => n + 1);
            }}
          >
            <Plus /> Add task
          </Button>
          <div className="space-y-2">
            <Label htmlFor="hours">Focused hours available per day</Label>
            <Input
              id="hours"
              type="number"
              min={1}
              max={16}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </div>
          <GenerateButton loading={ai.status === "loading"} disabled={filled.length === 0}>
            Build my plan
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
          emptyHint="Add your tasks with deadlines and importance to get a priority order, today's schedule and a plan for the week."
        />
      }
    />
  );
}
