import { Link, useRouterState } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { LogoMark } from "@/components/logo";
import { DASHBOARD, FOCUS, TOOLS } from "@/lib/tools";

export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const close = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <Link to="/" onClick={close} className="flex items-center gap-2.5 px-1 py-1.5">
          <LogoMark className="size-8 shrink-0" />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-bold leading-tight text-foreground">
                WorkFlow AI
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                Productivity Assistant
              </span>
            </span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/"} tooltip={DASHBOARD.title}>
                  <Link to={DASHBOARD.to} onClick={close}>
                    <DASHBOARD.icon />
                    <span>{DASHBOARD.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === FOCUS.to} tooltip={FOCUS.title}>
                  <Link to={FOCUS.to} onClick={close}>
                    <FOCUS.icon />
                    <span>{FOCUS.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>AI tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {TOOLS.map((tool) => (
                <SidebarMenuItem key={tool.id}>
                  <SidebarMenuButton asChild isActive={pathname === tool.to} tooltip={tool.short}>
                    <Link to={tool.to} onClick={close}>
                      <tool.icon />
                      <span>{tool.short}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {!collapsed && (
        <SidebarFooter>
          <div className="rounded-lg bg-primary-soft p-3 text-xs leading-relaxed text-accent-foreground">
            <div className="mb-1 flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="size-3.5" /> Use AI responsibly
            </div>
            Always review AI-generated content for accuracy before you rely on it.
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
