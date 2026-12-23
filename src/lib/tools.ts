import {
  CalendarCheck,
  FileText,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Search,
  Timer,
  type LucideIcon,
} from "lucide-react";

export type ToolId = "email" | "notes" | "planner" | "research" | "chat";

export type Tool = {
  id: ToolId;
  title: string;
  short: string;
  description: string;
  to: "/email" | "/meeting-notes" | "/task-planner" | "/research" | "/chat";
  icon: LucideIcon;
  /** Rough minutes saved per use, shown as an estimate on the dashboard. */
  minutesSaved: number;
};

export const TOOLS: Tool[] = [
  {
    id: "email",
    title: "Smart Email Generator",
    short: "Email Generator",
    description: "Draft a professional email in a formal, friendly or persuasive tone.",
    to: "/email",
    icon: Mail,
    minutesSaved: 10,
  },
  {
    id: "notes",
    title: "Meeting Notes Summarizer",
    short: "Meeting Notes",
    description: "Turn raw notes into a summary with action items, decisions and deadlines.",
    to: "/meeting-notes",
    icon: FileText,
    minutesSaved: 15,
  },
  {
    id: "planner",
    title: "AI Task Planner",
    short: "Task Planner",
    description: "Prioritise your tasks and get a schedule for today and the week.",
    to: "/task-planner",
    icon: CalendarCheck,
    minutesSaved: 20,
  },
  {
    id: "research",
    title: "AI Research Assistant",
    short: "Research Assistant",
    description: "Get a structured overview, key insights and what to fact-check.",
    to: "/research",
    icon: Search,
    minutesSaved: 25,
  },
  {
    id: "chat",
    title: "AI Chatbot",
    short: "AI Chatbot",
    description: "Ask anything and talk it through with a helpful assistant.",
    to: "/chat",
    icon: MessageSquare,
    minutesSaved: 5,
  },
];

export const DASHBOARD = { title: "Dashboard", to: "/" as const, icon: LayoutDashboard };

/** Productivity pages that are not AI tools. */
export const FOCUS = { title: "Focus Mode", to: "/focus" as const, icon: Timer };

export function toolById(id: ToolId): Tool {
  const tool = TOOLS.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool ${id}`);
  return tool;
}
