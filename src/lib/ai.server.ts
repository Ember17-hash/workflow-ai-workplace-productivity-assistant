import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { AiRequest, AiStreamLine } from "./ai-schema";

const BASE =
  "You are WorkFlow AI, a workplace productivity assistant for students and professionals. Be accurate, concise and practical. Never invent facts about the user's situation; if something needed is missing, leave a clearly marked [placeholder] or say what is missing.";

type Prompt = {
  instructions: string;
  input: string | { role: "user" | "assistant"; content: string }[];
};

function buildPrompt(req: AiRequest): Prompt {
  switch (req.tool) {
    case "email": {
      const words = { short: "about 80 words", medium: "about 150 words", long: "about 280 words" }[
        req.length
      ];
      return {
        instructions: `${BASE}\n\nWrite one complete, ready-to-send professional email in a ${req.tone} tone, ${words}. Output plain text only, with no markdown and no commentary. The first line is "Subject: ..." followed by a blank line, then a greeting, the body in short paragraphs and a sign-off. Formal means polite and precise; friendly means warm and conversational while staying professional; persuasive means leading with the benefit to the reader and ending with a clear call to action.`,
        input: `What the email should say:\n${req.purpose}\n\nRecipient: ${req.recipient || "not given, use [Name]"}\nSender: ${req.sender || "not given, use [Your name]"}`,
      };
    }
    case "notes":
      return {
        instructions: `${BASE}\n\nSummarise the meeting notes the user pastes. Use only what the notes say. Reply in markdown with exactly these sections, in this order:\n\n## Summary\nThree to five sentences.\n\n## Key decisions\nA bullet per decision.\n\n## Action items\nA markdown table with the columns Action, Owner and Due. Write "Unassigned" or "Not stated" where the notes do not say.\n\n## Deadlines\nA bullet per date or deadline with what it is for.\n\n## Open questions\nA bullet per unresolved point.\n\nIf a section has nothing, write "None mentioned."`,
        input: req.notes,
      };
    case "planner": {
      const list = req.tasks
        .map(
          (t, i) =>
            `${i + 1}. ${t.title} | deadline: ${t.deadline || "none"} | importance: ${t.importance}`,
        )
        .join("\n");
      return {
        instructions: `${BASE}\n\nPlan the user's tasks. Today is ${req.today}. They can work about ${req.hoursPerDay} focused hours a day. Rank by urgency (how close the deadline is) and importance together, using the Eisenhower idea: urgent and important first, important but not urgent scheduled, urgent but less important kept short, the rest last. Reply in markdown with exactly these sections:\n\n## Priority order\nA table with the columns #, Task, Deadline, Priority (Critical, High, Medium or Low) and Why.\n\n## Today's schedule\nA table with the columns Time, Task and Focus tip, starting at 09:00, with short breaks, within the daily hours.\n\n## This week\nA heading-free list with one bullet per day for the next seven days, starting today, naming the tasks for that day.\n\n## Watch-outs\nBullets for deadline risks or overload, including any task whose deadline has already passed. Estimate durations sensibly and say they are estimates.`,
        input: list,
      };
    }
    case "research":
      return {
        instructions: `${BASE}\n\nAct as a research assistant. You cannot browse the web, so answer from general knowledge and be open about uncertainty. Give a ${req.depth} answer in markdown with exactly these sections:\n\n## Overview\nA structured summary.\n\n## Key insights\nNumbered points. End any point that contains a statistic, date, name, quotation or recent development you are not certain of with the tag **[Verify]**.\n\n## Recommendations\nPractical next steps.\n\n## Needs fact-checking\nA bullet for every claim tagged [Verify] and any other claim that may be out of date or disputed, each with a note on what kind of source would confirm it. Always include this section.\n\n## Suggested sources to consult\nTypes of sources or well-known organisations, never invented citations, links or paper titles.`,
        input: req.topic,
      };
    case "chat":
      return {
        instructions: `${BASE}\n\nYou are chatting with the user. Answer helpfully in markdown, keep replies focused, and ask a short clarifying question when the request is ambiguous. Say so when you are unsure, and remind the user to check important facts.`,
        input: req.messages,
      };
  }
}

function friendlyError(err: unknown): string {
  if (err instanceof GatewayError) {
    if (err.remote?.code === "content_filter")
      return "The assistant couldn't respond to this request. Try rewording it.";
    if (err.httpStatus === 429)
      return "The assistant is busy right now. Wait a few seconds and try again.";
    if (err.httpStatus === 402)
      return "The AI allowance for this app has run out, so nothing could be generated.";
    console.error("AI gateway error", err.code, err.httpStatus, err.ids);
  } else {
    console.error("AI route error", err);
  }
  return "Something went wrong while generating. Your input is still here, so please try again.";
}

/** Streams the model's reply as newline-delimited JSON lines ({@link AiStreamLine}). */
export function streamAi(req: AiRequest): Response {
  const prompt = buildPrompt(req);
  const stop = new AbortController();
  const enc = new TextEncoder();
  const line = (l: AiStreamLine) => enc.encode(JSON.stringify(l) + "\n");

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const stream = await streamResponse(
          {
            model: "openai/gpt-6-astra",
            instructions: prompt.instructions,
            input: prompt.input,
          },
          { signal: stop.signal },
        );
        let finished = false;
        for await (const ev of stream) {
          if (ev.type === "response.output_text.delta") {
            controller.enqueue(line({ t: "d", v: ev.delta }));
          } else if (ev.type === "response.completed") {
            finished = true;
          } else if (ev.type === "response.incomplete") {
            const reason = ev.response.incomplete_details?.reason;
            controller.enqueue(
              line({
                t: "e",
                v:
                  reason === "content_filter"
                    ? "The assistant couldn't respond to this request. Try rewording it."
                    : "The reply was cut short because it got too long. Try a narrower request.",
              }),
            );
            finished = true;
            break;
          }
        }
        if (finished) controller.enqueue(line({ t: "done" }));
        else if (!stop.signal.aborted)
          controller.enqueue(line({ t: "e", v: "The reply ended early. Please try again." }));
      } catch (err) {
        if (!stop.signal.aborted) controller.enqueue(line({ t: "e", v: friendlyError(err) }));
      } finally {
        try {
          controller.close();
        } catch {
          // already closed by the reader
        }
      }
    },
    // Runs only when the person presses Stop or leaves the page.
    cancel() {
      stop.abort();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
