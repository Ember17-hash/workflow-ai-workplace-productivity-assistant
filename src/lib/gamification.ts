import { Compass, Mail, Rocket, Trophy, Users, type LucideIcon } from "lucide-react";
import { TOOLS, type ToolId } from "@/lib/tools";

export const DEFAULT_FOCUS_MINUTES = 25;
export const DEFAULT_BREAK_MINUTES = 5;
export const FOCUS_RANGE = { min: 1, max: 180 } as const;
export const BREAK_RANGE = { min: 1, max: 60 } as const;
export const FOCUS_PRESETS = [15, 25, 45, 60] as const;
export const BREAK_PRESETS = [5, 10, 15] as const;

export type GameStats = { tools: Record<ToolId, number>; focusSessions: number };

export type BadgeId =
  | "first-task"
  | "email-expert"
  | "meeting-master"
  | "research-explorer"
  | "productivity-champion";

export type Badge = {
  id: BadgeId;
  title: string;
  /** What the user has to do to earn it. */
  description: string;
  /** Shown in the celebration when it is earned. */
  cheer: string;
  icon: LucideIcon;
  progress: (stats: GameStats) => { current: number; target: number };
};

export type GameState = {
  name: string;
  celebrations: boolean;
  stats: GameStats;
  /** Badge id -> time it was earned. A badge stays earned once it is here. */
  earned: Partial<Record<BadgeId, number>>;
  /** Day (YYYY-MM-DD) the daily challenge was last marked done. */
  challengeDoneOn: string | null;
  focusMinutes: number;
  breakMinutes: number;
  focusToday: { day: string; count: number };
};

function totalActivities(stats: GameStats) {
  return TOOLS.reduce((sum, t) => sum + stats.tools[t.id], 0) + stats.focusSessions;
}

export const BADGES: Badge[] = [
  {
    id: "first-task",
    title: "First Task Completed",
    description: "Finish your first task with any AI tool or a focus session.",
    cheer: "You're off the mark. The first step is always the hardest!",
    icon: Rocket,
    progress: (s) => ({ current: Math.min(totalActivities(s), 1), target: 1 }),
  },
  {
    id: "email-expert",
    title: "Email Expert",
    description: "Generate 3 emails with the Email Generator.",
    cheer: "Three emails drafted. Your inbox doesn't stand a chance!",
    icon: Mail,
    progress: (s) => ({ current: Math.min(s.tools.email, 3), target: 3 }),
  },
  {
    id: "meeting-master",
    title: "Meeting Master",
    description: "Summarise 3 sets of meeting notes.",
    cheer: "Three meetings turned into clear actions. Brilliant work!",
    icon: Users,
    progress: (s) => ({ current: Math.min(s.tools.notes, 3), target: 3 }),
  },
  {
    id: "research-explorer",
    title: "Research Explorer",
    description: "Research 3 topics with the Research Assistant.",
    cheer: "Three topics explored. Your curiosity is paying off!",
    icon: Compass,
    progress: (s) => ({ current: Math.min(s.tools.research, 3), target: 3 }),
  },
  {
    id: "productivity-champion",
    title: "Productivity Champion",
    description: "Use all five AI tools and complete a focus session.",
    cheer: "Every tool used and a focus session done. You're a true champion!",
    icon: Trophy,
    progress: (s) => ({
      current: TOOLS.filter((t) => s.tools[t.id] > 0).length + (s.focusSessions > 0 ? 1 : 0),
      target: TOOLS.length + 1,
    }),
  },
];

export function isBadgeComplete(badge: Badge, stats: GameStats) {
  const { current, target } = badge.progress(stats);
  return current >= target;
}

/** Badges whose rule is now met and that are not stored as earned yet. */
export function newlyEarned(stats: GameStats, earned: GameState["earned"]): Badge[] {
  return BADGES.filter((b) => earned[b.id] === undefined && isBadgeComplete(b, stats));
}

export function emptyStats(): GameStats {
  return { tools: { email: 0, notes: 0, planner: 0, research: 0, chat: 0 }, focusSessions: 0 };
}

export function defaultState(): GameState {
  return {
    name: "",
    celebrations: true,
    stats: emptyStats(),
    earned: {},
    challengeDoneOn: null,
    focusMinutes: DEFAULT_FOCUS_MINUTES,
    breakMinutes: DEFAULT_BREAK_MINUTES,
    focusToday: { day: "", count: 0 },
  };
}

export function clampMinutes(value: number, range: { min: number; max: number }, fallback: number) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(range.max, Math.max(range.min, Math.round(value)));
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function toCount(v: unknown) {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** Reads whatever was saved in the browser and falls back to defaults for anything unusable. */
export function parseState(raw: unknown): GameState {
  const base = defaultState();
  if (!isRecord(raw)) return base;
  const rawStats = isRecord(raw["stats"]) ? raw["stats"] : {};
  const rawTools = isRecord(rawStats["tools"]) ? rawStats["tools"] : {};
  const stats = emptyStats();
  for (const t of TOOLS) stats.tools[t.id] = toCount(rawTools[t.id]);
  stats.focusSessions = toCount(rawStats["focusSessions"]);

  const rawEarned = isRecord(raw["earned"]) ? raw["earned"] : {};
  const earned: GameState["earned"] = {};
  for (const b of BADGES) {
    const at = rawEarned[b.id];
    if (typeof at === "number" && Number.isFinite(at)) earned[b.id] = at;
  }

  const rawToday = isRecord(raw["focusToday"]) ? raw["focusToday"] : {};
  const name = raw["name"];
  const done = raw["challengeDoneOn"];
  const day = rawToday["day"];
  return {
    name: typeof name === "string" ? name.slice(0, 40) : "",
    celebrations: raw["celebrations"] !== false,
    stats,
    earned,
    challengeDoneOn: typeof done === "string" ? done : null,
    focusMinutes: clampMinutes(Number(raw["focusMinutes"]), FOCUS_RANGE, DEFAULT_FOCUS_MINUTES),
    breakMinutes: clampMinutes(Number(raw["breakMinutes"]), BREAK_RANGE, DEFAULT_BREAK_MINUTES),
    focusToday: { day: typeof day === "string" ? day : "", count: toCount(rawToday["count"]) },
  };
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/** Same day always gives the same item, and the item changes from one day to the next. */
export function pickDaily<T>(items: readonly T[], day: string): T | undefined {
  const days = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  const index = Number.isFinite(days) ? ((days % items.length) + items.length) % items.length : 0;
  return items[index];
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export const QUOTES = [
  "Small steps, taken every day, add up to big results.",
  "Focus on the next right thing, not the whole mountain.",
  "Done is better than perfect. Start, then improve.",
  "Your future self will thank you for what you finish today.",
  "Progress is built one focused hour at a time.",
  "Clear plans make busy days feel lighter.",
  "Give your best attention to one thing, and the rest gets easier.",
  "A calm mind does its best work. Take a breath, then begin.",
  "You don't need more time, just one good start.",
  "Every task you finish is proof you can finish the next one.",
] as const;

export type Challenge = {
  text: string;
  to: "/email" | "/meeting-notes" | "/task-planner" | "/research" | "/chat" | "/focus";
  cta: string;
};

export const CHALLENGES: readonly Challenge[] = [
  { text: "Draft one email you've been putting off.", to: "/email", cta: "Write the email" },
  { text: "Turn your latest meeting notes into clear action items.", to: "/meeting-notes", cta: "Summarise notes" },
  { text: "Plan your three most important tasks for today.", to: "/task-planner", cta: "Plan my tasks" },
  { text: "Spend ten minutes researching a topic you need for work.", to: "/research", cta: "Start researching" },
  { text: "Complete one full focus session without checking your phone.", to: "/focus", cta: "Start focusing" },
  { text: "Ask the assistant to explain something you've been unsure about.", to: "/chat", cta: "Ask the assistant" },
  { text: "Finish two focus sessions with a proper break in between.", to: "/focus", cta: "Start focusing" },
];

export const FOCUS_CHEERS = [
  "Great work. Take a well-earned break.",
  "That's real progress. Stretch, breathe, and come back fresh.",
  "Another session done. You're building a great habit!",
  "Well done for staying with it. Enjoy your break.",
] as const;
