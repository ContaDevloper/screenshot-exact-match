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

- Pix payments go through Mercado Pago from server functions in src/lib/shop.functions.ts; orders are only marked paid after re-fetching the payment from Mercado Pago (webhook and polling share syncPayment), so client or webhook bodies are never trusted. The polling path is bound to the buyer: getOrder filters by user_id and the payment's external_reference must equal that order, so a signed-in user can only sync their own order.
- Product files live in the private `product-files` bucket and are delivered only via short-lived signed URLs for paid orders; public buckets are blocked in this workspace, so product images are URLs or bundled assets.
- Third-party submissions use seller_listings, published products, and a separate robux_sales ledger to preserve legacy Pix orders; writes and signed uploads are authenticated server functions, with admin-only publication and settlement confirmation.
- Public Roblox purchase creation remains fail-closed; only the inactive Flying Wood fixture can be purchased by its verified admin owner through the Tree Incremental server script, which checks a pending order before prompting and confirms ownership after purchase. No client-supplied identity, screenshot, or claimed payment may grant entitlement.
- Roblox Studio server scripts and the non-executable test model live in roblox/; they derive identity from the server Player and keep shared credentials in Roblox Secrets Store.
- Shared private-page metadata is generated through page-head.ts so each protected content route has its own complete title and social description.
- Roblox identity linking uses authenticated PIN issuance and a shared-secret-protected TanStack public endpoint; database functions atomically claim PINs and sync profiles with roblox_identities to prevent replay and duplicate ownership. Profiles are owner-read-only; browsers cannot self-verify or choose codes.
- Verification uses private per-user Realtime doorbells and a read-back on reconnect, focus and periodic fallback; notifications contain no PIN or identity data. Game scripts must derive identity from the server Player and use Roblox Secrets Store, never client credentials.
- Promoter attribution and manual settlements use a row-locked, admin-authorized database RPC on paid robux_sales; the generated promoter commission stays separate from seller settlements so attribution cannot confirm payment or overwrite the store ledger.
- The promoter's 10% of net is deducted from the seller's share (`sellerTakeHomeFor`), not from the NRG commission: an indicated sale leaves the seller 80% of net and the seller-facing panels must always show it.
