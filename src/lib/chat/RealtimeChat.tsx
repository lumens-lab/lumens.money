import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ChevronLeft, Send, Phone, Video, Users, Search, X, Plus, UserPlus,
  PhoneCall, PhoneIncoming, PhoneMissed, PhoneOutgoing, Mail, Lock,
  Bell, BellOff, Link as LinkIcon, Copy, LogOut,
} from "lucide-react";

/* ─── Types ─── */
type Profile = { id: string; display_name: string; avatar_url: string | null; phone: string | null; bio: string | null; last_seen: string | null };
type Conversation = { id: string; type: "direct" | "group"; name: string | null; avatar_url: string | null; created_by: string | null; last_message_at: string; created_at: string };
type Message = { id: string; conversation_id: string; sender_id: string; body: string | null; attachment_url: string | null; created_at: string; deleted_at: string | null };
type Call = { id: string; conversation_id: string | null; room_name: string; type: "audio" | "video" | "group"; started_by: string | null; started_at: string; ended_at: string | null; participants: any };
type Contact = { id: string; owner_id: string; contact_user_id: string; status: "pending" | "accepted" | "blocked"; created_at: string };

type View = "list" | "chat" | "find" | "calls" | "call";

/* ─── Styles ─── */
const AC = "#5eead4"; const W = "#ffffff"; const S = "rgba(255,255,255,0.55)"; const S2 = "rgba(255,255,255,0.35)";
const card: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, boxShadow: "0 4px 16px rgba(0,0,0,0.18)" };
const fullOverlay: React.CSSProperties = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", zIndex: 12 };

/* ─── Helpers ─── */
function initialsOf(name: string | null | undefined) {
  if (!name) return "?";
  return name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}
function fmtTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}
function Avatar({ name, url, size = 44, online }: { name?: string | null; url?: string | null; size?: number; online?: boolean }) {
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: "50%",
        background: url ? `center/cover url(${url})` : "linear-gradient(135deg,#5eead4,#06b6d4)",
        display: "flex", alignItems: "center", justifyContent: "center", color: "#001535",
        fontWeight: 800, fontSize: size * 0.36,
      }}>
        {!url && initialsOf(name)}
      </div>
      {online && <span style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: "#10b981", border: "2px solid #001535" }} />}
    </div>
  );
}

/* ─── Notifications ─── */
async function ensureNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const res = await Notification.requestPermission();
  return res === "granted";
}
async function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try { await navigator.serviceWorker.register("/sw.js"); } catch (e) { /* ignore */ }
}
async function showChatNotification(title: string, body: string, conversationId?: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  if (document.visibilityState === "visible") return; // in-app toast handles foreground
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) { await reg.showNotification(title, { body, icon: "/favicon.ico", data: { conversationId } }); }
    else { new Notification(title, { body }); }
  } catch (_) { /* ignore */ }
}

/* ─── Auth Screen ─── */
function AuthScreen({ onAuthed }: { onAuthed: () => void }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: name || email.split("@")[0] }, emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        toast.success("Check your email to confirm sign-up.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back!");
        onAuthed();
      }
    } catch (err: any) {
      toast.error(err?.message || "Authentication failed");
    } finally { setBusy(false); }
  };

  return (
    <div style={fullOverlay}>
      <div className="safe-top" style={{ padding: "60px 24px 20px" }}>
        <div style={{ fontSize: 30, fontWeight: 900, color: W, letterSpacing: -0.5 }}>lumens</div>
        <div style={{ color: S, fontSize: 14, marginTop: 6 }}>{mode === "signup" ? "Create your account" : "Sign in to start chatting"}</div>
      </div>
      <form onSubmit={submit} style={{ padding: "10px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
        {mode === "signup" && (
          <div style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12 }}>
            <UserPlus size={18} color={AC} />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Display name" style={{ flex: 1, background: "none", border: "none", color: W, outline: "none", fontSize: 14 }} />
          </div>
        )}
        <div style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12 }}>
          <Mail size={18} color={AC} />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={{ flex: 1, background: "none", border: "none", color: W, outline: "none", fontSize: 14 }} />
        </div>
        <div style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12 }}>
          <Lock size={18} color={AC} />
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" style={{ flex: 1, background: "none", border: "none", color: W, outline: "none", fontSize: 14 }} />
        </div>
        <button type="submit" disabled={busy} style={{ marginTop: 8, padding: "14px", borderRadius: 14, border: "none", background: AC, color: "#001535", fontWeight: 800, fontSize: 14, cursor: "pointer", opacity: busy ? 0.6 : 1 }}>
          {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
        </button>
        <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")} style={{ background: "none", border: "none", color: AC, fontSize: 13, marginTop: 4, cursor: "pointer" }}>
          {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
      </form>
    </div>
  );
}

/* ─── Main ─── */
export function RealtimeChat({ onExit }: { onExit?: () => void }) {
  const [session, setSession] = useState<any>(null);
  const [meProfile, setMeProfile] = useState<Profile | null>(null);
  const [view, setView] = useState<View>("list");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [membersByConv, setMembersByConv] = useState<Record<string, string[]>>({});
  const [profilesById, setProfilesById] = useState<Record<string, Profile>>({});
  const [lastMsgByConv, setLastMsgByConv] = useState<Record<string, Message>>({});
  const [unreadByConv, setUnreadByConv] = useState<Record<string, number>>({});
  const [openConvId, setOpenConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  const [callRoom, setCallRoom] = useState<{ name: string; conversationId?: string } | null>(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const openConvIdRef = useRef<string | null>(null);
  openConvIdRef.current = openConvId;
  const viewRef = useRef(view); viewRef.current = view;

  /* Auth ----------------------------------------------------------------- */
  useEffect(() => {
    registerServiceWorker();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    return () => sub.subscription.unsubscribe();
  }, []);

  const meId = session?.user?.id as string | undefined;

  /* Join link via ?join=room --------------------------------------------- */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const join = params.get("join");
    if (join && session) { setCallRoom({ name: join }); setView("call"); }
  }, [session]);

  /* Load my profile, conversations, contacts ----------------------------- */
  const loadAll = async () => {
    if (!meId) return;
    const { data: myProf } = await supabase.from("profiles").select("*").eq("id", meId).maybeSingle();
    if (myProf) setMeProfile(myProf as Profile);

    const { data: memberRows } = await supabase.from("conversation_members").select("conversation_id,user_id,last_read_at").eq("user_id", meId);
    const convIds = (memberRows || []).map((r: any) => r.conversation_id);
    const lastReadByConv: Record<string, string> = {};
    (memberRows || []).forEach((r: any) => { lastReadByConv[r.conversation_id] = r.last_read_at; });

    if (convIds.length === 0) { setConversations([]); setMembersByConv({}); setLastMsgByConv({}); setUnreadByConv({}); return; }

    const { data: convs } = await supabase.from("conversations").select("*").in("id", convIds).order("last_message_at", { ascending: false });
    setConversations((convs || []) as Conversation[]);

    const { data: allMembers } = await supabase.from("conversation_members").select("conversation_id,user_id").in("conversation_id", convIds);
    const byConv: Record<string, string[]> = {};
    (allMembers || []).forEach((m: any) => { (byConv[m.conversation_id] ||= []).push(m.user_id); });
    setMembersByConv(byConv);

    const otherIds = Array.from(new Set((allMembers || []).map((m: any) => m.user_id))).filter((id) => id !== meId);
    if (otherIds.length) {
      const { data: profs } = await supabase.from("profiles").select("*").in("id", otherIds);
      const map: Record<string, Profile> = {};
      (profs || []).forEach((p: any) => { map[p.id] = p; });
      setProfilesById((prev) => ({ ...prev, ...map }));
    }

    // Last message + unread per conversation
    const lastMap: Record<string, Message> = {};
    const unreadMap: Record<string, number> = {};
    await Promise.all(convIds.map(async (cid) => {
      const { data: last } = await supabase.from("messages").select("*").eq("conversation_id", cid).order("created_at", { ascending: false }).limit(1);
      if (last && last[0]) lastMap[cid] = last[0] as Message;
      const lr = lastReadByConv[cid];
      const { count } = await supabase.from("messages").select("*", { count: "exact", head: true }).eq("conversation_id", cid).gt("created_at", lr || "1970-01-01").neq("sender_id", meId);
      unreadMap[cid] = count || 0;
    }));
    setLastMsgByConv(lastMap);
    setUnreadByConv(unreadMap);

    const { data: cts } = await supabase.from("contacts").select("*").or(`owner_id.eq.${meId},contact_user_id.eq.${meId}`);
    setContacts((cts || []) as Contact[]);
    const ctOtherIds = Array.from(new Set((cts || []).flatMap((c: any) => [c.owner_id, c.contact_user_id]))).filter((id) => id !== meId);
    if (ctOtherIds.length) {
      const { data: profs } = await supabase.from("profiles").select("*").in("id", ctOtherIds);
      const map: Record<string, Profile> = {};
      (profs || []).forEach((p: any) => { map[p.id] = p; });
      setProfilesById((prev) => ({ ...prev, ...map }));
    }

    const { data: callRows } = await supabase.from("calls").select("*").or(`started_by.eq.${meId},conversation_id.in.(${convIds.join(",")})`).order("started_at", { ascending: false }).limit(50);
    setCalls((callRows || []) as Call[]);
  };
  useEffect(() => { if (meId) loadAll(); }, [meId]);

  /* Realtime subscriptions ----------------------------------------------- */
  useEffect(() => {
    if (!meId) return;
    const ch = supabase
      .channel("rt-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const m = payload.new as Message;
        if (!membersByConv[m.conversation_id]?.includes(meId) && conversations.find((c) => c.id === m.conversation_id) === undefined) return;
        setLastMsgByConv((prev) => ({ ...prev, [m.conversation_id]: m }));
        if (m.sender_id !== meId) {
          if (openConvIdRef.current === m.conversation_id && viewRef.current === "chat") {
            setMessages((prev) => [...prev, m]);
            supabase.from("conversation_members").update({ last_read_at: new Date().toISOString() }).eq("conversation_id", m.conversation_id).eq("user_id", meId).then(() => {});
          } else {
            setUnreadByConv((prev) => ({ ...prev, [m.conversation_id]: (prev[m.conversation_id] || 0) + 1 }));
            const sender = profilesById[m.sender_id];
            const senderName = sender?.display_name || "New message";
            toast(senderName, { description: m.body || "📎 Attachment" });
            showChatNotification(senderName, m.body || "📎 Attachment", m.conversation_id);
          }
        } else if (openConvIdRef.current === m.conversation_id) {
          setMessages((prev) => prev.find((x) => x.id === m.id) ? prev : [...prev, m]);
        }
        setConversations((prev) => {
          const found = prev.find((c) => c.id === m.conversation_id);
          if (!found) { loadAll(); return prev; }
          const updated = prev.map((c) => c.id === m.conversation_id ? { ...c, last_message_at: m.created_at } : c);
          updated.sort((a, b) => b.last_message_at.localeCompare(a.last_message_at));
          return updated;
        });
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "calls" }, (payload) => {
        const c = payload.new as Call;
        setCalls((prev) => [c, ...prev].slice(0, 50));
        if (c.started_by !== meId && c.conversation_id && membersByConv[c.conversation_id]?.includes(meId)) {
          const starter = profilesById[c.started_by || ""]?.display_name || "Someone";
          toast(`📞 Incoming ${c.type} call`, {
            description: `${starter} is calling`,
            action: { label: "Join", onClick: () => { setCallRoom({ name: c.room_name, conversationId: c.conversation_id || undefined }); setView("call"); } },
          });
          showChatNotification(`Incoming ${c.type} call`, `${starter} is calling`, c.conversation_id);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [meId, membersByConv, conversations, profilesById]);

  /* Open conversation ---------------------------------------------------- */
  const openConversation = async (convId: string) => {
    setOpenConvId(convId); setView("chat");
    const { data: msgs } = await supabase.from("messages").select("*").eq("conversation_id", convId).order("created_at", { ascending: true }).limit(200);
    setMessages((msgs || []) as Message[]);
    setUnreadByConv((prev) => ({ ...prev, [convId]: 0 }));
    await supabase.from("conversation_members").update({ last_read_at: new Date().toISOString() }).eq("conversation_id", convId).eq("user_id", meId!);
  };

  /* Send message --------------------------------------------------------- */
  const send = async () => {
    const body = input.trim(); if (!body || !openConvId || !meId) return;
    setInput("");
    const tmp = { id: `t-${Date.now()}`, conversation_id: openConvId, sender_id: meId, body, attachment_url: null, created_at: new Date().toISOString(), deleted_at: null } as Message;
    setMessages((prev) => [...prev, tmp]);
    const { data, error } = await supabase.from("messages").insert({ conversation_id: openConvId, sender_id: meId, body }).select("*").single();
    if (error) { toast.error(error.message); setMessages((prev) => prev.filter((x) => x.id !== tmp.id)); return; }
    setMessages((prev) => prev.map((x) => x.id === tmp.id ? (data as Message) : x));
  };

  /* Start a call --------------------------------------------------------- */
  const startCall = async (type: "audio" | "video" | "group", conversationId: string | null) => {
    if (!meId) return;
    const roomName = `lumens-${crypto.randomUUID().slice(0, 8)}`;
    const { error } = await supabase.from("calls").insert({ conversation_id: conversationId, room_name: roomName, type, started_by: meId });
    if (error) { toast.error(error.message); return; }
    setCallRoom({ name: roomName, conversationId: conversationId || undefined });
    setView("call");
  };

  /* End call ------------------------------------------------------------- */
  const endCall = async () => {
    if (callRoom) {
      await supabase.from("calls").update({ ended_at: new Date().toISOString() }).eq("room_name", callRoom.name).is("ended_at", null);
    }
    setCallRoom(null);
    setView(openConvId ? "chat" : "list");
  };

  /* Search people / contacts -------------------------------------------- */
  const runSearch = async (q: string) => {
    setSearch(q);
    if (!q.trim()) { setSearchResults([]); return; }
    const { data } = await supabase.from("profiles").select("*").or(`display_name.ilike.%${q}%,phone.ilike.%${q}%`).neq("id", meId!).limit(20);
    setSearchResults((data || []) as Profile[]);
  };

  const addContact = async (other: Profile) => {
    if (!meId) return;
    const { error } = await supabase.from("contacts").insert({ owner_id: meId, contact_user_id: other.id, status: "pending" });
    if (error) { toast.error(error.message); return; }
    toast.success(`Contact request sent to ${other.display_name}`);
    loadAll();
  };

  const acceptContact = async (c: Contact) => {
    await supabase.from("contacts").update({ status: "accepted" }).eq("id", c.id);
    // Mirror: add a reciprocal accepted row from me to them
    await supabase.from("contacts").upsert({ owner_id: meId!, contact_user_id: c.owner_id, status: "accepted" }, { onConflict: "owner_id,contact_user_id" });
    toast.success("Contact added");
    loadAll();
  };

  const startDirectChat = async (otherUserId: string) => {
    if (!meId) return;
    // Find existing direct conv with both members
    const candidateIds = conversations.filter((c) => c.type === "direct").map((c) => c.id);
    for (const cid of candidateIds) {
      const ms = membersByConv[cid] || [];
      if (ms.length === 2 && ms.includes(meId) && ms.includes(otherUserId)) { openConversation(cid); return; }
    }
    const { data: conv, error } = await supabase.from("conversations").insert({ type: "direct", created_by: meId }).select().single();
    if (error || !conv) { toast.error(error?.message || "Failed"); return; }
    await supabase.from("conversation_members").insert([
      { conversation_id: conv.id, user_id: meId },
      { conversation_id: conv.id, user_id: otherUserId },
    ]);
    await loadAll();
    openConversation(conv.id);
  };

  const startGroupCall = async () => {
    if (!meId) return;
    const room = `lumens-grp-${crypto.randomUUID().slice(0, 8)}`;
    await supabase.from("calls").insert({ conversation_id: openConvId, room_name: room, type: "group", started_by: meId });
    const link = `${window.location.origin}/?join=${room}`;
    try { await navigator.clipboard.writeText(link); toast.success("Group call link copied"); } catch { toast(link); }
    setCallRoom({ name: room, conversationId: openConvId || undefined });
    setView("call");
  };

  const acceptedContacts = useMemo(() => contacts.filter((c) => c.status === "accepted"), [contacts]);
  const pendingIncoming = useMemo(() => contacts.filter((c) => c.status === "pending" && c.contact_user_id === meId), [contacts, meId]);

  /* ─── Renders ─── */
  if (!session) return <AuthScreen onAuthed={() => {}} />;

  const otherMemberIdOf = (conv: Conversation) => (membersByConv[conv.id] || []).find((id) => id !== meId);

  /* Header */
  const Header = (
    <div className="safe-top" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar name={meProfile?.display_name} url={meProfile?.avatar_url} size={36} />
        <div>
          <div style={{ color: W, fontSize: 15, fontWeight: 700 }}>{meProfile?.display_name || "Me"}</div>
          <div style={{ color: S, fontSize: 11 }}>Online</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button onClick={() => setView("calls")} title="Call history" style={{ background: "rgba(255,255,255,0.06)", border: "none", color: W, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <PhoneCall size={16} />
        </button>
        <button onClick={() => setView("find")} title="Find people" style={{ background: "rgba(255,255,255,0.06)", border: "none", color: W, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <UserPlus size={16} />
        </button>
        <button onClick={async () => { const ok = await ensureNotificationPermission(); toast(ok ? "Notifications enabled" : "Notifications blocked"); }} title="Enable notifications" style={{ background: "rgba(255,255,255,0.06)", border: "none", color: W, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Bell size={16} />
        </button>
        <button onClick={async () => { await supabase.auth.signOut(); onExit?.(); }} title="Sign out" style={{ background: "rgba(255,255,255,0.06)", border: "none", color: W, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );

  /* List view */
  if (view === "list") {
    return (
      <div style={fullOverlay}>
        {Header}
        <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ flex: 1, color: W, fontWeight: 800, fontSize: 22 }}>Chats</div>
          <button onClick={() => setView("find")} style={{ background: AC, color: "#001535", border: "none", borderRadius: 12, padding: "8px 12px", fontWeight: 700, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <Plus size={14} /> New
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 140px" }}>
          {pendingIncoming.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ color: S, fontSize: 12, padding: "4px 6px" }}>Contact requests</div>
              {pendingIncoming.map((c) => {
                const p = profilesById[c.owner_id];
                return (
                  <div key={c.id} style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12, marginBottom: 8 }}>
                    <Avatar name={p?.display_name} url={p?.avatar_url} size={40} />
                    <div style={{ flex: 1 }}>
                      <div style={{ color: W, fontSize: 14, fontWeight: 600 }}>{p?.display_name || "Someone"}</div>
                      <div style={{ color: S, fontSize: 11 }}>Wants to connect</div>
                    </div>
                    <button onClick={() => acceptContact(c)} style={{ background: AC, color: "#001535", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Accept</button>
                  </div>
                );
              })}
            </div>
          )}
          {conversations.length === 0 && (
            <div style={{ ...card, padding: 20, textAlign: "center", color: S, fontSize: 13 }}>
              No chats yet. Tap <b style={{ color: AC }}>New</b> to find people and start a conversation.
            </div>
          )}
          {conversations.map((conv) => {
            const other = conv.type === "direct" ? profilesById[otherMemberIdOf(conv) || ""] : null;
            const name = conv.type === "group" ? (conv.name || "Group chat") : (other?.display_name || "Unknown");
            const last = lastMsgByConv[conv.id];
            const unread = unreadByConv[conv.id] || 0;
            return (
              <button key={conv.id} onClick={() => openConversation(conv.id)} style={{ ...card, width: "100%", display: "flex", alignItems: "center", gap: 12, padding: 12, marginBottom: 8, textAlign: "left", cursor: "pointer" }}>
                <Avatar name={name} url={conv.type === "group" ? conv.avatar_url : other?.avatar_url} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: W, fontSize: 14, fontWeight: 600 }}>{name}</span>
                    <span style={{ color: S, fontSize: 11 }}>{last ? fmtTime(last.created_at) : ""}</span>
                  </div>
                  <div style={{ color: S, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>
                    {last ? (last.sender_id === meId ? "You: " : "") + (last.body || "📎") : "No messages yet"}
                  </div>
                </div>
                {unread > 0 && <div style={{ background: AC, color: "#001535", borderRadius: 12, minWidth: 22, height: 22, padding: "0 6px", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{unread}</div>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* Find people */
  if (view === "find") {
    return (
      <div style={fullOverlay}>
        <div className="safe-top" style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={() => setView("list")} style={{ background: "none", border: "none", color: W, padding: 8, cursor: "pointer" }}><ChevronLeft size={22} /></button>
          <div style={{ color: W, fontSize: 17, fontWeight: 700 }}>Find people</div>
        </div>
        <div style={{ padding: "12px 16px" }}>
          <div style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12 }}>
            <Search size={16} color={S as any} />
            <input value={search} onChange={(e) => runSearch(e.target.value)} placeholder="Search name or phone" style={{ flex: 1, background: "none", border: "none", color: W, outline: "none", fontSize: 14 }} />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 140px" }}>
          {acceptedContacts.length > 0 && search === "" && (
            <>
              <div style={{ color: S, fontSize: 12, padding: "8px 6px" }}>Your contacts</div>
              {acceptedContacts.map((c) => {
                const otherId = c.owner_id === meId ? c.contact_user_id : c.owner_id;
                const p = profilesById[otherId];
                if (!p) return null;
                return (
                  <div key={c.id} style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12, marginBottom: 8 }}>
                    <Avatar name={p.display_name} url={p.avatar_url} />
                    <div style={{ flex: 1 }}>
                      <div style={{ color: W, fontSize: 14, fontWeight: 600 }}>{p.display_name}</div>
                      <div style={{ color: S, fontSize: 11 }}>{p.phone || p.bio || "Tap to chat"}</div>
                    </div>
                    <button onClick={() => startDirectChat(otherId)} style={{ background: AC, color: "#001535", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Chat</button>
                  </div>
                );
              })}
            </>
          )}
          {search !== "" && (
            <>
              <div style={{ color: S, fontSize: 12, padding: "8px 6px" }}>Search results</div>
              {searchResults.length === 0 && <div style={{ color: S, padding: 12, fontSize: 13 }}>No matches.</div>}
              {searchResults.map((p) => {
                const existing = contacts.find((c) => (c.owner_id === meId && c.contact_user_id === p.id) || (c.contact_user_id === meId && c.owner_id === p.id));
                return (
                  <div key={p.id} style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12, marginBottom: 8 }}>
                    <Avatar name={p.display_name} url={p.avatar_url} />
                    <div style={{ flex: 1 }}>
                      <div style={{ color: W, fontSize: 14, fontWeight: 600 }}>{p.display_name}</div>
                      <div style={{ color: S, fontSize: 11 }}>{p.phone || p.bio || ""}</div>
                    </div>
                    {existing?.status === "accepted" ? (
                      <button onClick={() => startDirectChat(p.id)} style={{ background: AC, color: "#001535", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Chat</button>
                    ) : existing ? (
                      <span style={{ color: S, fontSize: 11 }}>{existing.status}</span>
                    ) : (
                      <button onClick={() => addContact(p)} style={{ background: "rgba(94,234,212,0.15)", color: AC, border: "1px solid rgba(94,234,212,0.3)", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Add</button>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    );
  }

  /* Call history */
  if (view === "calls") {
    return (
      <div style={fullOverlay}>
        <div className="safe-top" style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={() => setView("list")} style={{ background: "none", border: "none", color: W, padding: 8, cursor: "pointer" }}><ChevronLeft size={22} /></button>
          <div style={{ color: W, fontSize: 17, fontWeight: 700, flex: 1 }}>Calls</div>
          <button onClick={() => startCall("group", null)} title="Start group call" style={{ background: AC, color: "#001535", border: "none", borderRadius: 12, padding: "8px 12px", fontWeight: 700, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <Video size={14} /> New
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "12px 12px 140px" }}>
          {calls.length === 0 && <div style={{ ...card, padding: 20, textAlign: "center", color: S, fontSize: 13 }}>No calls yet.</div>}
          {calls.map((c) => {
            const outgoing = c.started_by === meId;
            const peer = c.started_by && c.started_by !== meId ? profilesById[c.started_by] : null;
            const dur = c.ended_at ? Math.max(1, Math.round((+new Date(c.ended_at) - +new Date(c.started_at)) / 1000)) : null;
            const Icon = !c.ended_at ? PhoneIncoming : outgoing ? PhoneOutgoing : PhoneMissed;
            return (
              <div key={c.id} style={{ ...card, display: "flex", alignItems: "center", gap: 10, padding: 12, marginBottom: 8 }}>
                <Avatar name={peer?.display_name || "Group"} url={peer?.avatar_url} size={40} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: W, fontSize: 14, fontWeight: 600 }}>{peer?.display_name || (c.type === "group" ? "Group call" : "Call")}</div>
                  <div style={{ color: S, fontSize: 11, display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                    <Icon size={12} /> {fmtTime(c.started_at)} · {c.type}{dur ? ` · ${Math.floor(dur / 60)}:${String(dur % 60).padStart(2, "0")}` : " · ongoing"}
                  </div>
                </div>
                <button onClick={() => { setCallRoom({ name: c.room_name, conversationId: c.conversation_id || undefined }); setView("call"); }} style={{ background: "rgba(94,234,212,0.15)", color: AC, border: "1px solid rgba(94,234,212,0.3)", borderRadius: 10, padding: "6px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Join</button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* Active call (Jitsi) */
  if (view === "call" && callRoom) {
    const link = `${typeof window !== "undefined" ? window.location.origin : ""}/?join=${callRoom.name}`;
    return (
      <div style={{ ...fullOverlay, background: "#000" }}>
        <div className="safe-top" style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "rgba(0,0,0,0.6)" }}>
          <button onClick={endCall} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: W, padding: 8, borderRadius: 10, cursor: "pointer" }}><X size={18} /></button>
          <div style={{ flex: 1, color: W, fontWeight: 700, fontSize: 14 }}>{callRoom.name}</div>
          <button onClick={async () => { try { await navigator.clipboard.writeText(link); toast.success("Link copied"); } catch { toast(link); } }} title="Copy join link" style={{ background: "rgba(255,255,255,0.1)", border: "none", color: W, padding: 8, borderRadius: 10, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <LinkIcon size={14} /> <span style={{ fontSize: 12 }}>Share</span>
          </button>
        </div>
        <iframe
          src={`https://meet.jit.si/${encodeURIComponent(callRoom.name)}#userInfo.displayName=%22${encodeURIComponent(meProfile?.display_name || "Guest")}%22`}
          allow="camera; microphone; fullscreen; display-capture; autoplay"
          style={{ flex: 1, border: "none", width: "100%" }}
        />
        <div className="safe-bottom" style={{ padding: 12, background: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center" }}>
          <button onClick={endCall} style={{ background: "#ef4444", border: "none", color: W, borderRadius: 999, padding: "12px 22px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
            <Phone size={16} /> End call
          </button>
        </div>
      </div>
    );
  }

  /* Chat view */
  if (view === "chat" && openConvId) {
    const conv = conversations.find((c) => c.id === openConvId);
    const other = conv?.type === "direct" ? profilesById[otherMemberIdOf(conv!) || ""] : null;
    const name = conv?.type === "group" ? (conv.name || "Group chat") : (other?.display_name || "Chat");
    return (
      <div style={fullOverlay}>
        <div className="safe-top" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={() => { setView("list"); setOpenConvId(null); }} style={{ background: "none", border: "none", color: W, padding: 8, cursor: "pointer" }}><ChevronLeft size={22} /></button>
          <Avatar name={name} url={conv?.type === "group" ? conv.avatar_url : other?.avatar_url} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: W, fontWeight: 700, fontSize: 14 }}>{name}</div>
            {other && <div style={{ color: S, fontSize: 11 }}>{other.phone || other.bio || ""}</div>}
            {conv?.type === "group" && <div style={{ color: S, fontSize: 11 }}>{(membersByConv[conv.id] || []).length} members</div>}
          </div>
          <button onClick={() => startCall("audio", openConvId)} title="Voice call" style={{ background: "rgba(255,255,255,0.06)", border: "none", color: W, padding: 8, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Phone size={16} /></button>
          <button onClick={() => startCall("video", openConvId)} title="Video call" style={{ background: "rgba(255,255,255,0.06)", border: "none", color: W, padding: 8, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Video size={16} /></button>
          {conv?.type === "group" && (
            <button onClick={startGroupCall} title="Group call link" style={{ background: AC, color: "#001535", border: "none", padding: 8, borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Users size={16} /></button>
          )}
        </div>
        <ChatMessages messages={messages} meId={meId!} profilesById={profilesById} />
        <div className="safe-bottom" style={{ padding: "10px 12px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type a message…" style={{ flex: 1, padding: "11px 16px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, color: W, fontSize: 14, outline: "none" }} />
            <button onClick={send} disabled={!input.trim()} style={{ background: AC, color: "#001535", border: "none", borderRadius: "50%", width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: input.trim() ? 1 : 0.5 }}><Send size={16} /></button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function ChatMessages({ messages, meId, profilesById }: { messages: Message[]; meId: string; profilesById: Record<string, Profile> }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
      {messages.map((m) => {
        const mine = m.sender_id === meId;
        const sender = profilesById[m.sender_id];
        return (
          <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", marginBottom: 8 }}>
            <div style={{ maxWidth: "78%" }}>
              {!mine && sender && <div style={{ color: S, fontSize: 10, marginBottom: 2, marginLeft: 4 }}>{sender.display_name}</div>}
              <div style={{
                padding: "10px 14px", borderRadius: 18,
                background: mine ? "rgba(94,234,212,0.2)" : "rgba(255,255,255,0.07)",
                color: W, fontSize: 13.5, lineHeight: 1.4,
                border: mine ? "1px solid rgba(94,234,212,0.25)" : "1px solid rgba(255,255,255,0.08)",
                wordBreak: "break-word",
              }}>{m.body}</div>
              <div style={{ color: S2, fontSize: 10, marginTop: 2, textAlign: mine ? "right" : "left" }}>{fmtTime(m.created_at)}</div>
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
