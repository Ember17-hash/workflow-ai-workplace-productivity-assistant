import { useCallback, useEffect, useRef, useState } from "react";
import type { AiRequest, AiStreamLine } from "@/lib/ai-schema";

export type AiStatus = "idle" | "loading" | "done" | "error";

const NETWORK_ERROR = "Couldn't reach the assistant. Check your connection and try again.";

/**
 * Sends one request to the app's AI route and exposes the reply as it streams in.
 * `run` resolves with the full text, or null when it failed or was stopped empty.
 */
export function useAiStream() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<AiStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const stop = useCallback(() => controller.current?.abort(), []);

  const reset = useCallback(() => {
    controller.current?.abort();
    setText("");
    setError(null);
    setStatus("idle");
  }, []);

  const run = useCallback(async (payload: AiRequest): Promise<string | null> => {
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    setText("");
    setError(null);
    setStatus("loading");

    let full = "";
    let failure: string | null = null;
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const body: unknown = await res.json().catch(() => null);
        const message =
          body && typeof body === "object" && "error" in body && typeof body.error === "string"
            ? body.error
            : "The assistant is unavailable right now. Please try again shortly.";
        throw new Error(message);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let ended = false;
      const handle = (raw: string) => {
        if (!raw.trim()) return;
        const line = JSON.parse(raw) as AiStreamLine;
        if (line.t === "d") {
          full += line.v;
          setText(full);
        } else if (line.t === "e") {
          failure = line.v;
          ended = true;
        } else {
          ended = true;
        }
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const l of lines) handle(l);
      }
      handle(buffer);
      if (!ended) failure = "The reply ended early. Please try again.";
    } catch (err) {
      if (ctrl.signal.aborted) {
        // The person pressed Stop: keep whatever arrived.
        if (controller.current === ctrl) setStatus(full ? "done" : "idle");
        return full || null;
      }
      failure = err instanceof TypeError ? NETWORK_ERROR : err instanceof Error ? err.message : NETWORK_ERROR;
    }

    if (controller.current !== ctrl) return null;
    if (failure) {
      setError(failure);
      setStatus("error");
      return null;
    }
    setStatus("done");
    return full;
  }, []);

  return { text, setText, status, error, run, stop, reset };
}
