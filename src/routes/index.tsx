import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import bcrypt from "bcryptjs";
import {
  Home,
  BarChart2,
  Wallet as WalletIcon,
  MessageCircle,
  Phone,
  User as UserIcon,
  Bell,
  Send,
  QrCode,
  Download,
  ArrowDownLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Search,
  LogOut,
  Loader2,
  Check,
  X,
  ArrowLeft,
  Camera,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/lumens/useAuth";
import { formatZAR, greeting, initials, relativeTime } from "@/lib/lumens/format";
import type { Profile, Wallet, Transaction } from "@/lib/lumens/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumens — Pay. Chat. Belong." },
      {
        name: "description",
        content: "Lumens: encrypted payments, chat, and a wallet built for Africa.",
      },
      { property: "og:title", content: "Lumens — Pay. Chat. Belong." },
      {
        property: "og:description",
        content: "Encrypted P2P payments, chat, and wallet for South Africa.",
      },
    ],
  }),
  component: LumensApp,
});

/* ============================================================
   ROOT APP
   ============================================================ */
function LumensApp() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!user) return <AuthFlow />;
  return <MainApp userId={user.id} email={user.email ?? ""} />;
}

/* ============================================================
   AUTH FLOW — Welcome / SignIn / SignUp
   ============================================================ */
type AuthScreen = "welcome" | "signin" | "signup";

function AuthFlow() {
  const [screen, setScreen] = useState<AuthScreen>("welcome");
  if (screen === "signin")
    return (
      <SignInScreen onBack={() => setScreen("welcome")} onSwitch={() => setScreen("signup")} />
    );
  if (screen === "signup")
    return <SignUpFlow onBack={() => setScreen("welcome")} onSwitch={() => setScreen("signin")} />;
  return (
    <WelcomeScreen onSignIn={() => setScreen("signin")} onSignUp={() => setScreen("signup")} />
  );
}

function WelcomeScreen({ onSignIn, onSignUp }: { onSignIn: () => void; onSignUp: () => void }) {
  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-between px-6 py-12 safe-top safe-bottom">
      <div />
      <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-700">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-2xl shadow-blue-500/30">
          <span className="font-head font-extrabold text-white text-4xl">L</span>
        </div>
        <h1 className="font-head font-extrabold text-white text-5xl tracking-tight">lumens</h1>
        <p className="font-head text-white/80 text-xl mt-3">Pay. Chat. Belong.</p>
        <p className="text-white/50 text-sm mt-2 max-w-xs">
          South Africa's encrypted super-app for payments, chat, and a wallet you actually own.
        </p>
      </div>
      <div className="w-full max-w-sm glass rounded-3xl p-5 space-y-3">
        <button
          onClick={onSignUp}
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors"
        >
          Get started
        </button>
        <button
          onClick={onSignIn}
          className="w-full py-4 rounded-2xl glass text-white font-semibold transition-colors hover:bg-white/10"
        >
          I already have an account
        </button>
      </div>
    </div>
  );
}

function SignInScreen({ onBack, onSwitch }: { onBack: () => void; onSwitch: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error(error.message);
  };

  const google = async () => {
    setBusy(true);
    const res = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    setBusy(false);
    if (res.error) toast.error(res.error.message ?? "Google sign-in failed");
  };

  return (
    <div className="min-h-screen bg-[#0F172A] px-6 py-8 safe-top safe-bottom flex flex-col">
      <button
        onClick={onBack}
        className="w-10 h-10 rounded-full glass flex items-center justify-center text-white mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h1 className="font-head text-3xl font-bold text-white mb-2">Welcome back</h1>
      <p className="text-white/60 mb-8">Sign in to your Lumens account</p>
      <form onSubmit={submit} className="space-y-4">
        <LumensInput
          type="email"
          label="Email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
        />
        <LumensInput
          type="password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
        />
        <button
          disabled={busy || !email || !password}
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold transition-colors"
        >
          {busy ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Sign in"}
        </button>
      </form>
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-white/40 text-xs">OR</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>
      <button
        onClick={google}
        disabled={busy}
        className="w-full py-4 rounded-2xl glass text-white font-semibold flex items-center justify-center gap-2"
      >
        <GoogleIcon /> Continue with Google
      </button>
      <button onClick={onSwitch} className="mt-auto text-center text-white/60 text-sm">
        Don't have an account? <span className="text-blue-400 font-semibold">Sign up</span>
      </button>
    </div>
  );
}

/* SignUp 3-step */
function SignUpFlow({ onBack, onSwitch }: { onBack: () => void; onSwitch: () => void }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    display_name: "",
    username: "",
    email: "",
    password: "",
    phone: "",
    pin: "",
    pinConfirm: "",
  });
  const [usernameOk, setUsernameOk] = useState<null | boolean>(null);
  const [busy, setBusy] = useState(false);

  // Debounced username availability check
  useEffect(() => {
    if (!data.username || data.username.length < 3) {
      setUsernameOk(null);
      return;
    }
    const t = setTimeout(async () => {
      const { data: rows } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", data.username.toLowerCase())
        .limit(1);
      setUsernameOk(!rows || rows.length === 0);
    }, 400);
    return () => clearTimeout(t);
  }, [data.username]);

  const submit = async () => {
    if (data.pin !== data.pinConfirm) {
      toast.error("PINs don't match");
      return;
    }
    setBusy(true);
    const pin_hash = await bcrypt.hash(data.pin, 10);
    const { error, data: out } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          display_name: data.display_name,
          username: data.username.toLowerCase(),
        },
      },
    });
    if (error) {
      setBusy(false);
      toast.error(error.message);
      return;
    }
    // Save PIN + phone on profile (the trigger created the row already)
    if (out.user) {
      await supabase.from("profiles").update({ pin_hash, phone: data.phone }).eq("id", out.user.id);
    }
    setBusy(false);
    toast.success("Welcome to Lumens!");
  };

  return (
    <div className="min-h-screen bg-[#0F172A] px-6 py-8 safe-top safe-bottom flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={step === 1 ? onBack : () => setStep(step - 1)}
          className="w-10 h-10 rounded-full glass flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1.5 w-8 rounded-full ${i <= step ? "bg-blue-500" : "bg-white/15"}`}
            />
          ))}
        </div>
        <div className="w-10" />
      </div>

      {step === 1 && (
        <>
          <h1 className="font-head text-3xl font-bold text-white mb-2">Tell us who you are</h1>
          <p className="text-white/60 mb-6">Step 1 of 3 — Identity</p>
          <div className="space-y-4">
            <LumensInput
              label="Full name"
              value={data.display_name}
              onChange={(v) => setData({ ...data, display_name: v })}
              placeholder="Kojo Mensah"
            />
            <div>
              <LumensInput
                label="Username"
                value={data.username}
                onChange={(v) =>
                  setData({ ...data, username: v.replace(/[^a-z0-9_]/gi, "").toLowerCase() })
                }
                placeholder="kojo"
              />
              {data.username.length >= 3 && (
                <div className="mt-2 text-xs flex items-center gap-1">
                  {usernameOk === null ? (
                    <Loader2 className="w-3 h-3 animate-spin text-white/40" />
                  ) : usernameOk ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">@{data.username} is available</span>
                    </>
                  ) : (
                    <>
                      <X className="w-3 h-3 text-red-400" />
                      <span className="text-red-400">Username taken</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <LumensInput
              type="email"
              label="Email"
              value={data.email}
              onChange={(v) => setData({ ...data, email: v })}
              placeholder="you@example.com"
            />
            <LumensInput
              type="password"
              label="Password"
              value={data.password}
              onChange={(v) => setData({ ...data, password: v })}
              placeholder="Min. 8 characters"
            />
          </div>
          <button
            onClick={() => setStep(2)}
            disabled={
              !data.display_name ||
              !data.username ||
              usernameOk !== true ||
              !data.email ||
              data.password.length < 8
            }
            className="mt-8 w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-semibold"
          >
            Continue
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <h1 className="font-head text-3xl font-bold text-white mb-2">Secure your account</h1>
          <p className="text-white/60 mb-6">Step 2 of 3 — PIN & phone</p>
          <div className="space-y-4">
            <LumensInput
              type="tel"
              label="Phone (optional)"
              value={data.phone}
              onChange={(v) => setData({ ...data, phone: v })}
              placeholder="+27 XX XXX XXXX"
            />
            <LumensInput
              type="password"
              label="6-digit PIN"
              value={data.pin}
              onChange={(v) => setData({ ...data, pin: v.replace(/\D/g, "").slice(0, 6) })}
              placeholder="••••••"
            />
            <LumensInput
              type="password"
              label="Confirm PIN"
              value={data.pinConfirm}
              onChange={(v) => setData({ ...data, pinConfirm: v.replace(/\D/g, "").slice(0, 6) })}
              placeholder="••••••"
            />
          </div>
          <button
            onClick={() => setStep(3)}
            disabled={data.pin.length !== 6 || data.pin !== data.pinConfirm}
            className="mt-8 w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-semibold"
          >
            Continue
          </button>
        </>
      )}

      {step === 3 && (
        <>
          <h1 className="font-head text-3xl font-bold text-white mb-2">You're all set</h1>
          <p className="text-white/60 mb-6">Step 3 of 3 — Review & create</p>
          <div className="glass rounded-2xl p-5 space-y-3">
            <Row label="Name" value={data.display_name} />
            <Row label="Username" value={`@${data.username}`} />
            <Row label="Email" value={data.email} />
            <Row label="PIN" value="••••••" />
          </div>
          <button
            onClick={submit}
            disabled={busy}
            className="mt-8 w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold"
          >
            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            ) : (
              "Create my Lumens account"
            )}
          </button>
        </>
      )}

      <button onClick={onSwitch} className="mt-auto text-center text-white/60 text-sm pt-6">
        Already have an account? <span className="text-blue-400 font-semibold">Sign in</span>
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-white/50">{label}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}

function LumensInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wider text-white/50 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3.5 rounded-2xl glass text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

/* ============================================================
   MAIN APP — Bottom nav + screens
   ============================================================ */
type Tab = "home" | "analytics" | "wallet" | "chat" | "calls" | "profile";

function MainApp({ userId, email }: { userId: string; email: string }) {
  const [tab, setTab] = useState<Tab>("home");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [balanceCents, setBalanceCents] = useState<number>(0);

  const refresh = useCallback(async () => {
    const [pRes, wRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase
        .from("wallets")
        .select("*")
        .eq("user_id", userId)
        .eq("is_default", true)
        .maybeSingle(),
    ]);
    if (pRes.data) setProfile(pRes.data as Profile);
    if (wRes.data) {
      setWallet(wRes.data as Wallet);
      const { data: bal } = await supabase
        .from("wallet_balances")
        .select("balance_cents")
        .eq("wallet_id", wRes.data.id)
        .maybeSingle();
      setBalanceCents(Number(bal?.balance_cents ?? 0));
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!profile || !wallet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white pb-24">
      {tab === "home" && (
        <HomeScreen profile={profile} wallet={wallet} balanceCents={balanceCents} onTab={setTab} />
      )}
      {tab === "analytics" && (
        <PlaceholderScreen title="Analytics" subtitle="Spending insights coming in Phase 2" />
      )}
      {tab === "wallet" && (
        <PlaceholderScreen title="Wallet" subtitle="Cards & Assets — coming in Phase 2" />
      )}
      {tab === "chat" && (
        <PlaceholderScreen title="Chat" subtitle="Find People & encrypted messages — Phase 3" />
      )}
      {tab === "calls" && <PlaceholderScreen title="Calls" subtitle="Voice & video — Phase 4" />}
      {tab === "profile" && <ProfileScreen profile={profile} email={email} onUpdate={refresh} />}
      <BottomNav tab={tab} setTab={setTab} />
    </div>
  );
}

/* ============================================================
   HOME
   ============================================================ */
function HomeScreen({
  profile,
  wallet,
  balanceCents,
  onTab,
}: {
  profile: Profile;
  wallet: Wallet;
  balanceCents: number;
  onTab: (t: Tab) => void;
}) {
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("transactions")
      .select("*")
      .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
      .order("created_at", { ascending: false })
      .limit(10)
      .then(({ data }) => {
        setTxs((data ?? []) as Transaction[]);
        setLoading(false);
      });
  }, [profile.id]);

  return (
    <div className="px-5 pt-12 safe-top">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-baseline gap-1">
          <span className="font-head text-3xl font-extrabold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">
            lumens
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 rounded-full glass flex items-center justify-center">
            <Bell className="w-5 h-5 text-white" />
          </button>
          <Avatar profile={profile} size={40} />
        </div>
      </div>

      {/* Greeting */}
      <p className="text-white/60 text-sm">{greeting()},</p>
      <h1 className="font-head text-2xl font-bold mb-5">{profile.display_name}</h1>

      {/* Balance hero */}
      <div
        className="rounded-3xl p-6 mb-6 shadow-2xl shadow-blue-500/20"
        style={{ background: "linear-gradient(135deg,#2563EB 0%,#1D4ED8 60%,#4F46E5 100%)" }}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-white/80 text-xs uppercase tracking-wider">{wallet.name}</span>
          <span className="text-white/80 text-xs">{wallet.currency}</span>
        </div>
        <div className="font-head text-4xl font-extrabold mb-5">{formatZAR(balanceCents)}</div>
        <div className="flex gap-3">
          <button
            onClick={() => onTab("wallet")}
            className="flex-1 py-2.5 rounded-xl glass-blue text-white text-sm font-semibold"
          >
            Wallet
          </button>
          <button
            onClick={() => onTab("analytics")}
            className="flex-1 py-2.5 rounded-xl glass-blue text-white text-sm font-semibold"
          >
            Analytics
          </button>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-3 mb-7">
        <QuickAction icon={Send} label="Transfer" onClick={() => toast("Send Money — Phase 2")} />
        <QuickAction icon={QrCode} label="Pay QR" onClick={() => toast("QR Pay — Phase 2")} />
        <QuickAction icon={Download} label="Deposit" onClick={() => toast("Deposit — Phase 2")} />
        <QuickAction
          icon={ArrowDownLeft}
          label="Withdraw"
          onClick={() => toast("Withdraw — Phase 2")}
        />
      </div>

      {/* Recent transactions */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-head text-lg font-bold">Recent Activity</h2>
        <button className="text-blue-400 text-sm font-medium">See all</button>
      </div>

      {loading ? (
        <div className="py-8 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-white/40" />
        </div>
      ) : txs.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-blue-500/15 flex items-center justify-center mx-auto mb-3">
            <Send className="w-6 h-6 text-blue-400" />
          </div>
          <p className="font-semibold text-white">No transactions yet</p>
          <p className="text-white/50 text-sm mt-1">Make your first payment to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {txs.map((t) => (
            <TxRow key={t.id} tx={t} myId={profile.id} />
          ))}
        </div>
      )}
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Send;
  label: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-2 group">
      <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center group-active:scale-95 transition-transform">
        <Icon className="w-5 h-5 text-blue-400" />
      </div>
      <span className="text-xs text-white/70">{label}</span>
    </button>
  );
}

function TxRow({ tx, myId }: { tx: Transaction; myId: string }) {
  const isIncoming = tx.recipient_id === myId;
  return (
    <div className="glass rounded-2xl px-4 py-3 flex items-center gap-3">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${isIncoming ? "bg-emerald-500/15" : "bg-blue-500/15"}`}
      >
        {isIncoming ? (
          <ArrowDownLeft className="w-5 h-5 text-emerald-400" />
        ) : (
          <Send className="w-5 h-5 text-blue-400" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{tx.note || tx.method.toUpperCase()}</p>
        <p className="text-xs text-white/50">{relativeTime(tx.created_at)}</p>
      </div>
      <span className={`font-head font-bold ${isIncoming ? "text-emerald-400" : "text-white"}`}>
        {isIncoming ? "+" : "−"}
        {formatZAR(tx.amount_cents)}
      </span>
    </div>
  );
}

/* ============================================================
   PROFILE
   ============================================================ */
function ProfileScreen({
  profile,
  email,
  onUpdate,
}: {
  profile: Profile;
  email: string;
  onUpdate: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [display_name, setDisplayName] = useState(profile.display_name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name, bio, phone })
      .eq("id", profile.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Profile updated");
    setEditing(false);
    onUpdate();
  };

  return (
    <div className="px-5 pt-12 safe-top">
      <h1 className="font-head text-2xl font-bold mb-6">Profile</h1>

      <div
        className="rounded-3xl p-6 mb-5"
        style={{ background: "linear-gradient(135deg,#1E293B,#0F172A)" }}
      >
        <div className="flex items-center gap-4">
          <Avatar profile={profile} size={72} />
          <div className="flex-1 min-w-0">
            <h2 className="font-head text-xl font-bold truncate">{profile.display_name}</h2>
            <p className="text-white/60 text-sm truncate">@{profile.username}</p>
            <p className="text-white/40 text-xs truncate">{email}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              profile.kyc_status === "full"
                ? "bg-emerald-500/20 text-emerald-300"
                : profile.kyc_status === "basic"
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-white/10 text-white/60"
            }`}
          >
            {profile.kyc_status === "full"
              ? "✓ Verified"
              : profile.kyc_status === "basic"
                ? "Basic KYC"
                : "Unverified"}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white/60">
            Member since{" "}
            {new Date(profile.created_at ?? Date.now()).toLocaleDateString("en-ZA", {
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {!editing ? (
        <button
          onClick={() => setEditing(true)}
          className="w-full py-3 rounded-2xl glass text-white font-semibold mb-5"
        >
          Edit Profile
        </button>
      ) : (
        <div className="glass rounded-2xl p-5 space-y-4 mb-5">
          <LumensInput label="Display name" value={display_name} onChange={setDisplayName} />
          <LumensInput label="Bio" value={bio} onChange={setBio} />
          <LumensInput label="Phone" value={phone} onChange={setPhone} />
          <div className="flex gap-2">
            <button
              onClick={() => {
                setEditing(false);
                setDisplayName(profile.display_name);
                setBio(profile.bio ?? "");
                setPhone(profile.phone ?? "");
              }}
              className="flex-1 py-3 rounded-xl glass text-white text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Save"}
            </button>
          </div>
        </div>
      )}

      <div className="glass rounded-2xl divide-y divide-white/5">
        <SettingsRow label="Notifications" onClick={() => toast("Phase 4")} />
        <SettingsRow label="Security" onClick={() => toast("Phase 4")} />
        <SettingsRow label="Privacy" onClick={() => toast("Phase 4")} />
        <SettingsRow label="Help & Support" onClick={() => toast("Phase 4")} />
        <SettingsRow label="About Lumens" onClick={() => toast("v0.1 — Phase 1")} />
      </div>

      <button
        onClick={async () => {
          await supabase.auth.signOut();
        }}
        className="mt-6 w-full py-3.5 rounded-2xl bg-red-500/15 text-red-400 font-semibold flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" /> Log out
      </button>
    </div>
  );
}

function SettingsRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-4 py-4 hover:bg-white/5"
    >
      <span className="text-white">{label}</span>
      <ChevronRight className="w-4 h-4 text-white/40" />
    </button>
  );
}

function Avatar({ profile, size = 40 }: { profile: Profile; size?: number }) {
  if (profile.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt=""
        style={{ width: size, height: size }}
        className="rounded-full object-cover"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, background: "linear-gradient(135deg,#2563EB,#7C3AED)" }}
      className="rounded-full flex items-center justify-center text-white font-head font-bold"
    >
      <span style={{ fontSize: size * 0.4 }}>{initials(profile.display_name)}</span>
    </div>
  );
}

/* ============================================================
   PLACEHOLDER (Phase 2-4 tabs)
   ============================================================ */
function PlaceholderScreen({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="px-5 pt-12 safe-top min-h-screen flex flex-col">
      <h1 className="font-head text-2xl font-bold mb-2">{title}</h1>
      <p className="text-white/60 mb-8">{subtitle}</p>
      <div className="flex-1 flex items-center justify-center">
        <div className="glass rounded-3xl p-10 text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/15 flex items-center justify-center mx-auto mb-4">
            <Loader2 className="w-7 h-7 text-blue-400" />
          </div>
          <h2 className="font-head text-xl font-bold mb-2">In development</h2>
          <p className="text-white/60 text-sm">
            This screen is part of the next phase. The foundation (database, auth, design system) is
            live and working.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   BOTTOM NAV
   ============================================================ */
function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const items: { id: Tab; icon: typeof Home; label: string }[] = [
    { id: "home", icon: Home, label: "Home" },
    { id: "analytics", icon: BarChart2, label: "Analytics" },
    { id: "wallet", icon: WalletIcon, label: "Wallet" },
    { id: "chat", icon: MessageCircle, label: "Chat" },
    { id: "calls", icon: Phone, label: "Calls" },
    { id: "profile", icon: UserIcon, label: "Profile" },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom px-3">
      <div className="glass rounded-3xl mx-auto max-w-md flex items-center justify-around px-2 py-2 mb-2">
        {items.map((it) => {
          const Icon = it.icon;
          const active = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => setTab(it.id)}
              className="flex flex-col items-center gap-0.5 px-2 py-1.5 min-w-11"
            >
              <Icon className={`w-5 h-5 ${active ? "text-blue-400" : "text-white/50"}`} />
              <span
                className={`text-[10px] ${active ? "text-blue-400 font-semibold" : "text-white/50"}`}
              >
                {it.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
