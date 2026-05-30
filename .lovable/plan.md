# Real-time chat, calls, and notifications

## 1. Enable Lovable Cloud + Auth
Real messaging requires user accounts so messages can be routed and contacts confirmed.
- Enable Lovable Cloud (Supabase under the hood).
- Add email/password + Google sign-in.
- Gate the **Chat phase** behind login. Wallet phase keeps its existing 4-digit PIN.
- Each user gets a `profiles` row with `display_name`, `avatar_url`, `phone`, `bio`, `last_seen`.

## 2. Database schema (new migration)
- `profiles` — public-readable, self-writable.
- `contacts(owner_id, contact_user_id, status: pending|accepted|blocked)` — confirmed contacts only see each other's full profile.
- `conversations(id, type: direct|group, name, avatar_url, created_by)`.
- `conversation_members(conversation_id, user_id, role, joined_at, last_read_at)`.
- `messages(id, conversation_id, sender_id, body, attachment_url, reply_to, created_at, edited_at, deleted_at)`.
- `calls(id, conversation_id, room_name, type: audio|video|group, started_by, started_at, ended_at, participants jsonb)`.
- `push_subscriptions(user_id, endpoint, p256dh, auth)` — for Web Push.
- All tables: RLS scoped by membership; explicit GRANTs to `authenticated` + `service_role`.

## 3. Realtime messaging UI
Replace the mock chat list in `src/routes/index.tsx` with live data:
- Conversation list shows contact avatar/name (from profile of the other member) with last message + unread badge.
- Chat view subscribes to `postgres_changes` on `messages` filtered by `conversation_id` for instant delivery.
- Typing indicator via Supabase Realtime `broadcast`.
- Read receipts update `conversation_members.last_read_at` on view.
- Profile sheet: tap header to see confirmed contact's photo, name, phone, bio, last seen.

## 4. Contacts
- "Find" tab: search profiles by display name/phone, send contact request.
- Pending/accepted handled via `contacts.status`. Only `accepted` contacts can start a chat and see full profile.

## 5. Calls (Jitsi Meet)
- "Call" and "Video" buttons in chat header create a `calls` row with a random `room_name` (`lumens-<uuid>`) and broadcast an "incoming call" event to other members.
- Call screen embeds `https://meet.jit.si/<room_name>` in an `<iframe allow="camera; microphone; fullscreen; display-capture">`.
- **Group call link**: in any group conversation, "Start group call" creates a shareable join link `/?join=<room_name>`; tapping it opens the Jitsi room directly.
- **Call history** screen lists past `calls` rows with type icon, duration (`ended_at − started_at`), participants, and a "Call back" button.

## 6. Notifications
**In-app:** sonner toast on every new message in a conversation that isn't currently open + unread badge counts on the chat list and floating nav.

**Browser push (when tab closed):**
- Register a service worker (`/sw.js`) that handles `push` events and shows native notifications.
- Prompt for permission on first chat-phase entry.
- Server function generates VAPID keys → stored in `push_subscriptions`.
- On new message insert, a Postgres trigger calls a server route `/api/public/send-push` (HMAC-signed) which sends Web Push to all members except the sender.
- Will need a `VAPID_PRIVATE_KEY` secret (I'll generate via `web-push` and ask you to store it).

## 7. Notes / trade-offs
- The existing index.tsx is one giant file (~3k lines). I'll keep it that way and add new screens inline to match the current pattern rather than refactor.
- Jitsi Meet's free server has no API key but also no SLA — fine for prototyping; swap to Daily later if needed.
- Web Push setup uses one secret (`VAPID_PRIVATE_KEY`); public key is stored in `profiles` config table or env var.

## Deliverable order
1. Enable Cloud → migration → auth screens.
2. Chat list + chat view with realtime messages + profile sheet.
3. Contacts (Find/add/accept).
4. Jitsi call screen + call history + group link.
5. In-app notifications + Web Push.

Each step is verified in the preview before moving on. Approve and I'll start with step 1.
