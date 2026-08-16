# Lumens v2 Build Plan

This is a full rebuild of the app to the Lumens spec. It's a very large scope, so I'll deliver in verified phases. Each phase is shippable on its own.

## Phase 1 — Foundation (DB + Auth + Shell)

1. **Database migration** — drop/replace existing chat tables with full Lumens schema (profiles, wallets, ledger_entries + view, transactions, contacts, conversations, messages, budget_categories, push_subscriptions), triggers (auto-profile+wallet on signup, ledger immutability, updated_at), and all RLS policies + GRANTs. Storage buckets `avatars` (public) and `media` (private).
2. **Design tokens** — rewrite `src/styles.css` with Lumens dark glassmorphic palette, Syne + DM Sans fonts.
3. **App shell** — replace giant `src/routes/index.tsx` with a clean route + screen architecture:
   - `useAuth` + `useProfile` hooks
   - Welcome → SignUp (3 steps) → SignIn flow
   - Bottom nav with 6 tabs (Home, Analytics, Wallet, Chat, Calls, Profile)
   - Reusable `<PinGate>` (bcryptjs)
4. **Home screen** — greeting, balance hero (from `wallet_balances` view), quick actions, recent transactions list (empty state if none).

## Phase 2 — Wallet + Analytics + Send Money

5. **Wallet screen** — Cards/Assets tabs, horizontal scroll-snap carousel, domicile card with PIN-gated reveal, Assets empty state.
6. **Send Money sheet** — 3 steps with PIN gate; writes `transactions` + ledger entries via a server function (service-role) for atomicity.
7. **Analytics screen** — Spending tab with real category aggregation from transactions; Add Category sheet. Credit tab placeholder.
8. **QR Pay** — scanner + own QR code (`qrcode` package).

## Phase 3 — Social (Find People + Chat)

9. **Find People** — profile search by username/display_name/email; send contact request.
10. **Chat tab** — pending requests (accept/decline), confirmed contacts list, unread badges, presence dots via Realtime.
11. **Chat view** — glassmorphic bubbles, realtime messages, delivery ticks, image upload to `media` bucket, voice notes (MediaRecorder), in-chat payment trigger, prototype symmetric encryption (clearly commented for production replacement).

## Phase 4 — Calls + Profile + Polish

12. **Calls screen** — search any user, call history, voice-call full-screen UI with Realtime broadcast signalling (commented as WebRTC placeholder), incoming-call overlay.
13. **Profile screen** — own data only, edit display_name/bio/phone, avatar upload, settings menu, logout clears state.
14. **PWA + mobile polish** — manifest, safe-area insets, pull-to-refresh, haptics, image compression.

## Technical notes

- Stack: TanStack Start + React + Supabase (Lovable Cloud). Server-side writes that bypass RLS use `createServerFn` with `requireSupabaseAuth`, calling `supabaseAdmin` for ledger atomicity.
- Auth: email/password + Google OAuth (default per Lovable Cloud guidelines).
- Realtime: `messages` (INSERT), `contacts` (UPDATE), presence on `profiles`.
- New npm deps: `bcryptjs`, `qrcode`, `browser-image-compression`, `@types/bcryptjs`, `@types/qrcode`.
- Existing `src/lib/chat/RealtimeChat.tsx` and the old monolithic `index.tsx` will be removed and replaced with a clean per-screen structure under `src/routes/` and `src/components/lumens/`.

## Scope confirmation

This is multi-day-scale work. I'll start with **Phase 1** in this turn (migration + shell + auth + Home), verify it builds and the auth+home loop works, then proceed phase-by-phase in follow-up turns. Approve to start, or tell me to reorder/cut.
