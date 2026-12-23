import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useGamification } from "@/hooks/use-gamification";
import type { ToolId } from "@/lib/tools";

export type Activity = { id: number; tool: ToolId; title: string; at: number };

type ActivityContextValue = {
  items: Activity[];
  add: (tool: ToolId, title: string) => void;
};

const ActivityContext = createContext<ActivityContextValue | null>(null);

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Activity[]>([]);
  const { recordTool } = useGamification();
  const add = useCallback((tool: ToolId, title: string) => {
    // Counts towards badges, which are kept in this browser between visits.
    recordTool(tool);
    const clean = title.replace(/\s+/g, " ").trim();
    setItems((prev) =>
      [
        {
          id: (prev[0]?.id ?? 0) + 1,
          tool,
          title: clean.length > 90 ? `${clean.slice(0, 90)}…` : clean,
          at: Date.now(),
        },
        ...prev,
      ].slice(0, 50),
    );
  }, [recordTool]);
  const value = useMemo(() => ({ items, add }), [items, add]);
  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>;
}

export function useActivity(): ActivityContextValue {
  const ctx = useContext(ActivityContext);
  if (!ctx) throw new Error("useActivity must be used inside ActivityProvider");
  return ctx;
}
