import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Confetti } from "@/components/confetti";
import {
  BREAK_RANGE,
  FOCUS_CHEERS,
  FOCUS_RANGE,
  dayKey,
  defaultState,
  newlyEarned,
  parseState,
  type GameState,
} from "@/lib/gamification";
import type { ToolId } from "@/lib/tools";

const STORAGE_KEY = "workflow-ai:gamification:v1";

type GamificationContextValue = {
  state: GameState;
  /** False until the saved progress has been read from this browser. */
  ready: boolean;
  recordTool: (tool: ToolId) => void;
  recordFocusSession: () => void;
  completeChallenge: () => void;
  setName: (name: string) => void;
  setCelebrations: (on: boolean) => void;
  setFocusMinutes: (minutes: number) => void;
  setBreakMinutes: (minutes: number) => void;
};

const GamificationContext = createContext<GamificationContextValue | null>(null);

export function GamificationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(defaultState);
  const [ready, setReady] = useState(false);
  const [burst, setBurst] = useState(0);
  const current = useRef(state);

  useEffect(() => {
    let loaded = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = parseState(JSON.parse(raw));
    } catch {
      // Unreadable or blocked storage: start fresh.
    }
    current.current = loaded;
    setState(loaded);
    setReady(true);
  }, []);

  const commit = useCallback((next: GameState) => {
    current.current = next;
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked: progress still works for this visit.
    }
  }, []);

  const celebrate = useCallback((title: string, description: string) => {
    toast.success(title, { description });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (current.current.celebrations && !calm) setBurst((b) => b + 1);
  }, []);

  /** Saves the new state and awards any badge it has just unlocked. */
  const commitWithBadges = useCallback(
    (next: GameState) => {
      const fresh = newlyEarned(next.stats, next.earned);
      if (fresh.length === 0) {
        commit(next);
        return;
      }
      const earned = { ...next.earned };
      const now = Date.now();
      for (const badge of fresh) earned[badge.id] = now;
      commit({ ...next, earned });
      for (const badge of fresh) celebrate(`Badge earned: ${badge.title}`, badge.cheer);
    },
    [commit, celebrate],
  );

  const recordTool = useCallback(
    (tool: ToolId) => {
      const prev = current.current;
      commitWithBadges({
        ...prev,
        stats: { ...prev.stats, tools: { ...prev.stats.tools, [tool]: prev.stats.tools[tool] + 1 } },
      });
    },
    [commitWithBadges],
  );

  const recordFocusSession = useCallback(() => {
    const prev = current.current;
    const day = dayKey(new Date());
    const count = prev.focusToday.day === day ? prev.focusToday.count + 1 : 1;
    const cheer = FOCUS_CHEERS[prev.stats.focusSessions % FOCUS_CHEERS.length] ?? FOCUS_CHEERS[0];
    celebrate("Focus session complete!", cheer);
    commitWithBadges({
      ...prev,
      stats: { ...prev.stats, focusSessions: prev.stats.focusSessions + 1 },
      focusToday: { day, count },
    });
  }, [celebrate, commitWithBadges]);

  const completeChallenge = useCallback(() => {
    commit({ ...current.current, challengeDoneOn: dayKey(new Date()) });
    celebrate("Challenge complete!", "Nicely done. Come back tomorrow for a new one.");
  }, [commit, celebrate]);

  const setName = useCallback(
    (name: string) => commit({ ...current.current, name: name.replace(/\s+/g, " ").trim().slice(0, 40) }),
    [commit],
  );
  const setCelebrations = useCallback(
    (on: boolean) => commit({ ...current.current, celebrations: on }),
    [commit],
  );
  const setFocusMinutes = useCallback(
    (minutes: number) => {
      const prev = current.current;
      const value = Math.round(minutes);
      if (value >= FOCUS_RANGE.min && value <= FOCUS_RANGE.max) commit({ ...prev, focusMinutes: value });
    },
    [commit],
  );
  const setBreakMinutes = useCallback(
    (minutes: number) => {
      const prev = current.current;
      const value = Math.round(minutes);
      if (value >= BREAK_RANGE.min && value <= BREAK_RANGE.max) commit({ ...prev, breakMinutes: value });
    },
    [commit],
  );

  const value = useMemo(
    () => ({
      state,
      ready,
      recordTool,
      recordFocusSession,
      completeChallenge,
      setName,
      setCelebrations,
      setFocusMinutes,
      setBreakMinutes,
    }),
    [state, ready, recordTool, recordFocusSession, completeChallenge, setName, setCelebrations, setFocusMinutes, setBreakMinutes],
  );

  return (
    <GamificationContext.Provider value={value}>
      {children}
      <Confetti burst={burst} />
    </GamificationContext.Provider>
  );
}

export function useGamification(): GamificationContextValue {
  const ctx = useContext(GamificationContext);
  if (!ctx) throw new Error("useGamification must be used inside GamificationProvider");
  return ctx;
}
