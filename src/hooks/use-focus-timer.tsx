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
import { useGamification } from "@/hooks/use-gamification";

export type FocusPhase = "focus" | "break";
export type FocusStatus = "idle" | "running" | "paused";

type FocusTimerContextValue = {
  phase: FocusPhase;
  status: FocusStatus;
  /** Time left on the clock, or the full duration while idle. */
  remainingMs: number;
  totalMs: number;
  /** Phase that has just ended, until the next one is started. */
  justFinished: FocusPhase | null;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  selectPhase: (phase: FocusPhase) => void;
};

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null);

/** Lives above the pages so the countdown keeps running while the user works in a tool. */
export function FocusTimerProvider({ children }: { children: ReactNode }) {
  const { state, recordFocusSession } = useGamification();
  const [phase, setPhase] = useState<FocusPhase>("focus");
  const [status, setStatus] = useState<FocusStatus>("idle");
  const [leftMs, setLeftMs] = useState(0);
  const [justFinished, setJustFinished] = useState<FocusPhase | null>(null);
  const endAt = useRef(0);

  const totalMs = (phase === "focus" ? state.focusMinutes : state.breakMinutes) * 60_000;

  const finish = useCallback(() => {
    setStatus("idle");
    setJustFinished(phase);
    if (phase === "focus") {
      recordFocusSession();
      setPhase("break");
    } else {
      toast("Break over", { description: "Feeling refreshed? Start your next focus session when you're ready." });
      setPhase("focus");
    }
  }, [phase, recordFocusSession]);

  useEffect(() => {
    if (status !== "running") return;
    const tick = () => {
      const left = endAt.current - Date.now();
      if (left <= 0) finish();
      else setLeftMs(left);
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [status, finish]);

  const start = useCallback(() => {
    endAt.current = Date.now() + totalMs;
    setLeftMs(totalMs);
    setJustFinished(null);
    setStatus("running");
  }, [totalMs]);

  const pause = useCallback(() => {
    setLeftMs(Math.max(0, endAt.current - Date.now()));
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    endAt.current = Date.now() + leftMs;
    setStatus("running");
  }, [leftMs]);

  const reset = useCallback(() => {
    setStatus("idle");
    setJustFinished(null);
  }, []);

  const selectPhase = useCallback((next: FocusPhase) => {
    setStatus("idle");
    setJustFinished(null);
    setPhase(next);
  }, []);

  const value = useMemo(
    () => ({
      phase,
      status,
      remainingMs: status === "idle" ? totalMs : leftMs,
      totalMs,
      justFinished,
      start,
      pause,
      resume,
      reset,
      selectPhase,
    }),
    [phase, status, totalMs, leftMs, justFinished, start, pause, resume, reset, selectPhase],
  );

  return <FocusTimerContext.Provider value={value}>{children}</FocusTimerContext.Provider>;
}

export function useFocusTimer(): FocusTimerContextValue {
  const ctx = useContext(FocusTimerContext);
  if (!ctx) throw new Error("useFocusTimer must be used inside FocusTimerProvider");
  return ctx;
}
