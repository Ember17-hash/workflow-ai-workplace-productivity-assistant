<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All AI calls go through the one streaming server route `src/routes/api/ai.ts`, which validates with `src/lib/ai-schema.ts` and builds prompts in `src/lib/ai.server.ts`. Why: prompts and the gateway key stay on the server, and the client can never send its own instructions.
- Tool pages use `useAiStream` plus the shared `ToolPage` and `OutputPanel` components. Why: every tool gets the same loading, error, edit and copy behaviour.
- The tool list (titles, paths, icons) lives in `src/lib/tools.ts`. Why: the menu, dashboard and page headers stay in sync.
- Badges, focus-timer preferences, the visitor's name and the celebration switch live in `useGamification` (rules in `src/lib/gamification.ts`) and are saved in the browser's localStorage; tool pages feed it only through `useActivity().add`. Why: the user asked for local storage, and the five tool pages stay untouched.
- The focus countdown lives in `FocusTimerProvider` in `__root.tsx`, not in the `/focus` page. Why: the timer must keep running while the user works in another tool.
