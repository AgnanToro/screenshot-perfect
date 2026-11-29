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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Application architecture

- Keep public catalogue reads in a server function with a publishable client and TanStack Query loaders; SSR must never use privileged credentials for public data.
- Keep signed-in pages under the client-only authenticated layout and admin checks in database policies/RPCs; a page guard alone is not authorization.
- Keep pricing and order lifecycle transitions transactional in database RPCs; checkout must use current catalogue prices and pickup redemption must be atomic.
- Keep private design/proof files in owner-prefixed storage paths and generated media as asset pointers; customer files must not be public.
- Keep shared store models and validation in src/lib/store, reusable views in src/components/store, and visual styles/tokens in src/styles.css; this separates rules from presentation.
- Store retail/wholesale prices and size surcharges on products, and calculate per cart line in both shared helpers and checkout RPC; server totals remain authoritative.
