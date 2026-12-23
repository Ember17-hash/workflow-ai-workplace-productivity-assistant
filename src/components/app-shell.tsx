import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useFocusTimer } from "@/hooks/use-focus-timer";
import { formatClock } from "@/lib/gamification";
import { FOCUS, TOOLS } from "@/lib/tools";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current =
    pathname === FOCUS.to ? FOCUS.title : (TOOLS.find((t) => t.to === pathname)?.title ?? "Dashboard");
  const timer = useFocusTimer();
  const showTimer = timer.status !== "idle" && pathname !== FOCUS.to;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card/90 px-3 backdrop-blur-sm sm:px-5">
            <SidebarTrigger aria-label="Toggle menu" />
            <div className="h-5 w-px bg-border" />
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{current}</p>
            {showTimer && (
              <Link
                to={FOCUS.to}
                aria-label={`Open Focus Mode, ${formatClock(timer.remainingMs)} left`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold tabular-nums text-accent-foreground transition-colors hover:bg-accent"
              >
                <FOCUS.icon className="size-4" />
                {formatClock(timer.remainingMs)}
                {timer.status === "paused" && <span className="font-medium">paused</span>}
              </Link>
            )}
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
