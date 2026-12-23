import { z } from "zod";

export const TONES = ["formal", "friendly", "persuasive"] as const;
export const LENGTHS = ["short", "medium", "long"] as const;
export const IMPORTANCE = ["high", "medium", "low"] as const;

export const aiRequestSchema = z.discriminatedUnion("tool", [
  z.object({
    tool: z.literal("email"),
    purpose: z.string().trim().min(1).max(4000),
    recipient: z.string().trim().max(200),
    sender: z.string().trim().max(200),
    tone: z.enum(TONES),
    length: z.enum(LENGTHS),
  }),
  z.object({
    tool: z.literal("notes"),
    notes: z.string().trim().min(1).max(30000),
  }),
  z.object({
    tool: z.literal("planner"),
    today: z.string().trim().min(1).max(40),
    hoursPerDay: z.number().min(1).max(16),
    tasks: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(300),
          deadline: z.string().trim().max(40),
          importance: z.enum(IMPORTANCE),
        }),
      )
      .min(1)
      .max(40),
  }),
  z.object({
    tool: z.literal("research"),
    topic: z.string().trim().min(1).max(2000),
    depth: z.enum(["brief", "detailed"]),
  }),
  z.object({
    tool: z.literal("chat"),
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().min(1).max(12000),
        }),
      )
      .min(1)
      .max(80),
  }),
]);

export type AiRequest = z.infer<typeof aiRequestSchema>;
export type ChatMessage = { role: "user" | "assistant"; content: string };

/** One line of the newline-delimited stream the app's AI route sends back. */
export type AiStreamLine = { t: "d"; v: string } | { t: "e"; v: string } | { t: "done" };
