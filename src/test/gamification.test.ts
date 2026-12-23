import { describe, expect, it } from "vitest";
import {
  BADGES,
  DEFAULT_BREAK_MINUTES,
  DEFAULT_FOCUS_MINUTES,
  defaultState,
  emptyStats,
  formatClock,
  newlyEarned,
  parseState,
  type BadgeId,
  type GameStats,
} from "@/lib/gamification";

function earnedIds(stats: GameStats): BadgeId[] {
  return newlyEarned(stats, {}).map((b) => b.id);
}

describe("badges", () => {
  it("has the five badges the user asked for", () => {
    expect(BADGES.map((b) => b.title)).toEqual([
      "First Task Completed",
      "Email Expert",
      "Meeting Master",
      "Research Explorer",
      "Productivity Champion",
    ]);
  });

  it("awards nothing before any activity", () => {
    expect(earnedIds(emptyStats())).toEqual([]);
  });

  it("awards First Task Completed on the first activity", () => {
    const stats = emptyStats();
    stats.tools.planner = 1;
    expect(earnedIds(stats)).toEqual(["first-task"]);
  });

  it("awards Email Expert on the third email, not the second", () => {
    const stats = emptyStats();
    stats.tools.email = 2;
    expect(earnedIds(stats)).not.toContain("email-expert");
    stats.tools.email = 3;
    expect(earnedIds(stats)).toContain("email-expert");
  });

  it("awards Meeting Master and Research Explorer only for their own tool", () => {
    const stats = emptyStats();
    stats.tools.notes = 3;
    expect(earnedIds(stats)).toContain("meeting-master");
    expect(earnedIds(stats)).not.toContain("research-explorer");
    stats.tools.research = 3;
    expect(earnedIds(stats)).toContain("research-explorer");
  });

  it("awards Productivity Champion only with all five tools and a focus session", () => {
    const stats: GameStats = {
      tools: { email: 1, notes: 1, planner: 1, research: 1, chat: 1 },
      focusSessions: 0,
    };
    expect(earnedIds(stats)).not.toContain("productivity-champion");
    stats.focusSessions = 1;
    expect(earnedIds(stats)).toContain("productivity-champion");
  });

  it("does not award a badge twice", () => {
    const stats = emptyStats();
    stats.tools.email = 3;
    expect(newlyEarned(stats, { "first-task": 1, "email-expert": 2 })).toEqual([]);
  });
});

describe("timer preferences", () => {
  it("defaults to 25-minute focus sessions and 5-minute breaks", () => {
    expect(DEFAULT_FOCUS_MINUTES).toBe(25);
    expect(DEFAULT_BREAK_MINUTES).toBe(5);
    expect(defaultState().focusMinutes).toBe(25);
    expect(defaultState().breakMinutes).toBe(5);
  });

  it("keeps a saved custom duration and ignores damaged data", () => {
    expect(parseState({ focusMinutes: 40, breakMinutes: 10 }).focusMinutes).toBe(40);
    expect(parseState({ focusMinutes: "abc" }).focusMinutes).toBe(25);
    expect(parseState("nonsense")).toEqual(defaultState());
  });

  it("shows the countdown as minutes and seconds", () => {
    expect(formatClock(25 * 60_000)).toBe("25:00");
    expect(formatClock(59_001)).toBe("01:00");
    expect(formatClock(0)).toBe("00:00");
  });
});
