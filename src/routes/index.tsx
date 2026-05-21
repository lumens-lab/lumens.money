import { createFileRoute } from "@tanstack/react-router";
import {
  useState,
  useEffect,
  useRef,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Bell,
  Send,
  Download,
  ArrowLeftRight,
  Users,
  Search,
  ShoppingBag,
  Building2,
  Coffee,
  PlayCircle,
  Car,
  Code,
  ShoppingCart,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  Phone,
  Video,
  MoreVertical,
  Smile,
  Paperclip,
  Mic,
  Home as HomeIcon,
  BarChart3,
  Wallet as WalletIcon,
  MessageCircle,
  User as UserIcon,
  Settings,
  Pencil,
  Check,
  CalendarCheck,
  TrendingUp,
  Clock,
  Lightbulb,
  CheckCircle,
  Music,
  Building,
  Star,
  Coins,
  CreditCard,
  DollarSign,
  Trash2,
  Shield,
  HelpCircle,
  LogOut,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HazelPay — All your money in one place" },
      {
        name: "description",
        content:
          "HazelPay: send money, manage cards, trade crypto, and chat — beautifully on mobile.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap",
      },
    ],
  }),
  component: HazelPayApp,
});

/* ───────── Constants ───────── */
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const MS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const CARD_THEMES = [
  { bg: "linear-gradient(135deg,#1e293b,#0f172a,#020617)", label: "Obsidian" },
  { bg: "linear-gradient(135deg,#2563eb,#4338ca,#3730a3)", label: "Royal" },
  { bg: "linear-gradient(135deg,#9333ea,#7c3aed,#6d28d9)", label: "Violet" },
  { bg: "linear-gradient(135deg,#059669,#0d9488,#0f766e)", label: "Emerald" },
  { bg: "linear-gradient(135deg,#e11d48,#be123c,#9f1239)", label: "Rose" },
  { bg: "linear-gradient(135deg,#f59e0b,#ea580c,#dc2626)", label: "Sunset" },
];

type PayMethod = {
  id: string; name: string; sub: string; icon: LucideIcon;
  color: string; ic: string; cur: string; sym: string;
};
const PAY_METHODS: PayMethod[] = [
  { id:"payshap", name:"PayShap", sub:"SA Instant Pay", icon:Building, color:"rgba(52,211,153,0.12)", ic:"#34d399", cur:"ZAR", sym:"R" },
  { id:"mobile_money", name:"Mobile Money", sub:"MTN, Vodacom & more", icon:Phone, color:"rgba(96,165,250,0.12)", ic:"#60a5fa", cur:"ZAR", sym:"R" },
  { id:"stellar", name:"Stellar P2P", sub:"XLM to XLM", icon:Star, color:"rgba(192,132,252,0.12)", ic:"#c084fc", cur:"XLM", sym:"XLM" },
  { id:"usdt", name:"USDT", sub:"Tether", icon:Coins, color:"rgba(52,211,153,0.12)", ic:"#34d399", cur:"USDT", sym:"₮" },
  { id:"xrp", name:"XRP", sub:"Ripple", icon:ArrowLeftRight, color:"rgba(255,255,255,0.08)", ic:"#94a3b8", cur:"XRP", sym:"XRP" },
  { id:"xlm", name:"XLM", sub:"Stellar Lumens", icon:Star, color:"rgba(99,102,241,0.12)", ic:"#818cf8", cur:"XLM", sym:"XLM" },
];

const CRYPTO = [
  { id:"btc", name:"Bitcoin", sym:"BTC", clr:"#f7931a", price:104250, chg:2.45, bal:0.0234 },
  { id:"eth", name:"Ethereum", sym:"ETH", clr:"#627eea", price:2540.91, chg:-1.23, bal:1.2456 },
  { id:"xlm", name:"Stellar", sym:"XLM", clr:"#818cf8", price:0.0892, chg:3.67, bal:12450 },
  { id:"xrp", name:"Ripple", sym:"XRP", clr:"#94a3b8", price:2.18, chg:1.12, bal:3200 },
  { id:"usdc", name:"USDC", sym:"USDC", clr:"#60a5fa", price:1.0, chg:0.01, bal:5420 },
  { id:"usdt", name:"Tether", sym:"USDT", clr:"#34d399", price:1.0, chg:0.01, bal:320.5 },
  { id:"ada", name:"Cardano", sym:"ADA", clr:"#818cf8", price:0.45, chg:-2.18, bal:890 },
  { id:"hbar", name:"Hedera", sym:"HBAR", clr:"#94a3b8", price:0.32, chg:5.44, bal:15000 },
];

const SEARCH_USERS = [
  { id:101, name:"Ama Osei", ini:"AO", email:"ama@gmail.com", ph:"+233 24 555 1234", uid:"@amaosei", g:"from-teal-400 to-cyan-500" },
  { id:102, name:"Kofi Boateng", ini:"KB", email:"kofi.b@yahoo.com", ph:"+233 20 666 7890", uid:"@kboating", g:"from-orange-400 to-red-500" },
  { id:103, name:"Abena Darko", ini:"AD", email:"abena.d@outlook.com", ph:"+233 50 111 2233", uid:"@abenadarko", g:"from-pink-400 to-fuchsia-500" },
  { id:104, name:"Yaw Adjei", ini:"YA", email:"yaw.a@gmail.com", ph:"+233 27 888 4455", uid:"@yawadjei", g:"from-indigo-400 to-blue-500" },
  { id:105, name:"Efua Mensah", ini:"EM", email:"efua.m@lumens.app", ph:"+233 53 222 3344", uid:"@efuamensah", g:"from-rose-400 to-pink-500" },
];

const TXS = [
  { name:"Shopping", icon:ShoppingBag, ibg:"rgba(248,113,113,0.12)", ic:"#f87171", date:"Dec 15, 2024", amt:-344.93 },
  { name:"Salary Deposit", icon:Building2, ibg:"rgba(52,211,153,0.12)", ic:"#34d399", date:"Dec 14, 2024", amt:8500 },
  { name:"Starbucks", icon:Coffee, ibg:"rgba(96,165,250,0.12)", ic:"#60a5fa", date:"Dec 14, 2024", amt:-12.5 },
  { name:"Netflix", icon:PlayCircle, ibg:"rgba(248,113,113,0.12)", ic:"#f87171", date:"Dec 13, 2024", amt:-15.99 },
  { name:"Uber Ride", icon:Car, ibg:"rgba(255,255,255,0.06)", ic:"#94a3b8", date:"Dec 12, 2024", amt:-24.5 },
  { name:"Freelance", icon:Code, ibg:"rgba(192,132,252,0.12)", ic:"#c084fc", date:"Dec 11, 2024", amt:1200 },
  { name:"Groceries", icon:ShoppingCart, ibg:"rgba(52,211,153,0.12)", ic:"#34d399", date:"Dec 10, 2024", amt:-87.32 },
];

const WEEK_DATA = [
  { d:"Mon", a:180, h:54, c:"rgba(94,234,212,0.3)" },
  { d:"Tue", a:256, h:77, c:"rgba(94,234,212,0.4)" },
  { d:"Wed", a:120, h:36, c:"rgba(94,234,212,0.3)" },
  { d:"Thu", a:286, h:86, c:"rgba(94,234,212,0.8)", active:true },
  { d:"Fri", a:210, h:63, c:"rgba(94,234,212,0.5)" },
  { d:"Sat", a:166, h:50, c:"rgba(94,234,212,0.4)" },
  { d:"Sun", a:0, h:22, c:"", dash:true },
];

const CATS = [
  { name:"Shopping", icon:ShoppingBag, ibg:"rgba(248,113,113,0.12)", ic:"#f87171", amt:1240, pct:82, bar:"#f87171" },
  { name:"Food & Drink", icon:Coffee, ibg:"rgba(251,146,60,0.12)", ic:"#fb923c", amt:686, pct:68, bar:"#fb923c" },
  { name:"Subscriptions", icon:Music, ibg:"rgba(192,132,252,0.12)", ic:"#c084fc", amt:330, pct:66, bar:"#c084fc" },
];

const BREAKDOWN = [
  { name:"Payment History", icon:CalendarCheck, pct:98, clr:"#34d399", bg:"rgba(52,211,153,0.15)" },
  { name:"Credit Utilization", icon:TrendingUp, pct:24, clr:"#5eead4", bg:"rgba(94,234,212,0.15)" },
  { name:"Credit Age", icon:Clock, pct:85, clr:"#c084fc", bg:"rgba(192,132,252,0.15)" },
  { name:"Total Accounts", icon:WalletIcon, pct:72, clr:"#fbbf24", bg:"rgba(251,191,36,0.15)" },
];

const GRAD_MAP: Record<string, string> = {
  "from-teal-400 to-cyan-500":"linear-gradient(135deg,#2dd4bf,#06b6d4)",
  "from-orange-400 to-red-500":"linear-gradient(135deg,#fb923c,#ef4444)",
  "from-pink-400 to-fuchsia-500":"linear-gradient(135deg,#f472b6,#d946ef)",
  "from-indigo-400 to-blue-500":"linear-gradient(135deg,#818cf8,#3b82f6)",
  "from-rose-400 to-pink-500":"linear-gradient(135deg,#fb7185,#ec4899)",
  "from-emerald-400 to-teal-500":"linear-gradient(135deg,#34d399,#14b8a6)",
  "from-amber-400 to-yellow-500":"linear-gradient(135deg,#fbbf24,#eab308)",
  "from-cyan-400 to-blue-500":"linear-gradient(135deg,#22d3ee,#3b82f6)",
  "from-lime-400 to-green-500":"linear-gradient(135deg,#a3e635,#22c55e)",
  "from-blue-400 to-indigo-500":"linear-gradient(135deg,#60a5fa,#6366f1)",
};

const fmtM = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtCard = (n: string) => n.replace(/(.{4})/g, "$1 ").trim();

const W = "#fff";
const S = "rgba(255,255,255,0.5)";
const S2 = "rgba(255,255,255,0.3)";
const AC = "#5eead4";
const GN = "#34d399";
const BL = "#60a5fa";
const PP = "#c084fc";

const gl = (
  bg: string = "rgba(255,255,255,0.08)",
  rad: number | string = 18,
  x: CSSProperties = {},
): CSSProperties => ({
  background: bg,
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: rad,
  boxShadow: "0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.08)",
  ...x,
});

/* ───────── Touch button ───────── */
function T({
  children, onClick, style, active, type = "button", ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: string }) {
  const [p, setP] = useState(false);
  return (
    <button
      {...rest}
      type={type}
      onClick={onClick}
      onTouchStart={() => setP(true)}
      onTouchEnd={() => setP(false)}
      onMouseDown={() => setP(true)}
      onMouseUp={() => setP(false)}
      onMouseLeave={() => setP(false)}
      style={{
        cursor: "pointer",
        transition: "background .12s, transform .12s, opacity .12s",
        transform: p ? "scale(0.97)" : "scale(1)",
        opacity: p ? 0.85 : 1,
        background: p && active ? active : style?.background,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/* ───────── Types ───────── */
type Card = { id: number; num: string; holder: string; exp: string; theme: number };
type Contact = { id: number; name: string; ini: string; ph: string; g: string; on: boolean };
type ChatMsg =
  | { id: number; text: string; sent: boolean; time: string; type?: undefined }
  | { id: number; type: "money"; amt: number; cur: string; sent: boolean; time: string };
type Conv = { cid: number; last: string; time: string; unread: number; msgs: ChatMsg[] };
type PendReq = { id: number; name: string; ini: string; dir: "sent" | "received"; g: string };

/* ───────── Avatar ───────── */
function Av({ ini, g, sz = 46, on }: { ini: string; g: string; sz?: number; on?: boolean }) {
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <div
        style={{
          width: sz, height: sz, borderRadius: "50%",
          background: GRAD_MAP[g] || "linear-gradient(135deg,#5eead4,#06b6d4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: sz * 0.38, fontWeight: 700, color: W,
          boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
        }}
      >
        {ini}
      </div>
      {on && (
        <div
          style={{
            position: "absolute", bottom: 1, right: 1, width: 12, height: 12,
            background: GN, borderRadius: "50%",
            border: "2.5px solid rgba(0,20,50,0.9)",
            boxShadow: "0 0 8px rgba(52,211,153,0.5)",
          }}
        />
      )}
    </div>
  );
}

/* ───────── Card visual ───────── */
function CardVisual({
  card, cardVis, preview, newCardNum, newCardName, newCardExp, selTheme,
}: {
  card?: Card; cardVis: boolean; preview?: boolean;
  newCardNum?: string; newCardName?: string; newCardExp?: string; selTheme?: number;
}) {
  const theme = preview
    ? CARD_THEMES[selTheme ?? 0]
    : CARD_THEMES[card?.theme ?? 0];
  const rawNum = preview ? (newCardNum ?? "").replace(/\D/g, "") : (card?.num ?? "");
  const fullNum = rawNum ? fmtCard(rawNum) : "•••• •••• •••• ••••";
  const dispNum = preview
    ? fullNum
    : cardVis
      ? fmtCard(card?.num ?? "")
      : "•••• •••• •••• " + (card?.num.slice(-4) ?? "••••");
  const holder = preview
    ? (newCardName?.trim().toUpperCase() || "YOUR NAME")
    : (card?.holder ?? "");
  const exp = preview ? (newCardExp || "MM/YY") : (card?.exp ?? "");
  return (
    <div
      style={{
        position: "relative",
        background: theme.bg,
        borderRadius: 22,
        padding: 22,
        color: W,
        overflow: "hidden",
        boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
        aspectRatio: "1.586 / 1",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute", top: -40, right: -40, width: 160, height: 160,
          background: "radial-gradient(circle,rgba(255,255,255,0.15) 0%,transparent 70%)",
          borderRadius: "50%",
        }}
      />
      <div
        style={{
          position: "absolute", bottom: -60, left: -60, width: 200, height: 200,
          background: "radial-gradient(circle,rgba(255,255,255,0.08) 0%,transparent 70%)",
          borderRadius: "50%",
        }}
      />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 11, opacity: 0.7, letterSpacing: 2, fontWeight: 600 }}>LUMENS</div>
          <div style={{ fontSize: 10, opacity: 0.5, marginTop: 2 }}>CARD</div>
        </div>
        <div style={{ width: 36, height: 26, borderRadius: 6, background: "linear-gradient(135deg,#fbbf24,#f59e0b)", opacity: 0.9 }} />
      </div>
      <div
        style={{
          position: "relative", fontFamily: "monospace", fontSize: 18, letterSpacing: 2,
          marginTop: 32, fontWeight: 600,
        }}
      >
        {dispNum}
      </div>
      <div style={{ position: "relative", marginTop: 18, display: "flex", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 9, opacity: 0.6, letterSpacing: 1 }}>CARD HOLDER</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{holder}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, opacity: 0.6, letterSpacing: 1 }}>EXPIRES</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{exp}</div>
        </div>
      </div>
    </div>
  );
}

/* ───────── App ───────── */
function HazelPayApp() {
  const [screen, setScreen] = useState<"home"|"analytics"|"wallet"|"chat"|"profile"|"chat-view">("home");
  const [subScreen, setSubScreen] = useState<null | "edit-profile" | "find-people">(null);
  const [sheet, setSheet] = useState<null | "send" | "add-card" | "month-picker">(null);
  const [toastMsg, setToastMsg] = useState<string>("");

  // Home
  const [cardVis, setCardVis] = useState(false);
  const [txFilter, setTxFilter] = useState("");
  const [cards, setCards] = useState<Card[]>([
    { id: 1, num: "4583123456784829", holder: "KOJO MENSAH", exp: "09/28", theme: 0 },
  ]);

  // Analytics
  const [anTab, setAnTab] = useState<"credit" | "spending">("credit");
  const [monthLabel, setMonthLabel] = useState("December 2024");

  // Wallet
  const [wTab, setWTab] = useState<"cards" | "crypto">("cards");

  // Contacts & chats
  const [contacts, setContacts] = useState<Contact[]>([
    { id:1, name:"Sarah Rodriguez", ini:"SR", ph:"+27 82 345 6789", g:"from-pink-400 to-rose-500", on:true },
    { id:2, name:"James Davidson", ini:"JD", ph:"+27 71 234 5678", g:"from-blue-400 to-indigo-500", on:false },
    { id:3, name:"Alex Kim", ini:"AK", ph:"+27 63 456 7890", g:"from-emerald-400 to-teal-500", on:true },
  ]);
  const [chatConvs, setChatConvs] = useState<Conv[]>([
    { cid:1, last:"Thanks for the payment! 🎉", time:"2m", unread:2, msgs:[
      { id:1, text:"Hey Sarah! Sending you the money for dinner", sent:true, time:"10:30 AM" },
      { id:2, text:"Awesome! How much was it?", sent:false, time:"10:31 AM" },
      { id:3, type:"money", amt:850, cur:"ZAR", sent:true, time:"10:32 AM" },
      { id:4, text:"Thanks for the payment! 🎉", sent:false, time:"10:33 AM" },
    ]},
    { cid:3, last:"Sure, I'll send it via Stellar", time:"15m", unread:0, msgs:[
      { id:1, text:"Can you send me $200 in XLM?", sent:false, time:"9:45 AM" },
      { id:2, text:"Sure, I'll send it via Stellar", sent:true, time:"9:47 AM" },
    ]},
    { cid:2, last:"Let me check my balance", time:"1h", unread:1, msgs:[
      { id:1, text:"Hey James, can we split the Uber fare?", sent:true, time:"8:20 AM" },
      { id:2, text:"Let me check my balance", sent:false, time:"8:25 AM" },
    ]},
  ]);
  const [curChat, setCurChat] = useState<{ id:number; name:string; ini:string; g:string; on:boolean } | null>(null);
  const [msgIn, setMsgIn] = useState("");
  const [pendingReqs, setPendingReqs] = useState<PendReq[]>([
    { id:1, name:"Nana Akuffo", ini:"NA", dir:"sent", g:"from-amber-400 to-yellow-500" },
    { id:2, name:"Kwame Asante", ini:"KA", dir:"received", g:"from-lime-400 to-green-500" },
  ]);

  // Send flow
  const [sendStep, setSendStep] = useState(1);
  const [sendRecip, setSendRecip] = useState<Contact | null>(null);
  const [sendMeth, setSendMeth] = useState<PayMethod | null>(null);
  const [sendAmt, setSendAmt] = useState("");
  const [sendDetail, setSendDetail] = useState("");
  const [sendFromChat, setSendFromChat] = useState(false);

  // Add card
  const [selTheme, setSelTheme] = useState(0);
  const [newCardNum, setNewCardNum] = useState("");
  const [newCardName, setNewCardName] = useState("");
  const [newCardExp, setNewCardExp] = useState("");
  const [newCardCvv, setNewCardCvv] = useState("");

  // Month picker
  const [pickYear, setPickYear] = useState(2024);
  const [pickMonth, setPickMonth] = useState(11);

  // Profile
  const [profName, setProfName] = useState("Kojo Mensah");
  const [profEmail, setProfEmail] = useState("kojo@lumens.app");
  const [profPhone, setProfPhone] = useState("+233 54 441 0055");
  const [profUser, setProfUser] = useState("@kojomensah");
  const [editName, setEditName] = useState(profName);
  const [editEmail, setEditEmail] = useState(profEmail);
  const [editPhone, setEditPhone] = useState(profPhone);
  const [editUser, setEditUser] = useState(profUser);

  // Search
  const [fpQuery, setFpQuery] = useState("");
  const [chatSearch, setChatSearch] = useState("");

  const openSheet = (id: typeof sheet) => setSheet(id);
  const closeSheet = () => setSheet(null);
  const openSub = (id: typeof subScreen) => {
    setSubScreen(id);
    if (id === "edit-profile") {
      setEditName(profName); setEditEmail(profEmail);
      setEditPhone(profPhone); setEditUser(profUser);
    }
    if (id === "find-people") setFpQuery("");
  };
  const closeSub = () => setSubScreen(null);
  const toast = (m: string) => setToastMsg(m);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
  }, []);
  const filteredTx = useMemo(() => {
    const f = txFilter.toLowerCase();
    return TXS.filter(t => t.name.toLowerCase().includes(f));
  }, [txFilter]);
  const filteredChats = useMemo(() => {
    const f = chatSearch.toLowerCase();
    return chatConvs.filter(c => {
      const ct = contacts.find(x => x.id === c.cid);
      return ct && ct.name.toLowerCase().includes(f);
    });
  }, [chatSearch, chatConvs, contacts]);
  const filteredFP = useMemo(() => {
    const q = fpQuery.toLowerCase();
    const ci = new Set(contacts.map(c => c.id));
    if (!q) return [];
    return SEARCH_USERS.filter(
      u => !ci.has(u.id) &&
        (u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.ph.includes(q) ||
          u.uid.toLowerCase().includes(q))
    );
  }, [fpQuery, contacts]);
  const cryptoTotal = useMemo(() => CRYPTO.reduce((s, c) => s + c.price * c.bal, 0), []);

  /* ── actions ── */
  const addCard = () => {
    const n = newCardNum.replace(/\D/g, "");
    if (n.length < 13) return toast("Enter a valid card number");
    if (!newCardName.trim()) return toast("Enter cardholder name");
    if (!/^\d{2}\/\d{2}$/.test(newCardExp)) return toast("Enter expiry as MM/YY");
    setCards(p => [...p, {
      id: Date.now(), num: n, holder: newCardName.trim().toUpperCase(),
      exp: newCardExp, theme: selTheme,
    }]);
    setNewCardNum(""); setNewCardName(""); setNewCardExp(""); setNewCardCvv("");
    setSelTheme(0); closeSheet(); toast("Card added");
  };

  const confirmSend = () => {
    const a = parseFloat(sendAmt);
    if (!a || a <= 0) return toast("Enter a valid amount");
    if (!sendDetail.trim()) return toast("Complete required fields");
    if (!sendMeth || !sendRecip) return;
    if (sendFromChat && curChat) {
      setChatConvs(p => p.map(c => {
        if (c.cid === curChat.id) {
          const ts = new Date().toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit", hour12:true });
          return {
            ...c,
            msgs: [...c.msgs, { id:c.msgs.length+1, type:"money", amt:a, cur:sendMeth.cur, sent:true, time:ts }],
            last: sendMeth.sym + a.toFixed(2) + " sent",
            time: "Just now",
          };
        }
        return c;
      }));
    }
    toast(sendMeth.sym + a.toFixed(2) + " sent to " + sendRecip.name);
    closeSheet(); setSendAmt(""); setSendDetail("");
    setSendFromChat(false); setSendStep(1);
    setSendRecip(null); setSendMeth(null);
  };

  const sendReq = (uid: number) => {
    const u = SEARCH_USERS.find(x => x.id === uid);
    if (!u) return;
    setPendingReqs(p => [...p, { id: Date.now(), name: u.name, ini: u.ini, dir: "sent", g: u.g }]);
    toast("Request sent to " + u.name);
  };
  const acceptReq = (name: string) => {
    setPendingReqs(p => p.filter(r => r.name !== name));
    const gs = Object.keys(GRAD_MAP);
    const rg = gs[Math.floor(Math.random() * gs.length)];
    setContacts(p => [...p, {
      id: Date.now() + Math.random(),
      name,
      ini: name.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase(),
      ph: "Added via request",
      g: rg,
      on: false,
    }]);
    toast(name + " added to contacts");
  };

  const saveProfile = () => {
    if (!editName.trim() || !editEmail.trim()) return toast("Name and email required");
    setProfName(editName); setProfEmail(editEmail);
    setProfPhone(editPhone); setProfUser(editUser);
    closeSub(); toast("Profile updated");
  };

  const sendMsg = () => {
    if (!msgIn.trim() || !curChat) return;
    const ts = new Date().toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit", hour12:true });
    setChatConvs(p => p.map(c =>
      c.cid === curChat.id
        ? { ...c, msgs: [...c.msgs, { id:c.msgs.length+1, text:msgIn, sent:true, time:ts }], last: msgIn, time: "Just now" }
        : c
    ));
    setMsgIn("");
  };

  const applyMonth = () => {
    const l = MONTHS[pickMonth] + " " + pickYear;
    setMonthLabel(l); closeSheet(); toast("Showing " + l);
  };

  const openSendFromChat = () => {
    if (!curChat) return;
    const ct = contacts.find(x => x.id === curChat.id);
    if (!ct) return;
    setSendFromChat(true); setSendRecip(ct);
    setSendStep(2); setSendMeth(null);
    openSheet("send");
  };

  /* ─────── Screens ─────── */
  const HomeScreen = (
    <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 100px", animation: "afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <div style={{ fontSize:12, color:S, fontWeight:500 }}>{greeting}</div>
          <div style={{ fontSize:22, color:W, fontWeight:700, marginTop:2 }}>{profName}</div>
        </div>
        <T onClick={() => toast("No new notifications")} style={{ ...gl("rgba(255,255,255,0.07)", 14, { boxShadow:"none", padding:0 }), width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", color:S }}>
          <Bell size={20} />
        </T>
      </div>

      {/* Cards */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <h3 style={{ fontSize:15, color:W, fontWeight:700 }}>My Cards</h3>
          <div style={{ display:"flex", gap:8 }}>
            <T onClick={() => setCardVis(v => !v)} style={{ ...gl("rgba(255,255,255,0.07)", 10, { boxShadow:"none", padding:0 }), display:"flex", alignItems:"center", gap:4, padding:"6px 10px", color:S, fontSize:11, fontWeight:600 }}>
              {cardVis ? "Hide" : "Show"}
            </T>
            <T onClick={() => openSheet("add-card")} style={{ ...gl("rgba(94,234,212,0.08)", 10, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.2)", padding:0 }), display:"flex", alignItems:"center", gap:4, padding:"6px 10px", color:AC, fontSize:11, fontWeight:600 }}>
              <Plus size={12}/> Add
            </T>
          </div>
        </div>
        <div style={{ display:"flex", gap:14, overflowX:"auto", paddingBottom:4, scrollSnapType:"x mandatory" }}>
          {cards.map(c => (
            <div key={c.id} style={{ minWidth:"85%", scrollSnapAlign:"start" }}>
              <CardVisual card={c} cardVis={cardVis} />
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:24 }}>
        {[
          { Icon:Send, label:"Send", clr:AC, bg:"rgba(94,234,212,0.08)", fn: () => { setSendStep(1); setSendRecip(null); setSendMeth(null); openSheet("send"); } },
          { Icon:Download, label:"Receive", clr:GN, bg:"rgba(52,211,153,0.08)", fn: () => toast("Show receive QR") },
          { Icon:ArrowLeftRight, label:"Swap", clr:BL, bg:"rgba(96,165,250,0.08)", fn: () => setScreen("wallet") },
          { Icon:Users, label:"People", clr:PP, bg:"rgba(192,132,252,0.08)", fn: () => openSub("find-people") },
        ].map((a) => (
          <T key={a.label} onClick={a.fn} style={{ ...gl(a.bg, 16, { boxShadow:"none", padding:0 }), display:"flex", flexDirection:"column", alignItems:"center", gap:6, padding:"14px 6px", color:a.clr, minHeight:74 }}>
            <a.Icon size={20} />
            <span style={{ fontSize:11, fontWeight:600 }}>{a.label}</span>
          </T>
        ))}
      </div>

      {/* Transactions */}
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <h3 style={{ fontSize:15, color:W, fontWeight:700 }}>Recent Transactions</h3>
          <button onClick={() => setScreen("analytics")} style={{ fontSize:12, color:AC, background:"none", border:"none", fontWeight:600, padding:"4px 0", cursor:"pointer" }}>See All →</button>
        </div>
        <div style={{ position:"relative", marginBottom:12 }}>
          <Search size={16} color={S2} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)" }} />
          <input value={txFilter} onChange={e => setTxFilter(e.target.value)} placeholder="Search transactions..." style={{ width:"100%", padding:"12px 16px 12px 40px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:48 }} />
        </div>
        {filteredTx.length === 0 ? (
          <div style={{ ...gl(), padding:20, textAlign:"center", color:S, fontSize:13 }}>No transactions found</div>
        ) : filteredTx.map((t, i) => {
          const pos = t.amt >= 0;
          return (
            <div key={i} style={{ ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <div style={{ width:42, height:42, borderRadius:12, background:t.ibg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <t.icon size={18} color={t.ic} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:600, color:W }}>{t.name}</div>
                <div style={{ fontSize:11, color:S, marginTop:2 }}>{t.date}</div>
              </div>
              <div style={{ fontSize:14, fontWeight:700, color: pos ? GN : W }}>
                {pos ? "+" : ""}${Math.abs(t.amt).toFixed(2)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const AnalyticsScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 100px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Analytics</h2>
        <T onClick={() => openSheet("month-picker")} style={{ ...gl("rgba(255,255,255,0.07)", 14, { boxShadow:"none" }), display:"flex", alignItems:"center", gap:6, padding:"8px 12px", color:S, fontSize:12, fontWeight:600 }}>
          {monthLabel} <ChevronDown size={14}/>
        </T>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {(["credit","spending"] as const).map(t => (
          <T key={t} onClick={() => setAnTab(t)} active="rgba(94,234,212,0.15)" style={{
            padding:"9px 18px", borderRadius:22, fontSize:12, fontWeight:600,
            background: anTab===t ? "rgba(94,234,212,0.12)" : "rgba(255,255,255,0.05)",
            color: anTab===t ? AC : S,
            boxShadow: anTab===t ? "0 2px 10px rgba(94,234,212,0.1)" : "none",
            border: anTab===t ? "1px solid rgba(94,234,212,0.2)" : "1px solid transparent",
            minHeight:40, textTransform:"capitalize",
          }}>{t}</T>
        ))}
      </div>

      {anTab === "credit" ? (
        <div>
          <div style={{ ...gl(), padding:24, textAlign:"center", marginBottom:20 }}>
            <div style={{ position:"relative", width:200, height:200, margin:"0 auto 18px" }}>
              <svg width="200" height="200" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="88" stroke="rgba(255,255,255,0.06)" strokeWidth="14" fill="none" />
                <circle
                  cx="100" cy="100" r="88" stroke="url(#scoreGrad)" strokeWidth="14" fill="none"
                  strokeLinecap="round" strokeDasharray="553" strokeDashoffset="110.6"
                  transform="rotate(-90 100 100)" className="ring-anim"
                />
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#5eead4" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                <div style={{ fontSize:44, fontWeight:800, color:W, lineHeight:1 }}>785</div>
                <div style={{ fontSize:12, color:AC, fontWeight:600, marginTop:4 }}>Excellent</div>
              </div>
            </div>
            <div style={{ fontSize:14, color:W, fontWeight:600 }}>You have excellent credit</div>
            <div style={{ fontSize:12, color:S, marginTop:4 }}>Top 5% of users</div>
          </div>

          <div style={{ marginBottom:20 }}>
            <h3 style={{ fontSize:15, color:W, fontWeight:700, marginBottom:12 }}>Score Breakdown</h3>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {BREAKDOWN.map((b, i) => (
                <div key={i} style={{ ...gl(), padding:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:30, height:30, borderRadius:10, background:b.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <b.icon size={14} color={b.clr} />
                      </div>
                      <span style={{ fontSize:13, color:W, fontWeight:600 }}>{b.name}</span>
                    </div>
                    <span style={{ fontSize:13, color:b.clr, fontWeight:700 }}>{b.pct}%</span>
                  </div>
                  <div style={{ height:6, background:"rgba(255,255,255,0.06)", borderRadius:6, overflow:"hidden" }}>
                    <div style={{ height:"100%", width: b.pct + "%", background:b.clr, borderRadius:6, transition:"width .8s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize:15, color:W, fontWeight:700, marginBottom:12 }}>Tips to Improve</h3>
            {[
              { Icon:Lightbulb, title:"Keep utilization below 30%", desc:"Maintain your current spending habits.", bg:"rgba(94,234,212,0.08)", ibg:"rgba(94,234,212,0.12)", ic:AC },
              { Icon:CheckCircle, title:"Perfect payment record", desc:"36 on-time payments in a row!", bg:"rgba(52,211,153,0.08)", ibg:"rgba(52,211,153,0.12)", ic:GN },
            ].map((t, i) => (
              <div key={i} style={{ ...gl(t.bg), padding:14, display:"flex", gap:12, marginBottom:10 }}>
                <div style={{ width:38, height:38, borderRadius:12, background:t.ibg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <t.Icon size={18} color={t.ic} />
                </div>
                <div>
                  <div style={{ fontSize:13, color:W, fontWeight:600 }}>{t.title}</div>
                  <div style={{ fontSize:11, color:S, marginTop:3 }}>{t.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div style={{ ...gl(), padding:20, marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
              <div>
                <div style={{ fontSize:12, color:S, fontWeight:500 }}>Monthly Budget</div>
                <div style={{ fontSize:26, color:W, fontWeight:800, marginTop:4 }}>$2,776</div>
                <div style={{ fontSize:11, color:S, marginTop:2 }}>of $3,000 budget</div>
              </div>
              <div style={{ position:"relative", width:72, height:72 }}>
                <svg width="72" height="72" viewBox="0 0 60 60">
                  <circle cx="30" cy="30" r="25" stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
                  <circle
                    cx="30" cy="30" r="25" stroke="#5eead4" strokeWidth="5" fill="none"
                    strokeLinecap="round" strokeDasharray="157" strokeDashoffset="12.6"
                    transform="rotate(-90 30 30)" className="spend-anim"
                  />
                </svg>
                <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:AC }}>92%</div>
              </div>
            </div>
            <div style={{ paddingTop:14, borderTop:"1px solid rgba(255,255,255,0.06)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:12, color:GN, fontWeight:600 }}>$224 left</span>
              <span style={{ fontSize:11, color:S }}>until Dec 31</span>
            </div>
          </div>

          <div style={{ ...gl(), padding:18, marginBottom:20 }}>
            <h3 style={{ fontSize:14, color:W, fontWeight:700, marginBottom:14 }}>This Week</h3>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", gap:6, height:110 }}>
              {WEEK_DATA.map((d, i) => (
                <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
                  <div style={{ fontSize:9, color:d.active ? AC : S2, fontWeight:600 }}>${d.a}</div>
                  {d.dash ? (
                    <div style={{ width:"100%", height:d.h, border:"1.5px dashed rgba(255,255,255,0.15)", borderRadius:6 }} />
                  ) : (
                    <div className="bar-anim" style={{ width:"100%", height:d.h, background:d.c, borderRadius:6, animationDelay:i*60+"ms" }} />
                  )}
                  <div style={{ fontSize:10, color:d.active ? AC : S, fontWeight:600 }}>{d.d}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize:15, color:W, fontWeight:700, marginBottom:12 }}>By Category</h3>
            {CATS.map((c, i) => (
              <div key={i} style={{ ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                <div style={{ width:42, height:42, borderRadius:12, background:c.ibg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <c.icon size={18} color={c.ic} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                    <span style={{ fontSize:13, color:W, fontWeight:600 }}>{c.name}</span>
                    <span style={{ fontSize:13, color:W, fontWeight:700 }}>${c.amt}</span>
                  </div>
                  <div style={{ height:5, background:"rgba(255,255,255,0.06)", borderRadius:6, overflow:"hidden" }}>
                    <div style={{ height:"100%", width: c.pct + "%", background:c.bar, borderRadius:6, transition:"width .8s ease" }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const WalletScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 100px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Wallet</h2>
      </div>
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {(["cards","crypto"] as const).map(t => (
          <T key={t} onClick={() => setWTab(t)} active="rgba(94,234,212,0.15)" style={{
            padding:"9px 18px", borderRadius:22, fontSize:12, fontWeight:600,
            background: wTab===t ? "rgba(94,234,212,0.12)" : "rgba(255,255,255,0.05)",
            color: wTab===t ? AC : S,
            boxShadow: wTab===t ? "0 2px 10px rgba(94,234,212,0.1)" : "none",
            border: wTab===t ? "1px solid rgba(94,234,212,0.2)" : "1px solid transparent",
            minHeight:40, textTransform:"capitalize",
          }}>{t}</T>
        ))}
      </div>

      {wTab === "cards" ? (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {cards.map(c => <CardVisual key={c.id} card={c} cardVis={cardVis} />)}
          <T onClick={() => openSheet("add-card")} style={{ width:"100%", ...gl("rgba(94,234,212,0.08)", 18, { border:"1px solid rgba(94,234,212,0.2)" }), padding:"14px", color:AC, fontSize:14, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:8, minHeight:52 }}>
            <Plus size={18}/> Add New Card
          </T>
        </div>
      ) : (
        <div>
          <div style={{ ...gl(), padding:20, marginBottom:18, textAlign:"center" }}>
            <div style={{ fontSize:12, color:S, fontWeight:500 }}>Total Portfolio Value</div>
            <div style={{ fontSize:30, color:W, fontWeight:800, marginTop:6 }}>${fmtM(cryptoTotal)}</div>
          </div>
          {CRYPTO.map(c => {
            const val = c.price * c.bal;
            const pos = c.chg >= 0;
            return (
              <div key={c.id} style={{ ...gl(), padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                  <div style={{ width:38, height:38, borderRadius:"50%", background:c.clr, display:"flex", alignItems:"center", justifyContent:"center", color:W, fontWeight:800, fontSize:14 }}>
                    {c.sym[0]}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, color:W, fontWeight:700 }}>{c.name}</div>
                    <div style={{ fontSize:11, color:S }}>{c.sym}</div>
                  </div>
                  <div style={{ fontSize:12, color: pos ? GN : "#f87171", fontWeight:700 }}>{pos ? "+" : ""}{c.chg}%</div>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", paddingTop:10, borderTop:"1px solid rgba(255,255,255,0.06)" }}>
                  <div>
                    <div style={{ fontSize:10, color:S }}>Price</div>
                    <div style={{ fontSize:12, color:W, fontWeight:600, marginTop:2 }}>${fmtM(c.price)}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:10, color:S }}>Balance</div>
                    <div style={{ fontSize:12, color:W, fontWeight:600, marginTop:2 }}>{c.bal.toLocaleString()} {c.sym}</div>
                    <div style={{ fontSize:10, color:AC, marginTop:1 }}>≈ ${fmtM(val)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const ChatScreen = (
    <div style={{ flex:1, overflowY:"auto", paddingBottom:100, animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 20px 16px" }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Chat</h2>
        <T onClick={() => openSub("find-people")} style={{ ...gl("rgba(255,255,255,0.07)", 14, { boxShadow:"none", padding:0 }), width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", color:S }}>
          <Plus size={20}/>
        </T>
      </div>
      <div style={{ padding:"0 20px 14px" }}>
        <div style={{ position:"relative" }}>
          <Search size={16} color={S2} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)" }} />
          <input value={chatSearch} onChange={e => setChatSearch(e.target.value)} placeholder="Search chats..." style={{ width:"100%", padding:"12px 16px 12px 40px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:48 }} />
        </div>
      </div>

      {pendingReqs.length > 0 && (
        <div style={{ padding:"0 20px 14px" }}>
          <div style={{ fontSize:12, color:S, fontWeight:600, marginBottom:8 }}>Pending Requests</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {pendingReqs.map(r => (
              <div key={r.id} style={{ ...gl(), padding:10, display:"flex", alignItems:"center", gap:10 }}>
                <Av ini={r.ini} g={r.g} sz={38} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, color:W, fontWeight:600 }}>{r.name}</div>
                  <div style={{ fontSize:11, color:S }}>{r.dir === "sent" ? "Request sent" : "Wants to connect"}</div>
                </div>
                {r.dir === "received" ? (
                  <T onClick={() => acceptReq(r.name)} style={{ background:AC, color:"#001535", border:"none", padding:"6px 14px", borderRadius:10, fontSize:11, fontWeight:700 }}>Accept</T>
                ) : (
                  <span style={{ fontSize:11, color:S2 }}>Pending</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        {filteredChats.length === 0 ? (
          <div style={{ padding:30, textAlign:"center", color:S, fontSize:13 }}>No chats found</div>
        ) : filteredChats.map((conv) => {
          const ct = contacts.find(x => x.id === conv.cid);
          if (!ct) return null;
          return (
            <T key={conv.cid}
              onClick={() => { setCurChat({ id:ct.id, name:ct.name, ini:ct.ini, g:ct.g, on:ct.on }); setScreen("chat-view"); }}
              active="rgba(255,255,255,0.06)"
              style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"14px 20px", background:"transparent", border:"none", borderBottom:"1px solid rgba(255,255,255,0.05)", textAlign:"left" }}>
              <Av ini={ct.ini} g={ct.g} on={ct.on} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:14, color:W, fontWeight:600 }}>{ct.name}</span>
                  <span style={{ fontSize:11, color:S }}>{conv.time}</span>
                </div>
                <div style={{ fontSize:12, color:S, marginTop:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{conv.last}</div>
              </div>
              {conv.unread > 0 && (
                <div style={{ minWidth:20, height:20, padding:"0 6px", borderRadius:10, background:AC, color:"#001535", fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>{conv.unread}</div>
              )}
            </T>
          );
        })}
      </div>
    </div>
  );

  const ChatView = () => {
    const conv = chatConvs.find(c => c.cid === curChat?.id);
    const endRef = useRef<HTMLDivElement>(null);
    useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [conv?.msgs.length]);
    if (!curChat) return null;
    return (
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:10 }}>
        <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
          <T onClick={() => { setCurChat(null); setScreen("chat"); }} active="rgba(255,255,255,0.1)" style={{ padding:10, background:"none", border:"none", color:W, borderRadius:14, width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <ChevronLeft size={22}/>
          </T>
          <Av ini={curChat.ini} g={curChat.g} on={curChat.on} sz={40} />
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:14, color:W, fontWeight:700 }}>{curChat.name}</div>
            <div style={{ fontSize:11, color: curChat.on ? GN : S }}>{curChat.on ? "Online" : "Offline"}</div>
          </div>
          <T onClick={() => toast("Voice call")} style={{ padding:8, background:"none", border:"none", color:S, borderRadius:12, width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center" }}><Phone size={18}/></T>
          <T onClick={() => toast("Video call")} style={{ padding:8, background:"none", border:"none", color:S, borderRadius:12, width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center" }}><Video size={18}/></T>
          <T onClick={() => toast("More options")} style={{ padding:8, background:"none", border:"none", color:S, borderRadius:12, width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center" }}><MoreVertical size={18}/></T>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"16px 16px" }}>
          {conv?.msgs.map((m) => (
            <div key={m.id} style={{ display:"flex", justifyContent: m.sent ? "flex-end" : "flex-start", marginBottom:10 }}>
              <div style={{ maxWidth:"78%" }}>
                {m.type === "money" ? (
                  <div style={{
                    padding:"12px 16px", borderRadius:18,
                    background: "linear-gradient(135deg,rgba(94,234,212,0.25),rgba(52,211,153,0.18))",
                    border:"1px solid rgba(94,234,212,0.3)",
                    textAlign:"center", minWidth:160,
                  }}>
                    <div style={{ fontSize:22 }}>💰</div>
                    <div style={{ fontSize:18, fontWeight:800, color:W, marginTop:4 }}>
                      {m.cur === "ZAR" ? "R" : "$"}{m.amt.toFixed(2)}
                    </div>
                    <div style={{ fontSize:10, color:AC, fontWeight:600, marginTop:2 }}>{m.cur} sent</div>
                  </div>
                ) : (
                  <div style={{
                    padding:"10px 14px", borderRadius:18,
                    background: m.sent ? "rgba(94,234,212,0.18)" : "rgba(255,255,255,0.07)",
                    color:W, fontSize:13.5, lineHeight:1.4,
                    border: m.sent ? "1px solid rgba(94,234,212,0.2)" : "1px solid rgba(255,255,255,0.08)",
                  }}>{m.text}</div>
                )}
                <div style={{ fontSize:10, color:S2, marginTop:3, textAlign: m.sent ? "right" : "left" }}>{m.time}</div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="safe-bottom" style={{ padding:"10px 12px", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <T onClick={openSendFromChat} style={{ ...gl("rgba(94,234,212,0.12)", "50%", { boxShadow:"none", border:"1px solid rgba(94,234,212,0.25)" }), width:42, height:42, display:"flex", alignItems:"center", justifyContent:"center", color:AC, padding:0 }}>
              <DollarSign size={18}/>
            </T>
            <input
              value={msgIn}
              onChange={e => setMsgIn(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMsg()}
              placeholder="Type a message..."
              style={{ flex:1, padding:"11px 16px", ...gl("rgba(255,255,255,0.07)", 24, { boxShadow:"none" }), color:W, fontSize:14, outline:"none", minHeight:44, minWidth:0 }}
            />
            <T onClick={msgIn.trim() ? sendMsg : () => toast("Voice note")} style={{ background:AC, color:"#001535", border:"none", borderRadius:"50%", width:42, height:42, display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}>
              {msgIn.trim() ? <Send size={18}/> : <Mic size={18}/>}
            </T>
          </div>
        </div>
      </div>
    );
  };

  const ProfileScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 100px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Profile</h2>
        <T onClick={() => toast("Settings")} style={{ ...gl("rgba(255,255,255,0.07)", "50%", { boxShadow:"none", padding:0 }), width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", color:"rgba(255,255,255,0.6)" }}>
          <Settings size={18}/>
        </T>
      </div>

      <div style={{ ...gl(), padding:20, textAlign:"center", marginBottom:18 }}>
        <T onClick={() => openSub("edit-profile")} active="rgba(255,255,255,0.1)" style={{ position:"relative", background:"none", border:"none", padding:0, display:"inline-block", borderRadius:"50%" }}>
          <div style={{
            width:88, height:88, borderRadius:"50%",
            background:"linear-gradient(135deg,#5eead4,#06b6d4)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:30, fontWeight:800, color:W,
            boxShadow:"0 6px 24px rgba(94,234,212,0.3)",
          }}>
            {profName.split(" ").map(w => w[0]).join("").substring(0,2).toUpperCase()}
          </div>
          <div style={{ position:"absolute", bottom:0, right:0, width:28, height:28, borderRadius:"50%", background:AC, color:"#001535", display:"flex", alignItems:"center", justifyContent:"center", border:"3px solid #001535" }}>
            <Pencil size={12} strokeWidth={3}/>
          </div>
        </T>
        <div style={{ marginTop:14, fontSize:18, color:W, fontWeight:700 }}>{profName}</div>
        <div style={{ fontSize:12, color:AC, marginTop:2 }}>{profUser}</div>
      </div>

      <div style={{ ...gl(), padding:6, marginBottom:18 }}>
        {[
          { Icon:UserIcon, label:"Edit Profile", val:profEmail, fn: () => openSub("edit-profile") },
          { Icon:Phone, label:"Phone", val:profPhone },
          { Icon:CreditCard, label:"Cards", val: cards.length + " linked", fn: () => setScreen("wallet") },
          { Icon:Users, label:"People", val: contacts.length + " contacts", fn: () => openSub("find-people") },
        ].map((row, i, arr) => (
          <T key={row.label} onClick={row.fn || (() => {})} active="rgba(255,255,255,0.05)" style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"none", border:"none", borderBottom: i < arr.length-1 ? "1px solid rgba(255,255,255,0.05)" : "none", textAlign:"left" }}>
            <div style={{ width:36, height:36, borderRadius:11, background:"rgba(94,234,212,0.1)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <row.Icon size={16} color={AC}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600 }}>{row.label}</div>
              <div style={{ fontSize:11, color:S, marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{row.val}</div>
            </div>
            <ChevronRight size={16} color={S2}/>
          </T>
        ))}
      </div>

      <div style={{ ...gl(), padding:6, marginBottom:18 }}>
        {[
          { Icon:Shield, label:"Security", desc:"2FA, biometrics, devices", clr:"#34d399", bg:"rgba(52,211,153,0.12)" },
          { Icon:Bell, label:"Notifications", desc:"Push, email, SMS", clr:"#60a5fa", bg:"rgba(96,165,250,0.12)" },
          { Icon:HelpCircle, label:"Help & Support", desc:"FAQ, contact us", clr:"#c084fc", bg:"rgba(192,132,252,0.12)" },
        ].map((row, i, arr) => (
          <T key={row.label} onClick={() => toast(row.label)} active="rgba(255,255,255,0.05)" style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"none", border:"none", borderBottom: i < arr.length-1 ? "1px solid rgba(255,255,255,0.05)" : "none", textAlign:"left" }}>
            <div style={{ width:36, height:36, borderRadius:11, background:row.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <row.Icon size={16} color={row.clr}/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600 }}>{row.label}</div>
              <div style={{ fontSize:11, color:S, marginTop:2 }}>{row.desc}</div>
            </div>
            <ChevronRight size={16} color={S2}/>
          </T>
        ))}
      </div>

      <T onClick={() => toast("Logged out")} style={{ width:"100%", ...gl("rgba(248,113,113,0.08)", 16, { border:"1px solid rgba(248,113,113,0.2)" }), padding:"14px", color:"#f87171", fontSize:14, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:8, minHeight:52 }}>
        <LogOut size={18}/> Sign Out
      </T>
    </div>
  );

  /* ─────── Subscreens ─────── */
  const EditProfile = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:15 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Edit Profile</h3>
        <T onClick={saveProfile} style={{ background:AC, color:"#001535", border:"none", padding:"8px 16px", borderRadius:12, fontSize:13, fontWeight:700 }}>
          Save
        </T>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"4px 20px 24px" }}>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:24 }}>
          <div style={{ width:96, height:96, borderRadius:"50%", background:"linear-gradient(135deg,#5eead4,#06b6d4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, fontWeight:800, color:W }}>
            {editName.split(" ").map(w => w[0]).join("").substring(0,2).toUpperCase() || "?"}
          </div>
        </div>
        {[
          { lbl:"Full Name", val:editName, set:setEditName, ph:"Your full name" },
          { lbl:"Username", val:editUser, set:setEditUser, ph:"@username" },
          { lbl:"Email", val:editEmail, set:setEditEmail, ph:"you@example.com" },
          { lbl:"Phone", val:editPhone, set:setEditPhone, ph:"+1 555 000 0000" },
        ].map(f => (
          <div key={f.lbl} style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>{f.lbl}</label>
            <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph} style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50 }}/>
          </div>
        ))}
      </div>
    </div>
  );

  const FindPeople = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:15 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Find People</h3>
      </div>
      <div style={{ padding:"4px 20px 14px" }}>
        <div style={{ position:"relative" }}>
          <Search size={16} color={S2} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)" }}/>
          <input autoFocus value={fpQuery} onChange={e => setFpQuery(e.target.value)} placeholder="Name, email, phone or @user" style={{ width:"100%", padding:"12px 16px 12px 40px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:48 }}/>
        </div>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"0 20px 24px" }}>
        {!fpQuery ? (
          <div style={{ textAlign:"center", color:S, fontSize:13, padding:"40px 20px" }}>
            Start typing to find people on HazelPay
          </div>
        ) : filteredFP.length === 0 ? (
          <div style={{ textAlign:"center", color:S, fontSize:13, padding:"40px 20px" }}>
            No people found
          </div>
        ) : filteredFP.map(u => {
          const isSent = pendingReqs.some(r => r.name === u.name && r.dir === "sent");
          return (
            <div key={u.id} style={{ ...gl(), padding:12, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <Av ini={u.ini} g={u.g} sz={42}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, color:W, fontWeight:600 }}>{u.name}</div>
                <div style={{ fontSize:11, color:S, marginTop:2 }}>{u.uid}</div>
              </div>
              {isSent ? (
                <span style={{ fontSize:11, color:S2, padding:"6px 12px" }}>Pending</span>
              ) : (
                <T onClick={() => sendReq(u.id)} style={{ background:AC, color:"#001535", border:"none", padding:"6px 14px", borderRadius:10, fontSize:11, fontWeight:700 }}>
                  Connect
                </T>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ─────── Sheets ─────── */
  const Backdrop = ({ onClick }: { onClick: () => void }) => (
    <div onClick={onClick} style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.5)", backdropFilter:"blur(4px)", zIndex:20, animation:"afi .2s ease-out" }} />
  );
  const SheetWrap = ({ children, height = "auto" }: { children: ReactNode; height?: string }) => (
    <div className="asu safe-bottom" style={{
      position:"absolute", left:0, right:0, bottom:0, zIndex:21,
      background:"linear-gradient(180deg,#0a2846 0%,#001535 100%)",
      borderTopLeftRadius:28, borderTopRightRadius:28,
      borderTop:"1px solid rgba(255,255,255,0.08)",
      maxHeight:"88%", height, display:"flex", flexDirection:"column",
      boxShadow:"0 -16px 50px rgba(0,0,0,0.5)",
    }}>
      <div style={{ display:"flex", justifyContent:"center", padding:"10px 0 4px" }}>
        <div style={{ width:38, height:4, borderRadius:2, background:"rgba(255,255,255,0.2)" }}/>
      </div>
      {children}
    </div>
  );

  const SendSheet = sheet === "send" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 14px" }}>
          {sendStep > 1 && !sendFromChat && (
            <T onClick={() => setSendStep(sendStep - 1)} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:12, padding:0 }}>
              <ChevronLeft size={20}/>
            </T>
          )}
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>
            {sendStep === 1 ? "Send to" : sendStep === 2 ? "Payment method" : "Enter amount"}
          </h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}>
            <X size={20}/>
          </T>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"0 16px 24px" }}>
          {sendStep === 1 && (
            <>
              <div style={{ fontSize:11, color:S, fontWeight:600, marginBottom:8 }}>YOUR CONTACTS</div>
              {contacts.map(ct => (
                <T key={ct.id} onClick={() => { setSendRecip(ct); setSendStep(2); }} active="rgba(255,255,255,0.06)" style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"10px 12px", background:"none", border:"none", borderRadius:14, textAlign:"left", marginBottom:4 }}>
                  <Av ini={ct.ini} g={ct.g} sz={40} on={ct.on}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, color:W, fontWeight:600 }}>{ct.name}</div>
                    <div style={{ fontSize:11, color:S, marginTop:2 }}>{ct.ph}</div>
                  </div>
                  <ChevronRight size={16} color={S2}/>
                </T>
              ))}
            </>
          )}

          {sendStep === 2 && sendRecip && (
            <>
              <div style={{ ...gl(), padding:12, display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
                <Av ini={sendRecip.ini} g={sendRecip.g} sz={42}/>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:11, color:S }}>Sending to</div>
                  <div style={{ fontSize:14, color:W, fontWeight:700 }}>{sendRecip.name}</div>
                </div>
              </div>
              <div style={{ fontSize:11, color:S, fontWeight:600, marginBottom:8 }}>CHOOSE METHOD</div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {PAY_METHODS.map(m => (
                  <T key={m.id} onClick={() => { setSendMeth(m); setSendStep(3); }} active="rgba(255,255,255,0.06)" style={{ display:"flex", alignItems:"center", gap:12, padding:12, ...gl(), border:"1px solid rgba(255,255,255,0.06)", textAlign:"left" }}>
                    <div style={{ width:42, height:42, borderRadius:12, background:m.color, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <m.icon size={18} color={m.ic}/>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, color:W, fontWeight:600 }}>{m.name}</div>
                      <div style={{ fontSize:11, color:S, marginTop:2 }}>{m.sub}</div>
                    </div>
                    <ChevronRight size={16} color={S2}/>
                  </T>
                ))}
              </div>
            </>
          )}

          {sendStep === 3 && sendMeth && sendRecip && (
            <>
              <div style={{ textAlign:"center", marginBottom:20 }}>
                <div style={{ fontSize:11, color:S, fontWeight:600 }}>Sending to {sendRecip.name}</div>
                <div style={{ display:"flex", justifyContent:"center", alignItems:"baseline", gap:6, marginTop:14 }}>
                  <span style={{ fontSize:28, color:S, fontWeight:700 }}>{sendMeth.sym}</span>
                  <input
                    type="number" inputMode="decimal" autoFocus
                    value={sendAmt} onChange={e => setSendAmt(e.target.value)}
                    placeholder="0.00"
                    style={{ width:200, fontSize:44, fontWeight:800, color:W, background:"transparent", border:"none", outline:"none", textAlign:"left", padding:0 }}
                  />
                </div>
                <div style={{ fontSize:11, color:S, marginTop:4 }}>{sendMeth.name}</div>
              </div>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>
                {sendMeth.id === "stellar" || sendMeth.id === "xrp" || sendMeth.id === "xlm" || sendMeth.id === "usdt" ? "Wallet address" : "Note / Reference"}
              </label>
              <input value={sendDetail} onChange={e => setSendDetail(e.target.value)} placeholder={sendMeth.id === "stellar" ? "GA...XLM address" : "What is this for?"} style={{ width:"100%", padding:"12px 14px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:48 }}/>
              <T onClick={confirmSend} style={{ width:"100%", marginTop:18, padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", gap:8, minHeight:54, boxShadow:"0 6px 20px rgba(94,234,212,0.35)" }}>
                <Send size={16}/> Send {sendMeth.sym}{sendAmt || "0.00"}
              </T>
            </>
          )}
        </div>
      </SheetWrap>
    </>
  );

  const AddCardSheet = sheet === "add-card" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 14px" }}>
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Add Card</h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}>
            <X size={20}/>
          </T>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"0 16px 24px" }}>
          <CardVisual cardVis={false} preview newCardNum={newCardNum} newCardName={newCardName} newCardExp={newCardExp} selTheme={selTheme}/>
          <div style={{ marginTop:18 }}>
            <div style={{ fontSize:11, color:S, fontWeight:600, marginBottom:8 }}>CARD COLOR</div>
            <div style={{ display:"flex", gap:8, overflowX:"auto", paddingBottom:4 }}>
              {CARD_THEMES.map((t, i) => (
                <T key={i} onClick={() => setSelTheme(i)} style={{
                  width:50, height:50, borderRadius:14, background:t.bg, flexShrink:0, padding:0,
                  border: selTheme === i ? "2px solid " + AC : "2px solid rgba(255,255,255,0.1)",
                  boxShadow: selTheme === i ? "0 0 0 3px rgba(94,234,212,0.2)" : "none",
                  display:"flex", alignItems:"center", justifyContent:"center", color:W,
                }}>
                  {selTheme === i && <Check size={18}/>}
                </T>
              ))}
            </div>
          </div>

          <div style={{ marginTop:18 }}>
            <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>CARD NUMBER</label>
            <input value={newCardNum} onChange={e => {
              const v = e.target.value.replace(/\D/g,"").slice(0,16);
              setNewCardNum(v.replace(/(.{4})/g,"$1 ").trim());
            }} placeholder="1234 5678 9012 3456" inputMode="numeric" style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50, letterSpacing:1 }}/>
          </div>
          <div style={{ marginTop:12 }}>
            <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>CARDHOLDER NAME</label>
            <input value={newCardName} onChange={e => setNewCardName(e.target.value)} placeholder="John Doe" style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50 }}/>
          </div>
          <div style={{ marginTop:12, display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <div>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>EXPIRY</label>
              <input value={newCardExp} onChange={e => {
                let v = e.target.value.replace(/\D/g,"").slice(0,4);
                if (v.length >= 3) v = v.slice(0,2) + "/" + v.slice(2);
                setNewCardExp(v);
              }} placeholder="MM/YY" inputMode="numeric" style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50 }}/>
            </div>
            <div>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>CVV</label>
              <input value={newCardCvv} onChange={e => setNewCardCvv(e.target.value.replace(/\D/g,"").slice(0,4))} placeholder="•••" inputMode="numeric" style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50 }}/>
            </div>
          </div>

          <T onClick={addCard} style={{ width:"100%", marginTop:20, padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54, boxShadow:"0 6px 20px rgba(94,234,212,0.35)" }}>
            Add Card
          </T>
        </div>
      </SheetWrap>
    </>
  );

  const MonthPickerSheet = sheet === "month-picker" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 14px" }}>
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Pick Month</h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}>
            <X size={20}/>
          </T>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"0 16px 24px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
            <T onClick={() => setPickYear(y => y-1)} style={{ width:40, height:40, borderRadius:12, ...gl("rgba(255,255,255,0.07)", 12, { boxShadow:"none" }), color:W, display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}><ChevronLeft size={18}/></T>
            <div style={{ fontSize:22, color:W, fontWeight:800 }}>{pickYear}</div>
            <T onClick={() => setPickYear(y => y+1)} style={{ width:40, height:40, borderRadius:12, ...gl("rgba(255,255,255,0.07)", 12, { boxShadow:"none" }), color:W, display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}><ChevronRight size={18}/></T>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
            {MS.map((m, i) => (
              <T key={i} onClick={() => setPickMonth(i)} style={{
                padding:"14px 8px", borderRadius:14, fontSize:13, fontWeight:700,
                background: pickMonth === i ? "rgba(94,234,212,0.18)" : "rgba(255,255,255,0.05)",
                color: pickMonth === i ? AC : W,
                border: pickMonth === i ? "1px solid rgba(94,234,212,0.3)" : "1px solid rgba(255,255,255,0.06)",
              }}>{m}</T>
            ))}
          </div>
          <T onClick={applyMonth} style={{ width:"100%", marginTop:20, padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54 }}>
            Apply
          </T>
        </div>
      </SheetWrap>
    </>
  );

  const NAV_ITEMS = [
    { id:"home" as const, Icon:HomeIcon, label:"Home" },
    { id:"analytics" as const, Icon:BarChart3, label:"Analytics" },
    { id:"wallet" as const, Icon:WalletIcon, label:"Wallet" },
    { id:"chat" as const, Icon:MessageCircle, label:"Chat" },
    { id:"profile" as const, Icon:UserIcon, label:"Profile" },
  ];

  const BottomNav = (
    <div className="safe-bottom" style={{
      position:"absolute", bottom:0, left:0, right:0, zIndex:5,
      background:"rgba(0,15,40,0.85)",
      backdropFilter:"blur(24px)",
      WebkitBackdropFilter:"blur(24px)",
      borderTop:"1px solid rgba(255,255,255,0.07)",
      padding:"6px 2px 4px",
      display:"flex", justifyContent:"space-around",
    }}>
      {NAV_ITEMS.map(item => {
        const on = screen === item.id || (item.id === "chat" && screen === "chat-view");
        return (
          <T key={item.id} onClick={() => setScreen(item.id)} active="rgba(94,234,212,0.08)" style={{
            display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"7px 10px",
            borderRadius:16, border:"none",
            background: on ? "rgba(94,234,212,0.08)" : "transparent",
            position:"relative", minWidth:56, minHeight:54,
          }}>
            <item.Icon size={20} color={on ? AC : "rgba(255,255,255,0.3)"}/>
            <span style={{ fontSize:9, fontWeight: on ? 700 : 500, color: on ? AC : "rgba(255,255,255,0.3)" }}>{item.label}</span>
            {on && <div style={{ position:"absolute", bottom:0, width:4, height:4, background:AC, borderRadius:"50%", boxShadow:"0 0 8px rgba(94,234,212,0.6)" }}/>}
          </T>
        );
      })}
    </div>
  );

  const screenMap: Record<string, ReactNode> = {
    home: HomeScreen,
    analytics: AnalyticsScreen,
    wallet: WalletScreen,
    chat: ChatScreen,
    profile: ProfileScreen,
  };

  return (
    <>
      <style>{`
        html, body { margin: 0; padding: 0; background: #001535; font-family: 'Montserrat', sans-serif; -webkit-font-smoothing: antialiased; overscroll-behavior: none; }
        input, button, textarea, select { font-family: 'Montserrat', sans-serif; }
        input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.3); }
        input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        .hp-shell ::-webkit-scrollbar { width: 0; height: 0; display: none; }
        @keyframes hp-fadeUp { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }
        @keyframes hp-slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes hp-fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes hp-float1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(12px,-16px) scale(1.04); } }
        @keyframes hp-float2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-16px,12px) scale(1.06); } }
        @keyframes hp-ringDraw { from { stroke-dashoffset: 553; } to { stroke-dashoffset: 110.6; } }
        @keyframes hp-barGrow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes hp-spendDraw { from { stroke-dashoffset: 157; } to { stroke-dashoffset: 12.6; } }
        @keyframes hp-toastIn { from { opacity:0; transform: translate(-50%,20px); } to { opacity:1; transform: translate(-50%,0); } }
        .afu { animation: hp-fadeUp .3s ease-out both; }
        .asu { animation: hp-slideUp .35s cubic-bezier(.16,1,.3,1) both; }
        .afi { animation: hp-fadeIn .25s ease-out both; }
        .ring-anim { animation: hp-ringDraw 1.2s ease-out .3s both; }
        .bar-anim { animation: hp-barGrow .6s ease-out both; transform-origin: bottom; }
        .spend-anim { animation: hp-spendDraw 1s ease-out .3s both; }
        .safe-top { padding-top: env(safe-area-inset-top, 0px); }
        .safe-bottom { padding-bottom: env(safe-area-inset-bottom, 0px); }
      `}</style>
      <div className="hp-shell" style={{
        minHeight:"100vh", width:"100%", display:"flex", justifyContent:"center",
        background:"#001535",
      }}>
        <div style={{
          height:"100vh", display:"flex", flexDirection:"column",
          width:"100%", maxWidth:430, margin:"0 auto", position:"relative",
          background:"linear-gradient(160deg,#001535 0%,#001e50 18%,#002860 38%,#0a3650 58%,#0d4248 78%,#0a3838 100%)",
          fontFamily:"Montserrat, sans-serif", overflow:"hidden",
        }}>
          <div style={{ position:"absolute", top:-80, right:-80, width:240, height:240, background:"radial-gradient(circle,rgba(94,234,212,0.06) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none", animation:"hp-float1 8s ease-in-out infinite" }}/>
          <div style={{ position:"absolute", bottom:140, left:-60, width:200, height:200, background:"radial-gradient(circle,rgba(96,165,250,0.04) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none", animation:"hp-float2 10s ease-in-out infinite" }}/>

          {screenMap[screen]}
          {screen === "chat-view" && <ChatView />}
          {subScreen === "edit-profile" && EditProfile}
          {subScreen === "find-people" && FindPeople}

          {SendSheet}
          {AddCardSheet}
          {MonthPickerSheet}

          {screen !== "chat-view" && !subScreen && BottomNav}

          {toastMsg && (
            <div style={{
              position:"fixed", bottom:110, left:"50%", transform:"translateX(-50%)",
              zIndex:9999, padding:"10px 20px", borderRadius:14, fontSize:13, fontWeight:600,
              color:W, pointerEvents:"none", whiteSpace:"nowrap",
              backdropFilter:"blur(16px)",
              background:"rgba(94,234,212,0.2)",
              border:"1px solid rgba(94,234,212,0.3)",
              boxShadow:"0 4px 20px rgba(0,0,0,0.3)",
              animation:"hp-toastIn .25s ease-out both",
            }}>{toastMsg}</div>
          )}
        </div>
      </div>
    </>
  );
}
