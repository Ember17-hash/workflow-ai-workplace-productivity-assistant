import { createFileRoute } from "@tanstack/react-router";
import { aiRequestSchema } from "@/lib/ai-schema";

const json = (error: string, status: number) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return json("The request could not be read. Please try again.", 400);
        }
        const parsed = aiRequestSchema.safeParse(raw);
        if (!parsed.success) {
          return json("Some of the details are missing or too long. Check them and try again.", 400);
        }
        const { streamAi } = await import("@/lib/ai.server");
        return streamAi(parsed.data);
      },
    },
  },
});
