import { useState, type FormEvent } from "react";
import { Link, useHydrated } from "@tanstack/react-router";
import { ArrowRight, Check, Lock, PartyPopper, Quote, Target, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useFocusTimer } from "@/hooks/use-focus-timer";
import { useGamification } from "@/hooks/use-gamification";
import { BADGES, CHALLENGES, QUOTES, dayKey, formatClock, pickDaily } from "@/lib/gamification";
import { cn } from "@/lib/utils";

/** Today's date in the visitor's own time zone, known only once the page runs in the browser. */
export function useToday() {
  const hydrated = useHydrated();
  return hydrated ? dayKey(new Date()) : null;
}

export function CelebrationToggle({ id }: { id: string }) {
  const { state, ready, setCelebrations } = useGamification();
  // The saved choice is only known in the browser, so the switch appears once it has been read.
  if (!ready) return <div className="h-5" aria-hidden="true" />;
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5">
      <Switch id={id} checked={state.celebrations} onCheckedChange={setCelebrations} />
      <Label htmlFor={id} className="min-w-0 text-sm font-medium">
        Confetti animations
      </Label>
    </div>
  );
}

/** Name box in the dashboard welcome banner. Sits on the purple gradient. */
export function NameEditor() {
  const { state, ready, setName } = useGamification();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (!ready) return <div className="mt-5 h-9" aria-hidden="true" />;

  if (state.name && !editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setDraft(state.name);
          setEditing(true);
        }}
        className="mt-5 text-xs font-medium text-primary-foreground/85 underline underline-offset-4 hover:text-primary-foreground"
      >
        Change my name
      </button>
    );
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setName(draft);
    setEditing(false);
  };

  return (
    <form onSubmit={onSubmit} className="mt-5 max-w-sm space-y-1.5">
      <Label htmlFor="welcome-name" className="text-xs font-medium text-primary-foreground/90">
        What should we call you?
      </Label>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          id="welcome-name"
          value={draft}
          maxLength={40}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Your first name"
          autoComplete="given-name"
          className="h-9 border-transparent bg-primary-foreground text-foreground"
        />
        <Button
          type="submit"
          variant="outline"
          disabled={!draft.trim()}
          className="h-9 border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
        >
          Save name
        </Button>
      </div>
    </form>
  );
}

export function DailyMotivation() {
  const today = useToday();
  const { state, ready, completeChallenge } = useGamification();
  const timer = useFocusTimer();
  const quote = today ? pickDaily(QUOTES, today) : undefined;
  const challenge = today ? pickDaily(CHALLENGES, today) : undefined;
  const done = today !== null && state.challengeDoneOn === today;
  const sessionsToday = today !== null && state.focusToday.day === today ? state.focusToday.count : 0;

  return (
    <section aria-labelledby="motivation-heading" className="space-y-3">
      <h2 id="motivation-heading" className="text-lg font-bold">
        Daily motivation
      </h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="flex flex-col rounded-2xl border bg-gradient-soft p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Quote className="size-4" /> Quote of the day
          </div>
          <p className="mt-3 min-h-14 flex-1 font-display text-lg font-semibold leading-snug text-foreground">
            {quote ? `“${quote}”` : ""}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">A new thought every day.</p>
        </div>

        <div className="flex flex-col rounded-2xl border bg-card p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Target className="size-4" /> Today's challenge
          </div>
          <p className="mt-3 min-h-14 flex-1 text-base font-medium leading-snug text-foreground">
            {challenge?.text ?? ""}
          </p>
          {challenge && ready && (
            <div className="mt-4 flex flex-wrap gap-2">
              {done ? (
                <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-sm font-semibold text-accent-foreground">
                  <Check className="size-4" /> Completed today. Well done!
                </p>
              ) : (
                <>
                  <Button asChild size="sm">
                    <Link to={challenge.to}>
                      {challenge.cta} <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={completeChallenge}>
                    <Check className="size-4" /> Mark as done
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-2xl border bg-card p-5 shadow-card md:col-span-2 xl:col-span-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Timer className="size-4" /> Focus Mode
          </div>
          <p className="mt-3 font-display text-3xl font-bold tabular-nums text-foreground">
            {formatClock(timer.remainingMs)}
          </p>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            {timer.status === "running"
              ? timer.phase === "focus"
                ? "Focus session in progress."
                : "Break in progress."
              : timer.status === "paused"
                ? "Timer paused."
                : `${sessionsToday} focus ${sessionsToday === 1 ? "session" : "sessions"} completed today.`}
          </p>
          <div className="mt-4">
            <Button asChild size="sm" variant="outline">
              <Link to="/focus">
                Open Focus Mode <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Achievements() {
  const { state, ready } = useGamification();
  const earnedCount = BADGES.filter((b) => state.earned[b.id] !== undefined).length;

  return (
    <section aria-labelledby="badges-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 id="badges-heading" className="text-lg font-bold">
            Achievements and badges
          </h2>
          <p className="text-sm text-muted-foreground">
            {ready ? `${earnedCount} of ${BADGES.length} badges earned` : "\u00a0"}
          </p>
        </div>
        <CelebrationToggle id="celebrations-dashboard" />
      </div>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {BADGES.map((badge) => {
          const earnedAt = state.earned[badge.id];
          const earned = earnedAt !== undefined;
          const { current, target } = badge.progress(state.stats);
          return (
            <li
              key={badge.id}
              data-testid={`badge-${badge.id}`}
              data-earned={earned}
              className={cn(
                "flex flex-col items-center rounded-2xl border p-4 text-center shadow-card",
                earned ? "bg-gradient-soft border-primary/40" : "bg-card",
              )}
            >
              <span
                className={cn(
                  "flex size-14 items-center justify-center rounded-full",
                  earned ? "bg-gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                <badge.icon className="size-6" />
              </span>
              <h3 className="mt-3 text-sm font-bold leading-tight">{badge.title}</h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                {badge.description}
              </p>
              {earned ? (
                <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                  <PartyPopper className="size-3.5" /> Earned
                </p>
              ) : (
                <div className="mt-3 w-full">
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-primary transition-all"
                      style={{ width: `${(current / target) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Lock className="size-3" /> {current} of {target}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
