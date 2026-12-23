import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Coffee, Pause, Play, RotateCcw, Sparkles, Timer } from "lucide-react";
import { CelebrationToggle, useToday } from "@/components/gamification-panels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFocusTimer, type FocusPhase } from "@/hooks/use-focus-timer";
import { useGamification } from "@/hooks/use-gamification";
import { BREAK_PRESETS, BREAK_RANGE, FOCUS_PRESETS, FOCUS_RANGE, formatClock } from "@/lib/gamification";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus Mode – WorkFlow AI" },
      { name: "description", content: "A Pomodoro timer with focus sessions and breaks you can set to your own length." },
      { property: "og:title", content: "Focus Mode – WorkFlow AI" },
      { property: "og:description", content: "A Pomodoro timer with focus sessions and breaks you can set to your own length." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FocusPage,
});

const RADIUS = 130;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function MinutesField({
  id,
  label,
  value,
  presets,
  range,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  presets: readonly number[];
  range: { min: number; max: number };
  disabled: boolean;
  onChange: (minutes: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            disabled={disabled}
            aria-pressed={value === p}
            onClick={() => onChange(p)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50",
              value === p
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-foreground hover:bg-accent",
            )}
          >
            {p} min
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,7rem)_auto] items-center gap-2">
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={range.min}
          max={range.max}
          disabled={disabled}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isInteger(n) && n >= range.min && n <= range.max) onChange(n);
          }}
          onBlur={() => setDraft(String(value))}
        />
        <span className="text-sm text-muted-foreground">
          minutes ({range.min} to {range.max})
        </span>
      </div>
    </div>
  );
}

function FocusPage() {
  const timer = useFocusTimer();
  const { state, ready, setFocusMinutes, setBreakMinutes } = useGamification();
  const today = useToday();
  const { phase, status, remainingMs, totalMs, justFinished } = timer;
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs)) : 0;
  const locked = status !== "idle";
  const sessionsToday = today !== null && state.focusToday.day === today ? state.focusToday.count : 0;

  const phases: { id: FocusPhase; label: string; icon: typeof Timer }[] = [
    { id: "focus", label: "Focus", icon: Timer },
    { id: "break", label: "Break", icon: Coffee },
  ];

  const hint =
    status === "running"
      ? phase === "focus"
        ? "Stay with it. One thing at a time."
        : "Step away, stretch and breathe."
      : status === "paused"
        ? "Paused. Pick up where you left off."
        : phase === "focus"
          ? "Ready when you are."
          : "Time for a short break.";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-card">
          <Timer className="size-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-foreground">Focus Mode</h1>
          <p className="text-sm text-muted-foreground">
            Work in focused sessions with short breaks in between. The timer keeps running while you
            use the other tools.
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section
          aria-label="Timer"
          className="flex flex-col items-center rounded-2xl border bg-card p-5 shadow-card sm:p-8"
        >
          <div className="inline-flex rounded-full bg-muted p-1" role="group" aria-label="Session type">
            {phases.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={phase === p.id}
                onClick={() => timer.selectPhase(p.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
                  phase === p.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <p.icon className="size-4" /> {p.label}
              </button>
            ))}
          </div>

          <div className="relative mt-6 aspect-square w-full max-w-72">
            <svg viewBox="0 0 300 300" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="150" cy="150" r={RADIUS} fill="none" strokeWidth="14" className="stroke-muted" />
              <circle
                cx="150"
                cy="150"
                r={RADIUS}
                fill="none"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * progress}
                className="stroke-primary transition-[stroke-dashoffset] duration-300 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {phase === "focus" ? "Focus session" : "Break"}
              </p>
              <p
                role="timer"
                aria-label="Time remaining"
                className="font-display text-5xl font-extrabold tabular-nums text-foreground sm:text-6xl"
              >
                {formatClock(remainingMs)}
              </p>
              <p className="mt-1 max-w-44 text-xs text-muted-foreground">{hint}</p>
            </div>
          </div>

          {justFinished && status === "idle" && (
            <p
              role="status"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-semibold text-accent-foreground"
            >
              <Sparkles className="size-4 shrink-0" />
              {justFinished === "focus"
                ? "Focus session complete. Great work, enjoy your break!"
                : "Break over. Ready for another focus session?"}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {status === "idle" && (
              <Button type="button" size="lg" disabled={!ready} onClick={timer.start}>
                <Play className="size-4" /> Start
              </Button>
            )}
            {status === "running" && (
              <Button type="button" size="lg" onClick={timer.pause}>
                <Pause className="size-4" /> Pause
              </Button>
            )}
            {status === "paused" && (
              <Button type="button" size="lg" onClick={timer.resume}>
                <Play className="size-4" /> Resume
              </Button>
            )}
            <Button type="button" size="lg" variant="outline" disabled={status === "idle"} onClick={timer.reset}>
              <RotateCcw className="size-4" /> Reset
            </Button>
          </div>
        </section>

        <div className="min-w-0 space-y-6">
          <section aria-labelledby="durations-heading" className="rounded-2xl border bg-card p-5 shadow-card">
            <h2 id="durations-heading" className="text-lg font-bold">
              Session length
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {locked ? "Reset the timer to change the length." : "Your choice is remembered on this device."}
            </p>
            <div className="mt-4 space-y-5">
              <MinutesField
                id="focus-minutes"
                label="Focus session"
                value={state.focusMinutes}
                presets={FOCUS_PRESETS}
                range={FOCUS_RANGE}
                disabled={locked || !ready}
                onChange={setFocusMinutes}
              />
              <MinutesField
                id="break-minutes"
                label="Break"
                value={state.breakMinutes}
                presets={BREAK_PRESETS}
                range={BREAK_RANGE}
                disabled={locked || !ready}
                onChange={setBreakMinutes}
              />
            </div>
          </section>

          <section aria-labelledby="progress-heading" className="rounded-2xl border bg-gradient-soft p-5 shadow-card">
            <h2 id="progress-heading" className="text-lg font-bold">
              Your focus progress
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-muted-foreground">Sessions today</dt>
                <dd data-testid="sessions-today" className="font-display text-3xl font-bold">
                  {sessionsToday}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Sessions in total</dt>
                <dd data-testid="sessions-total" className="font-display text-3xl font-bold">
                  {state.stats.focusSessions}
                </dd>
              </div>
            </dl>
            <div className="mt-5 border-t pt-4">
              <CelebrationToggle id="celebrations-focus" />
              <p className="mt-2 text-xs text-muted-foreground">
                A short, gentle confetti shower when you finish a focus session or earn a badge.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
