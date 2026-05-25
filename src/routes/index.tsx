import { createFileRoute } from "@tanstack/react-router";
import {
  useState, useEffect, useRef, useMemo,
  type CSSProperties, type ReactNode, type ChangeEvent,
} from "react";
import {
  Bell, Send, Download, ArrowLeftRight, Users, Search, ShoppingBag,
  Building2, Coffee, PlayCircle, Car, Code, ShoppingCart, Plus,
  ChevronLeft, ChevronRight, X, Phone, Video, MoreVertical, Mic,
  BarChart3, Wallet as WalletIcon, MessageCircle,
  User as UserIcon, Settings as SettingsIcon, Pencil, Check, CalendarCheck,
  TrendingUp, Clock, Lightbulb, CheckCircle, Music, Building, Star,
  Coins, CreditCard, DollarSign, Shield, HelpCircle, LogOut, ChevronDown,
  Globe, Languages, Cloud, FileSpreadsheet, FileText, FileType, Camera,
  Trash2, Eye, EyeOff, Wallet, Briefcase, Heart, Plane, Film, Zap,
  Wifi, Home as HouseIcon, GraduationCap, Stethoscope, Gift, Dumbbell,
  Palette, Sun, Moon, Fingerprint, Smartphone, KeyRound, Mail, QrCode, ScanLine,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HazelPay — All your money in one place" },
      { name: "description", content: "HazelPay: send money, manage cards, trade crypto, and chat — beautifully on mobile." },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap" },
    ],
  }),
  component: HazelPayApp,
});

/* ───────── Constants ───────── */
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const CARD_THEMES = [
  { bg: "linear-gradient(135deg,#1e293b,#0f172a,#020617)", label: "Obsidian" },
  { bg: "linear-gradient(135deg,#2563eb,#4338ca,#3730a3)", label: "Royal" },
  { bg: "linear-gradient(135deg,#9333ea,#7c3aed,#6d28d9)", label: "Violet" },
  { bg: "linear-gradient(135deg,#059669,#0d9488,#0f766e)", label: "Emerald" },
  { bg: "linear-gradient(135deg,#e11d48,#be123c,#9f1239)", label: "Rose" },
  { bg: "linear-gradient(135deg,#f59e0b,#ea580c,#dc2626)", label: "Sunset" },
];

/* App themes (Appearance) */
type AppTheme = {
  id: string; name: string; desc: string; light: boolean;
  bg: string; accent: string; text: string;
};
const APP_THEMES: AppTheme[] = [
  { id:"hazel",    name:"HazelPay (default)", desc:"Deep ocean teal — signature look", light:false,
    bg:"linear-gradient(160deg,#001535 0%,#001e50 18%,#002860 38%,#0a3650 58%,#0d4248 78%,#0a3838 100%)",
    accent:"#5eead4", text:"#fff" },
  { id:"warm-dark", name:"Warm Dark", desc:"Burnt-orange accent on graphite", light:false,
    bg:"linear-gradient(160deg,#111111 0%,#1a1a1a 50%,#242424 100%)",
    accent:"#E87B3A", text:"#fff" },
  { id:"graphite", name:"Graphite Mono", desc:"Strictly monochrome luxury", light:false,
    bg:"linear-gradient(160deg,#0D0D0D 0%,#1A1A1A 50%,#222222 100%)",
    accent:"#ffffff", text:"#fff" },
  { id:"lavender", name:"Lavender Glass", desc:"Soft purple-to-blue, light mode", light:true,
    bg:"linear-gradient(180deg,#E4DEFA 0%,#C9D9F7 50%,#B8D0F5 100%)",
    accent:"#5B7FE8", text:"#1A1A2E" },
  { id:"neon",     name:"Neon Dark", desc:"Aggressive neon yellow-green", light:false,
    bg:"linear-gradient(160deg,#0F0F0F 0%,#1A1A1A 50%,#222222 100%)",
    accent:"#D4F23A", text:"#fff" },
  { id:"navy",     name:"Deep Navy", desc:"Institutional blue authority", light:false,
    bg:"linear-gradient(160deg,#0A1628 0%,#132342 50%,#1A2E52 100%)",
    accent:"#3D6DF8", text:"#fff" },
  { id:"warm-grad", name:"Warm Gradient", desc:"Coral hero on white body", light:true,
    bg:"linear-gradient(135deg,#FF6B6B 0%,#F28B3A 50%,#E8630A 100%)",
    accent:"#E05030", text:"#111827" },
];



type PayMethod = { id:string; name:string; sub:string; icon:LucideIcon; color:string; ic:string; cur:string; sym:string };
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

/* Default categories */
const DEFAULT_INCOME_CATS = ["Salary","Freelance","Investments","Gifts","Refunds","Other Income"];
const DEFAULT_EXPENSE_CATS = ["Shopping","Food & Drink","Transport","Subscriptions","Bills","Health","Entertainment","Travel","Education","Groceries","Gifts","Other"];

const EXP_CAT_META: Record<string, { icon: LucideIcon; ic: string; ibg: string }> = {
  "Shopping": { icon:ShoppingBag, ic:"#f87171", ibg:"rgba(248,113,113,0.12)" },
  "Food & Drink": { icon:Coffee, ic:"#fb923c", ibg:"rgba(251,146,60,0.12)" },
  "Transport": { icon:Car, ic:"#60a5fa", ibg:"rgba(96,165,250,0.12)" },
  "Subscriptions": { icon:Music, ic:"#c084fc", ibg:"rgba(192,132,252,0.12)" },
  "Bills": { icon:Zap, ic:"#fbbf24", ibg:"rgba(251,191,36,0.12)" },
  "Health": { icon:Stethoscope, ic:"#34d399", ibg:"rgba(52,211,153,0.12)" },
  "Entertainment": { icon:Film, ic:"#f472b6", ibg:"rgba(244,114,182,0.12)" },
  "Travel": { icon:Plane, ic:"#22d3ee", ibg:"rgba(34,211,238,0.12)" },
  "Education": { icon:GraduationCap, ic:"#818cf8", ibg:"rgba(129,140,248,0.12)" },
  "Groceries": { icon:ShoppingCart, ic:"#34d399", ibg:"rgba(52,211,153,0.12)" },
  "Gifts": { icon:Gift, ic:"#fb7185", ibg:"rgba(251,113,133,0.12)" },
  "Other": { icon:Wallet, ic:"#94a3b8", ibg:"rgba(148,163,184,0.12)" },
  "Fitness": { icon:Dumbbell, ic:"#34d399", ibg:"rgba(52,211,153,0.12)" },
  "Internet": { icon:Wifi, ic:"#60a5fa", ibg:"rgba(96,165,250,0.12)" },
  "Home": { icon:HouseIcon, ic:"#fb923c", ibg:"rgba(251,146,60,0.12)" },
};

const getCatMeta = (name: string) =>
  EXP_CAT_META[name] || { icon: Wallet, ic: "#94a3b8", ibg: "rgba(148,163,184,0.12)" };

/* Sample activities — 6 months of expenses across categories */
type Activity = { id: string; cat: string; name: string; amt: number; date: string; note?: string; receipt?: string };
const buildActivities = (): Activity[] => {
  const seed: Array<[string, string, number]> = [
    // [category, label, amount]
    ["Shopping","Zara",240], ["Shopping","Takealot",185], ["Shopping","Sneakers",1200],
    ["Food & Drink","Starbucks",78], ["Food & Drink","Nando's",165], ["Food & Drink","Tashas",420],
    ["Transport","Uber Ride",62], ["Transport","Petrol",890], ["Transport","Bolt",48],
    ["Subscriptions","Netflix",199], ["Subscriptions","Spotify",59], ["Subscriptions","iCloud",39],
    ["Bills","Electricity",740], ["Bills","Water",210], ["Bills","Vodacom",350],
    ["Health","Pharmacy",148], ["Health","Dis-Chem",95],
    ["Entertainment","Cinema",165], ["Entertainment","Concert",680],
    ["Travel","Flight to CPT",2400], ["Travel","AirBnB",1800],
    ["Education","Udemy Course",420],
    ["Groceries","Pick n Pay",680], ["Groceries","Woolworths",1140], ["Groceries","Checkers",560],
    ["Gifts","Birthday Gift",350],
  ];
  const today = new Date();
  const out: Activity[] = [];
  for (let m = 0; m < 6; m++) {
    const month = new Date(today.getFullYear(), today.getMonth() - m, 1);
    seed.forEach(([cat, name, baseAmt], i) => {
      // Vary slightly per month, and only include some each month
      if ((i + m) % 3 === 0 && m > 1) return;
      const day = 1 + ((i * 3 + m * 5) % 27);
      const d = new Date(month.getFullYear(), month.getMonth(), day);
      const variance = 1 + (((i + m) % 5) - 2) * 0.07;
      out.push({
        id: `${m}-${i}`,
        cat,
        name,
        amt: Math.round(baseAmt * variance),
        date: d.toISOString().slice(0, 10),
      });
    });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
};

/* World currencies (comprehensive) */
type Currency = { code: string; name: string; sym: string };
const CURRENCIES: Currency[] = [
  { code:"ZAR", name:"South African Rand", sym:"R" },
  { code:"USD", name:"US Dollar", sym:"$" },
  { code:"EUR", name:"Euro", sym:"€" },
  { code:"GBP", name:"British Pound", sym:"£" },
  { code:"JPY", name:"Japanese Yen", sym:"¥" },
  { code:"CNY", name:"Chinese Yuan", sym:"¥" },
  { code:"INR", name:"Indian Rupee", sym:"₹" },
  { code:"AUD", name:"Australian Dollar", sym:"A$" },
  { code:"CAD", name:"Canadian Dollar", sym:"C$" },
  { code:"CHF", name:"Swiss Franc", sym:"CHF" },
  { code:"HKD", name:"Hong Kong Dollar", sym:"HK$" },
  { code:"SGD", name:"Singapore Dollar", sym:"S$" },
  { code:"NZD", name:"New Zealand Dollar", sym:"NZ$" },
  { code:"SEK", name:"Swedish Krona", sym:"kr" },
  { code:"NOK", name:"Norwegian Krone", sym:"kr" },
  { code:"DKK", name:"Danish Krone", sym:"kr" },
  { code:"KRW", name:"South Korean Won", sym:"₩" },
  { code:"MXN", name:"Mexican Peso", sym:"$" },
  { code:"BRL", name:"Brazilian Real", sym:"R$" },
  { code:"RUB", name:"Russian Ruble", sym:"₽" },
  { code:"TRY", name:"Turkish Lira", sym:"₺" },
  { code:"AED", name:"UAE Dirham", sym:"د.إ" },
  { code:"SAR", name:"Saudi Riyal", sym:"﷼" },
  { code:"QAR", name:"Qatari Riyal", sym:"﷼" },
  { code:"KWD", name:"Kuwaiti Dinar", sym:"د.ك" },
  { code:"BHD", name:"Bahraini Dinar", sym:".د.ب" },
  { code:"OMR", name:"Omani Rial", sym:"﷼" },
  { code:"ILS", name:"Israeli Shekel", sym:"₪" },
  { code:"EGP", name:"Egyptian Pound", sym:"£" },
  { code:"NGN", name:"Nigerian Naira", sym:"₦" },
  { code:"GHS", name:"Ghanaian Cedi", sym:"₵" },
  { code:"KES", name:"Kenyan Shilling", sym:"KSh" },
  { code:"UGX", name:"Ugandan Shilling", sym:"USh" },
  { code:"TZS", name:"Tanzanian Shilling", sym:"TSh" },
  { code:"RWF", name:"Rwandan Franc", sym:"FRw" },
  { code:"ETB", name:"Ethiopian Birr", sym:"Br" },
  { code:"MAD", name:"Moroccan Dirham", sym:"د.م" },
  { code:"DZD", name:"Algerian Dinar", sym:"د.ج" },
  { code:"TND", name:"Tunisian Dinar", sym:"د.ت" },
  { code:"BWP", name:"Botswana Pula", sym:"P" },
  { code:"NAD", name:"Namibian Dollar", sym:"N$" },
  { code:"ZMW", name:"Zambian Kwacha", sym:"ZK" },
  { code:"MZN", name:"Mozambican Metical", sym:"MT" },
  { code:"AOA", name:"Angolan Kwanza", sym:"Kz" },
  { code:"XOF", name:"West African CFA", sym:"CFA" },
  { code:"XAF", name:"Central African CFA", sym:"FCFA" },
  { code:"PLN", name:"Polish Złoty", sym:"zł" },
  { code:"CZK", name:"Czech Koruna", sym:"Kč" },
  { code:"HUF", name:"Hungarian Forint", sym:"Ft" },
  { code:"RON", name:"Romanian Leu", sym:"lei" },
  { code:"BGN", name:"Bulgarian Lev", sym:"лв" },
  { code:"HRK", name:"Croatian Kuna", sym:"kn" },
  { code:"UAH", name:"Ukrainian Hryvnia", sym:"₴" },
  { code:"ISK", name:"Icelandic Króna", sym:"kr" },
  { code:"THB", name:"Thai Baht", sym:"฿" },
  { code:"VND", name:"Vietnamese Dong", sym:"₫" },
  { code:"IDR", name:"Indonesian Rupiah", sym:"Rp" },
  { code:"MYR", name:"Malaysian Ringgit", sym:"RM" },
  { code:"PHP", name:"Philippine Peso", sym:"₱" },
  { code:"PKR", name:"Pakistani Rupee", sym:"₨" },
  { code:"BDT", name:"Bangladeshi Taka", sym:"৳" },
  { code:"LKR", name:"Sri Lankan Rupee", sym:"₨" },
  { code:"NPR", name:"Nepalese Rupee", sym:"₨" },
  { code:"MMK", name:"Myanmar Kyat", sym:"K" },
  { code:"KHR", name:"Cambodian Riel", sym:"៛" },
  { code:"LAK", name:"Lao Kip", sym:"₭" },
  { code:"TWD", name:"Taiwan Dollar", sym:"NT$" },
  { code:"MOP", name:"Macanese Pataca", sym:"MOP$" },
  { code:"MNT", name:"Mongolian Tögrög", sym:"₮" },
  { code:"KZT", name:"Kazakhstani Tenge", sym:"₸" },
  { code:"UZS", name:"Uzbekistani Som", sym:"so'm" },
  { code:"AZN", name:"Azerbaijani Manat", sym:"₼" },
  { code:"GEL", name:"Georgian Lari", sym:"₾" },
  { code:"AMD", name:"Armenian Dram", sym:"֏" },
  { code:"BYN", name:"Belarusian Ruble", sym:"Br" },
  { code:"RSD", name:"Serbian Dinar", sym:"дин" },
  { code:"ALL", name:"Albanian Lek", sym:"L" },
  { code:"MKD", name:"Macedonian Denar", sym:"ден" },
  { code:"MDL", name:"Moldovan Leu", sym:"L" },
  { code:"ARS", name:"Argentine Peso", sym:"$" },
  { code:"CLP", name:"Chilean Peso", sym:"$" },
  { code:"COP", name:"Colombian Peso", sym:"$" },
  { code:"PEN", name:"Peruvian Sol", sym:"S/" },
  { code:"UYU", name:"Uruguayan Peso", sym:"$U" },
  { code:"BOB", name:"Bolivian Boliviano", sym:"Bs" },
  { code:"PYG", name:"Paraguayan Guaraní", sym:"₲" },
  { code:"VES", name:"Venezuelan Bolívar", sym:"Bs.S" },
  { code:"CRC", name:"Costa Rican Colón", sym:"₡" },
  { code:"GTQ", name:"Guatemalan Quetzal", sym:"Q" },
  { code:"HNL", name:"Honduran Lempira", sym:"L" },
  { code:"NIO", name:"Nicaraguan Córdoba", sym:"C$" },
  { code:"PAB", name:"Panamanian Balboa", sym:"B/." },
  { code:"DOP", name:"Dominican Peso", sym:"RD$" },
  { code:"CUP", name:"Cuban Peso", sym:"$" },
  { code:"JMD", name:"Jamaican Dollar", sym:"J$" },
  { code:"TTD", name:"Trinidad & Tobago Dollar", sym:"TT$" },
  { code:"BBD", name:"Barbadian Dollar", sym:"Bds$" },
  { code:"XCD", name:"East Caribbean Dollar", sym:"EC$" },
  { code:"AFN", name:"Afghan Afghani", sym:"؋" },
  { code:"IRR", name:"Iranian Rial", sym:"﷼" },
  { code:"IQD", name:"Iraqi Dinar", sym:"ع.د" },
  { code:"JOD", name:"Jordanian Dinar", sym:"د.أ" },
  { code:"LBP", name:"Lebanese Pound", sym:"ل.ل" },
  { code:"SYP", name:"Syrian Pound", sym:"£" },
  { code:"YER", name:"Yemeni Rial", sym:"﷼" },
];

const LANGUAGES = [
  "English","Afrikaans","isiZulu","isiXhosa","Sesotho","Setswana","Tshivenda",
  "Xitsonga","siSwati","French","Spanish","Portuguese","German","Italian",
  "Dutch","Mandarin","Cantonese","Japanese","Korean","Hindi","Arabic",
  "Swahili","Russian","Turkish","Greek","Hebrew","Thai","Vietnamese",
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
const todayISO = () => new Date().toISOString().slice(0, 10);
const firstOfMonthISO = (d = new Date()) =>
  new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
const lastOfMonthISO = (d = new Date()) =>
  new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);

const W = "#fff", S = "rgba(255,255,255,0.5)", S2 = "rgba(255,255,255,0.3)";
const AC = "#5eead4", GN = "#34d399", BL = "#60a5fa", PP = "#c084fc";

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
type Account = { id: number; bank: string; mask: string; type: string };

/* ───────── Avatar ───────── */
function Av({ ini, g, sz = 46, on, src }: { ini: string; g: string; sz?: number; on?: boolean; src?: string }) {
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <div
        style={{
          width: sz, height: sz, borderRadius: "50%",
          background: src ? `center/cover url(${src})` : (GRAD_MAP[g] || "linear-gradient(135deg,#5eead4,#06b6d4)"),
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: sz * 0.38, fontWeight: 700, color: W,
          boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
          overflow: "hidden",
        }}
      >
        {!src && ini}
      </div>
      {on && (
        <div style={{
          position: "absolute", bottom: 1, right: 1, width: 12, height: 12,
          background: GN, borderRadius: "50%",
          border: "2.5px solid rgba(0,20,50,0.9)",
          boxShadow: "0 0 8px rgba(52,211,153,0.5)",
        }}/>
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
  const theme = preview ? CARD_THEMES[selTheme ?? 0] : CARD_THEMES[card?.theme ?? 0];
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
    <div style={{
      position: "relative", background: theme.bg, borderRadius: 22, padding: 22, color: W,
      overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
      aspectRatio: "1.586 / 1", flexShrink: 0,
    }}>
      <div style={{ position:"absolute", top:-40, right:-40, width:160, height:160, background:"radial-gradient(circle,rgba(255,255,255,0.15) 0%,transparent 70%)", borderRadius:"50%" }}/>
      <div style={{ position:"absolute", bottom:-60, left:-60, width:200, height:200, background:"radial-gradient(circle,rgba(255,255,255,0.08) 0%,transparent 70%)", borderRadius:"50%" }}/>
      <div style={{ position:"relative", display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:11, opacity:0.7, letterSpacing:2, fontWeight:600 }}>LUMENS</div>
          <div style={{ fontSize:10, opacity:0.5, marginTop:2 }}>CARD</div>
        </div>
        <div style={{ width:36, height:26, borderRadius:6, background:"linear-gradient(135deg,#fbbf24,#f59e0b)", opacity:0.9 }} />
      </div>
      <div style={{ position:"relative", fontFamily:"monospace", fontSize:18, letterSpacing:2, marginTop:32, fontWeight:600 }}>
        {dispNum}
      </div>
      <div style={{ position:"relative", marginTop:18, display:"flex", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontSize:9, opacity:0.6, letterSpacing:1 }}>CARD HOLDER</div>
          <div style={{ fontSize:13, fontWeight:600, marginTop:2 }}>{holder}</div>
        </div>
        <div>
          <div style={{ fontSize:9, opacity:0.6, letterSpacing:1 }}>EXPIRES</div>
          <div style={{ fontSize:13, fontWeight:600, marginTop:2 }}>{exp}</div>
        </div>
      </div>
    </div>
  );
}

/* ───────── App ───────── */
type Screen = "home" | "analytics" | "wallet" | "chat" | "profile" | "chat-view" | "expenses";
type SubScreen =
  | null | "edit-profile" | "find-people" | "settings" | "category-detail"
  | "backup" | "account-settings" | "income-cats" | "expense-cats"
  | "notifications" | "appearance" | "security" | "help";
type Sheet =
  | null | "send" | "add-card" | "month-picker" | "budget-edit"
  | "currency-picker" | "language-picker" | "add-account" | "add-expense"
  | "swap" | "receive" | "qr-pay" | "pin";
type Phase = "chat" | "wallet";

function HazelPayApp() {
  const [screen, setScreen] = useState<Screen>("chat");
  const [subScreen, setSubScreen] = useState<SubScreen>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toastMsg, setToastMsg] = useState("");

  // Home / cards
  const [cardVis, setCardVis] = useState(false);
  const [txFilter, setTxFilter] = useState("");
  const [cards, setCards] = useState<Card[]>([
    { id: 1, num: "4583123456784829", holder: "KOJO AYIM", exp: "09/28", theme: 0 },
  ]);

  // Profile
  const [profName, setProfName] = useState("Kojo Ayim");
  const [profUser, setProfUser] = useState("@kojoayim");
  const [profEmail, setProfEmail] = useState("kojo@lumens.app");
  const [profPhone, setProfPhone] = useState("+233 54 441 0055");
  const [profDob, setProfDob] = useState("1995-04-21");
  const [profPic, setProfPic] = useState<string>("");
  const [profCover, setProfCover] = useState<string>("");
  const [dobYearPublic, setDobYearPublic] = useState(false);

  // Edit profile draft
  const [editName, setEditName] = useState(profName);
  const [editUser, setEditUser] = useState(profUser);
  const [editEmail, setEditEmail] = useState(profEmail);
  const [editPhone, setEditPhone] = useState(profPhone);
  const [editDob, setEditDob] = useState(profDob);
  const [editPic, setEditPic] = useState(profPic);
  const [editCover, setEditCover] = useState(profCover);

  // Budget
  const [activities, setActivities] = useState<Activity[]>(buildActivities);
  const [budgetAmount, setBudgetAmount] = useState(3000);
  const [budgetStart, setBudgetStart] = useState(firstOfMonthISO());
  const [budgetEnd, setBudgetEnd] = useState(lastOfMonthISO());
  const [editBudgetAmt, setEditBudgetAmt] = useState("3000");
  const [editBudgetStart, setEditBudgetStart] = useState(budgetStart);
  const [editBudgetEnd, setEditBudgetEnd] = useState(budgetEnd);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [catRangeMonths, setCatRangeMonths] = useState(3);

  // Settings
  const [prefCurrency, setPrefCurrency] = useState<Currency>(CURRENCIES[0]);
  const [prefLanguage, setPrefLanguage] = useState("English");
  const [incomeCats, setIncomeCats] = useState<string[]>(DEFAULT_INCOME_CATS);
  const [expenseCats, setExpenseCats] = useState<string[]>(DEFAULT_EXPENSE_CATS);
  const [newIncomeCat, setNewIncomeCat] = useState("");
  const [newExpenseCat, setNewExpenseCat] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([
    { id: 1, bank: "Standard Bank", mask: "•••• 4829", type: "Checking" },
  ]);
  const [newAccountBank, setNewAccountBank] = useState("");
  const [newAccountMask, setNewAccountMask] = useState("");
  const [newAccountType, setNewAccountType] = useState("Checking");
  const [currencySearch, setCurrencySearch] = useState("");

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

  // Month picker label (kept for budget display)
  const [pickYear, setPickYear] = useState(new Date().getFullYear());
  const [pickMonth, setPickMonth] = useState(new Date().getMonth());

  // Search
  const [fpQuery, setFpQuery] = useState("");
  const [chatSearch, setChatSearch] = useState("");

  // Nav phase + Expenses form
  const [phase, setPhase] = useState<Phase>("chat");
  const [expCat, setExpCat] = useState<string>("Groceries");
  const [expName, setExpName] = useState("");
  const [expAmt, setExpAmt] = useState("");
  const [expDate, setExpDate] = useState(todayISO());
  const [expNote, setExpNote] = useState("");
  const [expReceipt, setExpReceipt] = useState<string>("");
  const [viewReceipt, setViewReceipt] = useState<string>("");

  // Appearance / theme
  const [themeId, setThemeId] = useState<string>("hazel");
  const themeObj = APP_THEMES.find(t => t.id === themeId) || APP_THEMES[0];

  // Notifications prefs
  const [notif, setNotif] = useState({
    pushAll: true, payments: true, requests: true, chat: true,
    budget: true, security: true, marketing: false, sound: true, vibrate: true,
  });

  // Security (2FA, biometrics, devices)
  const [twoFA, setTwoFA] = useState(false);
  const [biometrics, setBiometrics] = useState(true);
  const [devices] = useState([
    { id:1, name:"iPhone 15 Pro", loc:"Cape Town, ZA", current:true, last:"Active now" },
    { id:2, name:"MacBook Pro", loc:"Cape Town, ZA", current:false, last:"2 hours ago" },
    { id:3, name:"iPad Air", loc:"Johannesburg, ZA", current:false, last:"3 days ago" },
  ]);

  // Wallet PIN
  const [walletPin, setWalletPin] = useState<string>("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinMode, setPinMode] = useState<"setup-1"|"setup-2"|"verify">("setup-1");
  const [pinInput, setPinInput] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");

  // QR pay
  const [qrPayStep, setQrPayStep] = useState<"scan"|"amount">("scan");
  const [qrPayAmt, setQrPayAmt] = useState("");


  // Swap & Receive
  const [swapFrom, setSwapFrom] = useState("btc");
  const [swapTo, setSwapTo] = useState("eth");
  const [swapAmt, setSwapAmt] = useState("");
  const [recvAsset, setRecvAsset] = useState("btc");

  const openSheet = (id: Sheet) => setSheet(id);
  const closeSheet = () => setSheet(null);
  const openSub = (id: SubScreen) => {
    setSubScreen(id);
    if (id === "edit-profile") {
      setEditName(profName); setEditUser(profUser); setEditEmail(profEmail);
      setEditPhone(profPhone); setEditDob(profDob); setEditPic(profPic); setEditCover(profCover);
    }
    if (id === "find-people") setFpQuery("");
  };
  const closeSub = () => { setSubScreen(null); setSelectedCat(null); };
  const toast = (m: string) => setToastMsg(m);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const curSym = prefCurrency.sym;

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

  // Budget calculations
  const periodActivities = useMemo(() =>
    activities.filter(a => a.date >= budgetStart && a.date <= budgetEnd),
    [activities, budgetStart, budgetEnd]
  );
  const totalSpent = useMemo(
    () => periodActivities.reduce((s, a) => s + a.amt, 0),
    [periodActivities]
  );
  const spendPct = budgetAmount > 0 ? Math.min(100, Math.round((totalSpent / budgetAmount) * 100)) : 0;
  const remaining = Math.max(0, budgetAmount - totalSpent);
  const catTotals = useMemo(() => {
    const m: Record<string, number> = {};
    periodActivities.forEach(a => { m[a.cat] = (m[a.cat] || 0) + a.amt; });
    return expenseCats
      .map(c => ({ name: c, amt: m[c] || 0 }))
      .filter(c => c.amt > 0)
      .sort((a, b) => b.amt - a.amt);
  }, [periodActivities, expenseCats]);
  const maxCatAmt = catTotals[0]?.amt || 1;

  // Category-detail data
  const catDetailGroups = useMemo(() => {
    if (!selectedCat) return [] as Array<{ key: string; label: string; items: Activity[]; total: number }>;
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - catRangeMonths);
    const cutoffISO = cutoff.toISOString().slice(0, 10);
    const items = activities.filter(a => a.cat === selectedCat && a.date >= cutoffISO);
    const grouped: Record<string, Activity[]> = {};
    items.forEach(a => {
      const d = new Date(a.date);
      const k = `${d.getFullYear()}-${String(d.getMonth()).padStart(2,"0")}`;
      (grouped[k] = grouped[k] || []).push(a);
    });
    return Object.keys(grouped).sort((a, b) => b.localeCompare(a)).map(k => {
      const [y, m] = k.split("-");
      const list = grouped[k].sort((a, b) => b.date.localeCompare(a.date));
      return {
        key: k,
        label: `${MONTHS[parseInt(m, 10)]} ${y}`,
        items: list,
        total: list.reduce((s, a) => s + a.amt, 0),
      };
    });
  }, [selectedCat, catRangeMonths, activities]);

  /* ─── actions ─── */
  const addCard = () => {
    const n = newCardNum.replace(/\D/g, "");
    if (n.length < 13) return toast("Enter a valid card number");
    if (!newCardName.trim()) return toast("Enter cardholder name");
    if (!/^\d{2}\/\d{2}$/.test(newCardExp)) return toast("Enter expiry as MM/YY");
    setCards(p => [...p, { id: Date.now(), num: n, holder: newCardName.trim().toUpperCase(), exp: newCardExp, theme: selTheme }]);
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
      ph: "Added via request", g: rg, on: false,
    }]);
    toast(name + " added to contacts");
  };

  const saveProfile = () => {
    if (!editName.trim() || !editEmail.trim()) return toast("Name and email required");
    setProfName(editName); setProfUser(editUser); setProfEmail(editEmail);
    setProfPhone(editPhone); setProfDob(editDob); setProfPic(editPic); setProfCover(editCover);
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

  const openSendFromChat = () => {
    if (!curChat) return;
    const ct = contacts.find(x => x.id === curChat.id);
    if (!ct) return;
    setSendFromChat(true); setSendRecip(ct);
    setSendStep(2); setSendMeth(null);
    openSheet("send");
  };

  const applyBudget = () => {
    const a = parseFloat(editBudgetAmt);
    if (!a || a <= 0) return toast("Enter a valid budget");
    if (editBudgetStart > editBudgetEnd) return toast("End date must be after start");
    setBudgetAmount(a); setBudgetStart(editBudgetStart); setBudgetEnd(editBudgetEnd);
    closeSheet(); toast("Budget updated");
  };

  const exportCSV = () => {
    const rows = [["Date","Category","Description","Amount"], ...activities.map(a => [a.date, a.cat, a.name, String(a.amt)])];
    const csv = rows.map(r => r.map(v => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `hazelpay-expenses-${todayISO()}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast("Expenses exported to CSV");
  };

  const handleFileToDataUrl = (e: ChangeEvent<HTMLInputElement>, set: (s: string) => void) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return toast("Max 5 MB");
    const reader = new FileReader();
    reader.onload = () => set(String(reader.result));
    reader.readAsDataURL(f);
  };

  /* ─── Render helpers / age display ─── */
  const dobDisplay = (forSelf: boolean) => {
    if (!profDob) return "—";
    const d = new Date(profDob);
    const dStr = d.toLocaleDateString("en-US", { month:"long", day:"numeric" });
    if (forSelf || dobYearPublic) return d.toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" });
    return dStr;
  };

  /* ─── HOME ─── */
  const HomeScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 140px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <div style={{ fontSize:12, color:S, fontWeight:500 }}>{greeting}</div>
          <div style={{ fontSize:22, color:W, fontWeight:700, marginTop:2 }}>{profName}</div>
        </div>
        <T onClick={() => { setPhase("chat"); setScreen("profile"); }} aria-label="Profile" style={{
          width:44, height:44, borderRadius:"50%", padding:0, overflow:"hidden",
          background: profPic ? `center/cover url(${profPic})` : "linear-gradient(135deg,#5eead4,#06b6d4)",
          border:"1px solid rgba(255,255,255,0.18)", display:"flex", alignItems:"center", justifyContent:"center",
          color:W, fontSize:14, fontWeight:800,
        }}>{!profPic && profName.split(" ").map(w => w[0]).join("").substring(0,2).toUpperCase()}</T>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <h3 style={{ fontSize:15, color:W, fontWeight:700 }}>My Cards</h3>
          <div style={{ display:"flex", gap:8 }}>
            <T onClick={() => setCardVis(v => !v)} style={{ ...gl("rgba(255,255,255,0.07)", 10, { boxShadow:"none", padding:0 }), display:"flex", alignItems:"center", gap:4, padding:"6px 10px", color:S, fontSize:11, fontWeight:600 }}>
              {cardVis ? <EyeOff size={12}/> : <Eye size={12}/>} {cardVis ? "Hide" : "Show"}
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

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:24 }}>
        {[
          { Icon:Send, label:"Send", clr:AC, bg:"rgba(94,234,212,0.08)", fn: () => { setSendStep(1); setSendRecip(null); setSendMeth(null); openSheet("send"); } },
          { Icon:Download, label:"Receive", clr:GN, bg:"rgba(52,211,153,0.08)", fn: () => openSheet("receive") },
          { Icon:ArrowLeftRight, label:"Swap", clr:BL, bg:"rgba(96,165,250,0.08)", fn: () => openSheet("swap") },
          { Icon:QrCode, label:"Pay", clr:PP, bg:"rgba(192,132,252,0.08)", fn: () => { setQrPayStep("scan"); setQrPayAmt(""); openSheet("qr-pay"); } },
        ].map(a => (
          <T key={a.label} onClick={a.fn} style={{ ...gl(a.bg, 16, { boxShadow:"none", padding:0 }), display:"flex", flexDirection:"column", alignItems:"center", gap:6, padding:"14px 6px", color:a.clr, minHeight:74 }}>
            <a.Icon size={20} />
            <span style={{ fontSize:11, fontWeight:600 }}>{a.label}</span>
          </T>
        ))}
      </div>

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
                {pos ? "+" : ""}{curSym}{Math.abs(t.amt).toFixed(2)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ─── ANALYTICS (Budget) ─── */
  const periodLabel = useMemo(() => {
    const sd = new Date(budgetStart), ed = new Date(budgetEnd);
    const fmt = (d: Date) => d.toLocaleDateString("en-US", { month:"short", day:"numeric" });
    return `${fmt(sd)} – ${fmt(ed)}, ${ed.getFullYear()}`;
  }, [budgetStart, budgetEnd]);

  const AnalyticsScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 140px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Budget</h2>
          <div style={{ fontSize:11, color:S, marginTop:2 }}>{periodLabel}</div>
        </div>
        <T onClick={() => {
          setEditBudgetAmt(String(budgetAmount));
          setEditBudgetStart(budgetStart);
          setEditBudgetEnd(budgetEnd);
          openSheet("budget-edit");
        }} style={{ ...gl("rgba(94,234,212,0.1)", 14, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.25)" }), display:"flex", alignItems:"center", gap:6, padding:"8px 12px", color:AC, fontSize:12, fontWeight:700 }}>
          <Pencil size={12}/> Edit
        </T>
      </div>

      <div style={{ ...gl(), padding:20, marginBottom:18 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
          <div>
            <div style={{ fontSize:12, color:S, fontWeight:500 }}>Spent this period</div>
            <div style={{ fontSize:28, color:W, fontWeight:800, marginTop:4 }}>{curSym}{fmtM(totalSpent)}</div>
            <div style={{ fontSize:11, color:S, marginTop:2 }}>of {curSym}{fmtM(budgetAmount)} budget</div>
          </div>
          <div style={{ position:"relative", width:80, height:80 }}>
            <svg width="80" height="80" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="25" stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
              <circle
                cx="30" cy="30" r="25"
                stroke={spendPct > 90 ? "#f87171" : spendPct > 75 ? "#fbbf24" : "#5eead4"}
                strokeWidth="5" fill="none" strokeLinecap="round"
                strokeDasharray="157"
                strokeDashoffset={157 - (157 * spendPct) / 100}
                transform="rotate(-90 30 30)"
                style={{ transition: "stroke-dashoffset .8s ease" }}
              />
            </svg>
            <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:800, color: spendPct > 90 ? "#f87171" : AC }}>{spendPct}%</div>
          </div>
        </div>
        <div style={{ paddingTop:14, borderTop:"1px solid rgba(255,255,255,0.06)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, color: remaining > 0 ? GN : "#f87171", fontWeight:700 }}>
            {curSym}{fmtM(remaining)} left
          </span>
          <span style={{ fontSize:11, color:S }}>{new Date(budgetEnd).toLocaleDateString("en-US", { month:"short", day:"numeric" })}</span>
        </div>
      </div>

      <div style={{ ...gl(), padding:18, marginBottom:20 }}>
        <h3 style={{ fontSize:14, color:W, fontWeight:700, marginBottom:14 }}>This Week</h3>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", gap:6, height:110 }}>
          {WEEK_DATA.map((d, i) => (
            <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
              <div style={{ fontSize:9, color:d.active ? AC : S2, fontWeight:600 }}>{curSym}{d.a}</div>
              {d.dash
                ? <div style={{ width:"100%", height:d.h, border:"1.5px dashed rgba(255,255,255,0.15)", borderRadius:6 }} />
                : <div className="bar-anim" style={{ width:"100%", height:d.h, background:d.c, borderRadius:6, animationDelay:i*60+"ms" }} />
              }
              <div style={{ fontSize:10, color:d.active ? AC : S, fontWeight:600 }}>{d.d}</div>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ fontSize:15, color:W, fontWeight:700, marginBottom:12 }}>By Category</h3>
      {catTotals.length === 0 ? (
        <div style={{ ...gl(), padding:20, textAlign:"center", color:S, fontSize:13 }}>
          No expenses in this period yet
        </div>
      ) : catTotals.map(c => {
        const meta = getCatMeta(c.name);
        const pct = Math.round((c.amt / maxCatAmt) * 100);
        return (
          <T key={c.name} onClick={() => { setSelectedCat(c.name); setCatRangeMonths(3); openSub("category-detail"); }}
            active="rgba(255,255,255,0.04)"
            style={{ width:"100%", ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10, textAlign:"left" }}>
            <div style={{ width:42, height:42, borderRadius:12, background:meta.ibg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <meta.icon size={18} color={meta.ic}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:13, color:W, fontWeight:600 }}>{c.name}</span>
                <span style={{ fontSize:13, color:W, fontWeight:700 }}>{curSym}{fmtM(c.amt)}</span>
              </div>
              <div style={{ height:5, background:"rgba(255,255,255,0.06)", borderRadius:6, overflow:"hidden" }}>
                <div style={{ height:"100%", width: pct + "%", background:meta.ic, borderRadius:6, transition:"width .8s ease" }} />
              </div>
            </div>
            <ChevronRight size={16} color={S2}/>
          </T>
        );
      })}
    </div>
  );

  /* ─── WALLET (merged) ─── */
  const WalletScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 140px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Assets</h2>
        <T onClick={() => openSheet("add-card")} style={{ ...gl("rgba(94,234,212,0.1)", 14, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.25)" }), display:"flex", alignItems:"center", gap:6, padding:"8px 12px", color:AC, fontSize:12, fontWeight:700 }}>
          <Plus size={14}/> Card
        </T>
      </div>

      <h3 style={{ fontSize:15, color:W, fontWeight:700, marginBottom:12 }}>Cards</h3>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:16, marginBottom:28 }}>
        {cards.map(c => (
          <div key={c.id} style={{ width:"min(360px, 100%)" }}>
            <CardVisual card={c} cardVis={cardVis} />
          </div>
        ))}
        <T onClick={() => openSheet("add-card")} style={{
          width:"min(360px, 100%)", ...gl("rgba(94,234,212,0.08)", 18, { border:"1px solid rgba(94,234,212,0.2)" }),
          padding:"14px", color:AC, fontSize:14, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:8, minHeight:52,
        }}>
          <Plus size={18}/> Add New Card
        </T>
      </div>

      <h3 style={{ fontSize:15, color:W, fontWeight:700, marginBottom:12 }}>Crypto Assets</h3>
      <div style={{ ...gl(), padding:20, marginBottom:18, textAlign:"center" }}>
        <div style={{ fontSize:12, color:S, fontWeight:500 }}>Total Portfolio Value</div>
        <div style={{ fontSize:30, color:W, fontWeight:800, marginTop:6 }}>{curSym}{fmtM(cryptoTotal)}</div>
      </div>
      {CRYPTO.map(c => {
        const val = c.price * c.bal;
        const pos = c.chg >= 0;
        return (
          <div key={c.id} style={{ ...gl(), padding:14, marginBottom:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <div style={{ width:38, height:38, borderRadius:"50%", background:c.clr, display:"flex", alignItems:"center", justifyContent:"center", color:W, fontWeight:800, fontSize:14 }}>{c.sym[0]}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, color:W, fontWeight:700 }}>{c.name}</div>
                <div style={{ fontSize:11, color:S }}>{c.sym}</div>
              </div>
              <div style={{ fontSize:12, color: pos ? GN : "#f87171", fontWeight:700 }}>{pos ? "+" : ""}{c.chg}%</div>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", paddingTop:10, borderTop:"1px solid rgba(255,255,255,0.06)" }}>
              <div>
                <div style={{ fontSize:10, color:S }}>Price</div>
                <div style={{ fontSize:12, color:W, fontWeight:600, marginTop:2 }}>{curSym}{fmtM(c.price)}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:10, color:S }}>Balance</div>
                <div style={{ fontSize:12, color:W, fontWeight:600, marginTop:2 }}>{c.bal.toLocaleString()} {c.sym}</div>
                <div style={{ fontSize:10, color:AC, marginTop:1 }}>≈ {curSym}{fmtM(val)}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  /* ─── CHAT ─── */
  const ChatScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 140px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:W }}>Chat</h2>
        <T onClick={() => openSub("find-people")} style={{ ...gl("rgba(255,255,255,0.07)", 14, { boxShadow:"none", padding:0 }), width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", color:S }}>
          <Plus size={20}/>
        </T>
      </div>
      <div style={{ position:"relative", marginBottom:14 }}>
        <Search size={16} color={S2} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)" }} />
        <input value={chatSearch} onChange={e => setChatSearch(e.target.value)} placeholder="Search chats..." style={{ width:"100%", padding:"12px 16px 12px 40px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:48 }} />
      </div>

      {pendingReqs.length > 0 && (
        <div style={{ marginBottom:14 }}>
          <div style={{ fontSize:12, color:S, fontWeight:600, marginBottom:8 }}>Pending Requests</div>
          {pendingReqs.map(r => (
            <div key={r.id} style={{ ...gl(), padding:10, display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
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
      )}

      {filteredChats.length === 0 ? (
        <div style={{ ...gl(), padding:20, textAlign:"center", color:S, fontSize:13 }}>No chats found</div>
      ) : filteredChats.map((conv) => {
        const ct = contacts.find(x => x.id === conv.cid);
        if (!ct) return null;
        return (
          <T key={conv.cid}
            onClick={() => { setCurChat({ id:ct.id, name:ct.name, ini:ct.ini, g:ct.g, on:ct.on }); setScreen("chat-view"); }}
            active="rgba(255,255,255,0.06)"
            style={{ width:"100%", ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10, textAlign:"left" }}>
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
  );

  /* ─── CHAT VIEW ─── */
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
          <T onClick={() => toast("Video call")} style={{ padding:8, background:"none", border:"none", color:S, borderRadius:12, width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center" }}><MoreVertical size={18}/></T>
          <T onClick={openSendFromChat} style={{
            padding:0, border:"none", borderRadius:"50%", width:40, height:40,
            background: "linear-gradient(135deg,#3b82f6,#1d4ed8)",
            color: W, display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow: "0 4px 16px rgba(37,99,235,0.5)",
          }} title="Send money">
            <DollarSign size={20} strokeWidth={2.5}/>
          </T>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"16px 16px" }}>
          {conv?.msgs.map(m => (
            <div key={m.id} style={{ display:"flex", justifyContent: m.sent ? "flex-end" : "flex-start", marginBottom:10 }}>
              <div style={{ maxWidth:"78%" }}>
                {m.type === "money" ? (
                  <div style={{
                    padding:"12px 16px", borderRadius:18,
                    background:"linear-gradient(135deg,rgba(94,234,212,0.25),rgba(52,211,153,0.18))",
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

  /* ─── PROFILE ─── */
  const initials = profName.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
  const ProfileScreen = (
    <div style={{ flex:1, overflowY:"auto", paddingBottom:140, animation:"afu .3s ease-out" }}>
      {/* Cover */}
      <div className="safe-top" style={{
        position:"relative", height:170,
        background: profCover ? `center/cover url(${profCover})` : "linear-gradient(135deg,#0a3838,#0d4248,#0a2846)",
      }}>
        <div style={{
          position:"absolute", top:14, right:14, display:"flex", gap:8,
        }}>
          <T onClick={() => openSub("settings")} style={{ ...gl("rgba(0,0,0,0.35)", "50%", { boxShadow:"none", padding:0, border:"1px solid rgba(255,255,255,0.18)" }), width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", color:W }}>
            <SettingsIcon size={18}/>
          </T>
        </div>
      </div>

      <div style={{ padding:"0 20px", marginTop:-44, position:"relative" }}>
        <div style={{ display:"flex", alignItems:"flex-end", gap:12 }}>
          <div style={{
            width:88, height:88, borderRadius:"50%",
            background: profPic ? `center/cover url(${profPic})` : "linear-gradient(135deg,#5eead4,#06b6d4)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:30, fontWeight:800, color:W,
            boxShadow:"0 6px 24px rgba(0,0,0,0.4)",
            border: "4px solid #001a40",
            overflow:"hidden",
          }}>{!profPic && initials}</div>
          <div style={{ flex:1, paddingBottom:6 }}>
            <div style={{ fontSize:18, color:W, fontWeight:700 }}>{profName}</div>
            <div style={{ fontSize:12, color:AC, marginTop:2 }}>{profUser}</div>
          </div>
          <T onClick={() => openSub("edit-profile")} style={{ ...gl("rgba(94,234,212,0.1)", 14, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.25)" }), padding:"8px 12px", color:AC, fontSize:12, fontWeight:700, display:"flex", alignItems:"center", gap:6 }}>
            <Pencil size={12}/> Edit
          </T>
        </div>

        <div style={{ marginTop:22, ...gl(), padding:6 }}>
          {[
            { Icon:UserIcon, label:"Email", val:profEmail },
            { Icon:Phone, label:"Phone", val:profPhone },
            { Icon:CalendarCheck, label:"Date of Birth", val: dobDisplay(true) },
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
              {row.fn && <ChevronRight size={16} color={S2}/>}
            </T>
          ))}
        </div>

        <div style={{ marginTop:14, ...gl(), padding:6 }}>
          {[
            { Icon:SettingsIcon, label:"Settings", desc:"Currency, language, backup, categories", clr:AC, bg:"rgba(94,234,212,0.12)", fn: () => openSub("settings") },
            { Icon:Shield, label:"Security", desc:"2FA, biometrics, devices", clr:GN, bg:"rgba(52,211,153,0.12)", fn: () => openSub("security") },
            { Icon:HelpCircle, label:"Help & Support", desc:"FAQ, contact us", clr:PP, bg:"rgba(192,132,252,0.12)", fn: () => openSub("help") },
          ].map((row, i, arr) => (
            <T key={row.label} onClick={row.fn} active="rgba(255,255,255,0.05)" style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"none", border:"none", borderBottom: i < arr.length-1 ? "1px solid rgba(255,255,255,0.05)" : "none", textAlign:"left" }}>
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

        <T onClick={() => toast("Logged out")} style={{ width:"100%", marginTop:14, ...gl("rgba(248,113,113,0.08)", 16, { border:"1px solid rgba(248,113,113,0.2)" }), padding:"14px", color:"#f87171", fontSize:14, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:8, minHeight:52 }}>
          <LogOut size={18}/> Sign Out
        </T>
      </div>
    </div>
  );

  /* ─── Edit Profile ─── */
  const editInitials = editName.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase() || "?";
  const EditProfile = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:15 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Edit Profile</h3>
        <T onClick={saveProfile} style={{ background:AC, color:"#001535", border:"none", padding:"8px 16px", borderRadius:12, fontSize:13, fontWeight:700 }}>Save</T>
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:"0 0 24px" }}>
        {/* Cover with edit */}
        <div style={{
          position:"relative", height:140, marginBottom:50,
          background: editCover ? `center/cover url(${editCover})` : "linear-gradient(135deg,#0a3838,#0d4248,#0a2846)",
        }}>
          <label style={{
            position:"absolute", top:10, right:10, ...gl("rgba(0,0,0,0.45)", 12, { boxShadow:"none", border:"1px solid rgba(255,255,255,0.2)", padding:"6px 10px" }),
            color:W, fontSize:11, fontWeight:600, display:"flex", alignItems:"center", gap:6, cursor:"pointer",
          }}>
            <Camera size={12}/> Cover
            <input type="file" accept="image/*" hidden onChange={e => handleFileToDataUrl(e, setEditCover)}/>
          </label>
          {editCover && (
            <T onClick={() => setEditCover("")} style={{ position:"absolute", top:10, right:96, ...gl("rgba(0,0,0,0.45)", 12, { boxShadow:"none", padding:"6px 8px" }), color:W, border:"none", display:"flex", alignItems:"center" }}>
              <Trash2 size={12}/>
            </T>
          )}
          {/* Avatar */}
          <div style={{ position:"absolute", bottom:-44, left:20 }}>
            <div style={{
              width:96, height:96, borderRadius:"50%",
              background: editPic ? `center/cover url(${editPic})` : "linear-gradient(135deg,#5eead4,#06b6d4)",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, fontWeight:800, color:W,
              border:"4px solid #001a40", overflow:"hidden",
            }}>{!editPic && editInitials}</div>
            <label style={{
              position:"absolute", bottom:0, right:-4, width:30, height:30, borderRadius:"50%",
              background:AC, color:"#001535", display:"flex", alignItems:"center", justifyContent:"center",
              border:"3px solid #001a40", cursor:"pointer",
            }}>
              <Camera size={14} strokeWidth={2.5}/>
              <input type="file" accept="image/*" hidden onChange={e => handleFileToDataUrl(e, setEditPic)}/>
            </label>
          </div>
          {editPic && (
            <T onClick={() => setEditPic("")} style={{ position:"absolute", bottom:-30, left:128, ...gl("rgba(0,0,0,0.45)", 10, { boxShadow:"none", padding:"4px 8px" }), color:"#f87171", border:"none", fontSize:10, fontWeight:600, display:"flex", alignItems:"center", gap:4 }}>
              <Trash2 size={10}/> Remove
            </T>
          )}
        </div>

        <div style={{ padding:"0 20px" }}>
          {[
            { lbl:"Full Name", val:editName, set:setEditName, ph:"Your full name", type:"text" },
            { lbl:"Username", val:editUser, set:setEditUser, ph:"@username", type:"text" },
            { lbl:"Email", val:editEmail, set:setEditEmail, ph:"you@example.com", type:"email" },
            { lbl:"Phone Number", val:editPhone, set:setEditPhone, ph:"+1 555 000 0000", type:"tel" },
            { lbl:"Date of Birth", val:editDob, set:setEditDob, ph:"YYYY-MM-DD", type:"date" },
          ].map(f => (
            <div key={f.lbl} style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>{f.lbl}</label>
              <input type={f.type} value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph} style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50 }}/>
            </div>
          ))}

          <div style={{ ...gl(), padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600 }}>Show year of birth publicly</div>
              <div style={{ fontSize:11, color:S, marginTop:2 }}>Off: only month & day are visible to others</div>
            </div>
            <T onClick={() => setDobYearPublic(v => !v)} style={{
              width:46, height:26, borderRadius:13,
              background: dobYearPublic ? AC : "rgba(255,255,255,0.15)",
              border:"none", position:"relative", padding:0, transition:"background .2s",
            }}>
              <div style={{
                position:"absolute", top:3, left: dobYearPublic ? 23 : 3,
                width:20, height:20, borderRadius:"50%", background:W, transition:"left .2s",
                boxShadow:"0 1px 4px rgba(0,0,0,0.3)",
              }}/>
            </T>
          </div>
        </div>
      </div>
    </div>
  );

  /* ─── Find People ─── */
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
      <div style={{ flex:1, overflowY:"auto", padding:"0 20px 150px" }}>
        {!fpQuery ? (
          <div style={{ textAlign:"center", color:S, fontSize:13, padding:"40px 20px" }}>Start typing to find people on HazelPay</div>
        ) : filteredFP.length === 0 ? (
          <div style={{ textAlign:"center", color:S, fontSize:13, padding:"40px 20px" }}>No people found</div>
        ) : filteredFP.map(u => {
          const isSent = pendingReqs.some(r => r.name === u.name && r.dir === "sent");
          return (
            <div key={u.id} style={{ ...gl(), padding:12, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <Av ini={u.ini} g={u.g} sz={42}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, color:W, fontWeight:600 }}>{u.name}</div>
                <div style={{ fontSize:11, color:S, marginTop:2 }}>{u.uid}</div>
              </div>
              {isSent
                ? <span style={{ fontSize:11, color:S2, padding:"6px 12px" }}>Pending</span>
                : <T onClick={() => sendReq(u.id)} style={{ background:AC, color:"#001535", border:"none", padding:"6px 14px", borderRadius:10, fontSize:11, fontWeight:700 }}>Connect</T>}
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ─── Category Detail ─── */
  const CategoryDetail = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:15 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>{selectedCat}</h3>
      </div>
      <div style={{ padding:"4px 20px 12px", display:"flex", gap:6, flexWrap:"wrap" }}>
        {[1,3,6,12].map(n => (
          <T key={n} onClick={() => setCatRangeMonths(n)} style={{
            padding:"7px 14px", borderRadius:18, fontSize:12, fontWeight:600,
            background: catRangeMonths === n ? "rgba(94,234,212,0.15)" : "rgba(255,255,255,0.05)",
            color: catRangeMonths === n ? AC : S,
            border: catRangeMonths === n ? "1px solid rgba(94,234,212,0.25)" : "1px solid transparent",
          }}>Last {n} {n === 1 ? "month" : "months"}</T>
        ))}
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"0 20px 150px" }}>
        {catDetailGroups.length === 0 ? (
          <div style={{ textAlign:"center", color:S, fontSize:13, padding:"40px 20px" }}>No activities in this range</div>
        ) : catDetailGroups.map(grp => {
          const meta = selectedCat ? getCatMeta(selectedCat) : null;
          return (
            <div key={grp.key} style={{ marginBottom:18 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8, padding:"0 4px" }}>
                <div style={{ fontSize:12, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1 }}>{grp.label}</div>
                <div style={{ fontSize:12, color:W, fontWeight:700 }}>{curSym}{fmtM(grp.total)}</div>
              </div>
              {grp.items.map(a => (
                <div key={a.id} style={{ ...gl(), padding:12, display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
                  {meta && (
                    <div style={{ width:38, height:38, borderRadius:11, background:meta.ibg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <meta.icon size={16} color={meta.ic}/>
                    </div>
                  )}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, color:W, fontWeight:600 }}>{a.name}</div>
                    <div style={{ fontSize:11, color:S, marginTop:2 }}>{new Date(a.date).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" })}</div>
                  </div>
                  <div style={{ fontSize:13, color:W, fontWeight:700 }}>{curSym}{fmtM(a.amt)}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ─── Settings ─── */
  const SettingsScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:15 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Settings</h3>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"0 20px 150px" }}>
        {[
          { Icon:Globe, label:"Preferred Currency", val:`${prefCurrency.code} (${prefCurrency.sym}) — ${prefCurrency.name}`, clr:AC, bg:"rgba(94,234,212,0.12)", fn: () => { setCurrencySearch(""); openSheet("currency-picker"); } },
          { Icon:Languages, label:"Language", val:prefLanguage, clr:BL, bg:"rgba(96,165,250,0.12)", fn: () => openSheet("language-picker") },
          { Icon:Cloud, label:"Backup", val:"Backup & export expenses", clr:PP, bg:"rgba(192,132,252,0.12)", fn: () => openSub("backup") },
          { Icon:Briefcase, label:"Account Settings", val:`${accounts.length} account${accounts.length===1?"":"s"} linked`, clr:GN, bg:"rgba(52,211,153,0.12)", fn: () => openSub("account-settings") },
          { Icon:TrendingUp, label:"Income Categories", val:`${incomeCats.length} categories`, clr:"#fbbf24", bg:"rgba(251,191,36,0.12)", fn: () => openSub("income-cats") },
          { Icon:ShoppingBag, label:"Expense Categories", val:`${expenseCats.length} categories`, clr:"#f87171", bg:"rgba(248,113,113,0.12)", fn: () => openSub("expense-cats") },
          { Icon:Bell, label:"Notifications", val:notif.pushAll ? "Push enabled" : "Push muted", clr:"#fbbf24", bg:"rgba(251,191,36,0.12)", fn: () => openSub("notifications") },
          { Icon:Palette, label:"Appearance", val:`${themeObj.name} · ${themeObj.light ? "Light" : "Dark"}`, clr:PP, bg:"rgba(192,132,252,0.12)", fn: () => openSub("appearance") },
        ].map(row => (
          <T key={row.label} onClick={row.fn} active="rgba(255,255,255,0.04)" style={{
            width:"100%", ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10, textAlign:"left",
          }}>
            <div style={{ width:42, height:42, borderRadius:12, background:row.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <row.Icon size={18} color={row.clr}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600 }}>{row.label}</div>
              <div style={{ fontSize:11, color:S, marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{row.val}</div>
            </div>
            <ChevronRight size={16} color={S2}/>
          </T>
        ))}
      </div>
    </div>
  );

  /* ─── Backup ─── */
  const BackupScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:16 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={() => openSub("settings")} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Backup</h3>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"6px 20px 150px" }}>
        <div style={{ ...gl(), padding:16, marginBottom:14 }}>
          <div style={{ fontSize:13, color:W, fontWeight:700 }}>Cloud Backup</div>
          <div style={{ fontSize:12, color:S, marginTop:4, lineHeight:1.5 }}>Securely store your encrypted data so you can restore it on a different device.</div>
          <div style={{ display:"flex", gap:8, marginTop:14 }}>
            <T onClick={() => toast("Backup complete")} style={{ flex:1, background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", padding:"12px", borderRadius:12, fontSize:13, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
              <Cloud size={14}/> Back up now
            </T>
            <T onClick={() => toast("Restore started")} style={{ flex:1, ...gl("rgba(255,255,255,0.06)", 12, { boxShadow:"none", border:"1px solid rgba(255,255,255,0.1)" }), color:W, padding:"12px", fontSize:13, fontWeight:700 }}>
              Restore
            </T>
          </div>
        </div>

        <div style={{ ...gl(), padding:16 }}>
          <div style={{ fontSize:13, color:W, fontWeight:700 }}>Export Expenses</div>
          <div style={{ fontSize:12, color:S, marginTop:4 }}>Download your full expense history.</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginTop:14 }}>
            <T onClick={exportCSV} style={{ ...gl("rgba(94,234,212,0.08)", 12, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.2)" }), color:AC, padding:"14px 6px", display:"flex", flexDirection:"column", alignItems:"center", gap:6, fontSize:12, fontWeight:700 }}>
              <FileText size={20}/> CSV
            </T>
            <T onClick={() => toast("XLSX export coming soon")} style={{ ...gl("rgba(52,211,153,0.08)", 12, { boxShadow:"none", border:"1px solid rgba(52,211,153,0.2)" }), color:GN, padding:"14px 6px", display:"flex", flexDirection:"column", alignItems:"center", gap:6, fontSize:12, fontWeight:700 }}>
              <FileSpreadsheet size={20}/> XLSX
            </T>
            <T onClick={() => toast("PDF export coming soon")} style={{ ...gl("rgba(248,113,113,0.08)", 12, { boxShadow:"none", border:"1px solid rgba(248,113,113,0.2)" }), color:"#f87171", padding:"14px 6px", display:"flex", flexDirection:"column", alignItems:"center", gap:6, fontSize:12, fontWeight:700 }}>
              <FileType size={20}/> PDF
            </T>
          </div>
        </div>
      </div>
    </div>
  );

  /* ─── Account Settings ─── */
  const AccountSettingsScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:16 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={() => openSub("settings")} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Account Settings</h3>
        <T onClick={() => { setNewAccountBank(""); setNewAccountMask(""); setNewAccountType("Checking"); openSheet("add-account"); }} style={{ ...gl("rgba(94,234,212,0.1)", 12, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.25)" }), color:AC, padding:"7px 12px", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", gap:4 }}>
          <Plus size={12}/> Add
        </T>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"6px 20px 150px" }}>
        {accounts.length === 0 ? (
          <div style={{ ...gl(), padding:20, textAlign:"center", color:S, fontSize:13 }}>No accounts linked</div>
        ) : accounts.map(acc => (
          <div key={acc.id} style={{ ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
            <div style={{ width:42, height:42, borderRadius:12, background:"rgba(96,165,250,0.12)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Building size={18} color={BL}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, color:W, fontWeight:700 }}>{acc.bank}</div>
              <div style={{ fontSize:11, color:S, marginTop:2 }}>{acc.type} · {acc.mask}</div>
            </div>
            <T onClick={() => { setAccounts(p => p.filter(x => x.id !== acc.id)); toast("Account removed"); }} style={{ width:36, height:36, background:"none", border:"none", color:"#f87171", display:"flex", alignItems:"center", justifyContent:"center", borderRadius:10 }}>
              <Trash2 size={16}/>
            </T>
          </div>
        ))}
      </div>
    </div>
  );

  /* ─── Category editors ─── */
  const renderCatEditor = (
    title: string,
    list: string[],
    setList: (l: string[]) => void,
    newVal: string,
    setNewVal: (s: string) => void,
    zIdx: number,
  ) => (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:"linear-gradient(160deg,#001535 0%,#002860 50%,#0a3838 100%)", animation:"afi .25s ease-out", zIndex:zIdx }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={() => openSub("settings")} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>{title}</h3>
      </div>
      <div style={{ padding:"6px 20px 12px", display:"flex", gap:8 }}>
        <input value={newVal} onChange={e => setNewVal(e.target.value)} placeholder="New category name" style={{ flex:1, padding:"12px 14px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:46 }}/>
        <T onClick={() => {
          const v = newVal.trim();
          if (!v) return toast("Enter a name");
          if (list.includes(v)) return toast("Already exists");
          setList([...list, v]); setNewVal("");
        }} style={{ background:AC, color:"#001535", border:"none", padding:"0 16px", borderRadius:12, fontSize:13, fontWeight:700, minHeight:46 }}>Add</T>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"0 20px 150px" }}>
        {list.map(c => (
          <div key={c} style={{ ...gl(), padding:12, display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
            <div style={{ fontSize:13, color:W, fontWeight:600, flex:1 }}>{c}</div>
            <T onClick={() => { setList(list.filter(x => x !== c)); toast("Removed"); }} style={{ width:36, height:36, background:"none", border:"none", color:"#f87171", display:"flex", alignItems:"center", justifyContent:"center", borderRadius:10 }}>
              <Trash2 size={16}/>
            </T>
          </div>
        ))}
      </div>
    </div>
  );

  /* ─── Sheets ─── */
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
              {PAY_METHODS.map(m => (
                <T key={m.id} onClick={() => { setSendMeth(m); setSendStep(3); }} active="rgba(255,255,255,0.06)" style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:12, ...gl(), border:"1px solid rgba(255,255,255,0.06)", textAlign:"left", marginBottom:8 }}>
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
                {(sendMeth.id === "stellar" || sendMeth.id === "xrp" || sendMeth.id === "xlm" || sendMeth.id === "usdt") ? "Wallet address" : "Note / Reference"}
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
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}><X size={20}/></T>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"0 16px 24px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
            <T onClick={() => setPickYear(y => y-1)} style={{ width:40, height:40, borderRadius:12, ...gl("rgba(255,255,255,0.07)", 12, { boxShadow:"none" }), color:W, display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}><ChevronLeft size={18}/></T>
            <div style={{ fontSize:22, color:W, fontWeight:800 }}>{pickYear}</div>
            <T onClick={() => setPickYear(y => y+1)} style={{ width:40, height:40, borderRadius:12, ...gl("rgba(255,255,255,0.07)", 12, { boxShadow:"none" }), color:W, display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}><ChevronRight size={18}/></T>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
            {MS.map((m, i) => (
              <T key={i} onClick={() => {
                setPickMonth(i);
                const start = new Date(pickYear, i, 1).toISOString().slice(0,10);
                const end = new Date(pickYear, i+1, 0).toISOString().slice(0,10);
                setBudgetStart(start); setBudgetEnd(end);
                closeSheet(); toast(`Showing ${MONTHS[i]} ${pickYear}`);
              }} style={{
                padding:"14px 8px", borderRadius:14, fontSize:13, fontWeight:700,
                background: pickMonth === i ? "rgba(94,234,212,0.18)" : "rgba(255,255,255,0.05)",
                color: pickMonth === i ? AC : W,
                border: pickMonth === i ? "1px solid rgba(94,234,212,0.3)" : "1px solid rgba(255,255,255,0.06)",
              }}>{m}</T>
            ))}
          </div>
        </div>
      </SheetWrap>
    </>
  );

  const BudgetEditSheet = sheet === "budget-edit" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 14px" }}>
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Edit Budget</h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}><X size={20}/></T>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"0 16px 24px" }}>
          <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>BUDGET AMOUNT ({prefCurrency.code})</label>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
            <span style={{ fontSize:22, color:S, fontWeight:700 }}>{curSym}</span>
            <input type="number" value={editBudgetAmt} onChange={e => setEditBudgetAmt(e.target.value)} placeholder="0.00" style={{ flex:1, padding:"14px 16px", ...gl(), color:W, fontSize:18, fontWeight:700, outline:"none", minHeight:54 }}/>
          </div>

          <div style={{ fontSize:11, color:S, fontWeight:600, marginBottom:8 }}>QUICK PRESETS</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:18 }}>
            {[
              { lbl:"This Month", fn: () => { setEditBudgetStart(firstOfMonthISO()); setEditBudgetEnd(lastOfMonthISO()); } },
              { lbl:"Next 30 Days", fn: () => { const t = new Date(); setEditBudgetStart(todayISO()); const e = new Date(t); e.setDate(e.getDate()+30); setEditBudgetEnd(e.toISOString().slice(0,10)); } },
              { lbl:"This Quarter", fn: () => { const t = new Date(); const qs = new Date(t.getFullYear(), Math.floor(t.getMonth()/3)*3, 1); const qe = new Date(qs.getFullYear(), qs.getMonth()+3, 0); setEditBudgetStart(qs.toISOString().slice(0,10)); setEditBudgetEnd(qe.toISOString().slice(0,10)); } },
            ].map(p => (
              <T key={p.lbl} onClick={p.fn} style={{ ...gl("rgba(94,234,212,0.08)", 12, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.2)" }), color:AC, padding:"10px 6px", fontSize:11, fontWeight:700 }}>{p.lbl}</T>
            ))}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:18 }}>
            <div>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>START DATE</label>
              <input type="date" value={editBudgetStart} onChange={e => setEditBudgetStart(e.target.value)} style={{ width:"100%", padding:"12px 14px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:46 }}/>
            </div>
            <div>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>END DATE</label>
              <input type="date" value={editBudgetEnd} onChange={e => setEditBudgetEnd(e.target.value)} style={{ width:"100%", padding:"12px 14px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:46 }}/>
            </div>
          </div>

          <T onClick={applyBudget} style={{ width:"100%", padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54 }}>
            Save Budget
          </T>
        </div>
      </SheetWrap>
    </>
  );

  const filteredCurrencies = useMemo(() => {
    const q = currencySearch.toLowerCase();
    if (!q) return CURRENCIES;
    return CURRENCIES.filter(c => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
  }, [currencySearch]);

  const CurrencyPickerSheet = sheet === "currency-picker" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap height="78%">
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 10px" }}>
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Preferred Currency</h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}><X size={20}/></T>
        </div>
        <div style={{ padding:"0 16px 8px" }}>
          <div style={{ position:"relative" }}>
            <Search size={16} color={S2} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)" }}/>
            <input autoFocus value={currencySearch} onChange={e => setCurrencySearch(e.target.value)} placeholder="Search currency..." style={{ width:"100%", padding:"12px 16px 12px 40px", ...gl(), color:W, fontSize:13, outline:"none", minHeight:46 }}/>
          </div>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"4px 12px 24px" }}>
          {filteredCurrencies.map(c => {
            const on = c.code === prefCurrency.code;
            return (
              <T key={c.code} onClick={() => { setPrefCurrency(c); closeSheet(); toast(`Currency set to ${c.code}`); }} style={{
                width:"100%", display:"flex", alignItems:"center", gap:12, padding:"12px 14px",
                background: on ? "rgba(94,234,212,0.1)" : "none",
                border:"none", borderRadius:12, textAlign:"left",
              }}>
                <div style={{ width:42, height:42, borderRadius:11, background:"rgba(255,255,255,0.05)", display:"flex", alignItems:"center", justifyContent:"center", color:on?AC:W, fontWeight:700, fontSize:14, flexShrink:0 }}>{c.sym}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, color:W, fontWeight:600 }}>{c.code} <span style={{ color:S, fontWeight:500 }}>· {c.name}</span></div>
                </div>
                {on && <Check size={18} color={AC}/>}
              </T>
            );
          })}
        </div>
      </SheetWrap>
    </>
  );

  const LanguagePickerSheet = sheet === "language-picker" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap height="78%">
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 14px" }}>
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Language</h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}><X size={20}/></T>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"0 12px 24px" }}>
          {LANGUAGES.map(l => {
            const on = l === prefLanguage;
            return (
              <T key={l} onClick={() => { setPrefLanguage(l); closeSheet(); toast(`Language set to ${l}`); }} style={{
                width:"100%", display:"flex", alignItems:"center", gap:12, padding:"14px 14px",
                background: on ? "rgba(94,234,212,0.1)" : "none",
                border:"none", borderRadius:12, textAlign:"left",
              }}>
                <div style={{ fontSize:13, color:W, fontWeight:600, flex:1 }}>{l}</div>
                {on && <Check size={18} color={AC}/>}
              </T>
            );
          })}
        </div>
      </SheetWrap>
    </>
  );

  const AddAccountSheet = sheet === "add-account" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 16px 14px" }}>
          <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Add Account</h3>
          <T onClick={closeSheet} style={{ width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:S, borderRadius:12, padding:0 }}><X size={20}/></T>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"0 16px 24px" }}>
          {[
            { lbl:"BANK NAME", val:newAccountBank, set:setNewAccountBank, ph:"e.g. FNB, Capitec" },
            { lbl:"ACCOUNT NUMBER (LAST 4)", val:newAccountMask, set:(s:string) => setNewAccountMask(s.replace(/\D/g,"").slice(0,4)), ph:"1234" },
          ].map(f => (
            <div key={f.lbl} style={{ marginBottom:12 }}>
              <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>{f.lbl}</label>
              <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph} style={{ width:"100%", padding:"14px 16px", ...gl(), color:W, fontSize:14, outline:"none", minHeight:50 }}/>
            </div>
          ))}
          <div style={{ marginBottom:18 }}>
            <label style={{ fontSize:11, color:S, fontWeight:600, marginBottom:6, display:"block" }}>TYPE</label>
            <div style={{ display:"flex", gap:8 }}>
              {["Checking","Savings","Business"].map(t => (
                <T key={t} onClick={() => setNewAccountType(t)} style={{
                  flex:1, padding:"12px", borderRadius:12, fontSize:12, fontWeight:700,
                  background: newAccountType === t ? "rgba(94,234,212,0.15)" : "rgba(255,255,255,0.05)",
                  color: newAccountType === t ? AC : W,
                  border: newAccountType === t ? "1px solid rgba(94,234,212,0.3)" : "1px solid rgba(255,255,255,0.06)",
                }}>{t}</T>
              ))}
            </div>
          </div>
          <T onClick={() => {
            if (!newAccountBank.trim()) return toast("Enter bank name");
            if (newAccountMask.length !== 4) return toast("Enter last 4 digits");
            setAccounts(p => [...p, { id: Date.now(), bank: newAccountBank.trim(), mask: "•••• " + newAccountMask, type: newAccountType }]);
            closeSheet(); toast("Account added");
          }} style={{ width:"100%", padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54 }}>
            Add Account
          </T>
        </div>
      </SheetWrap>
    </>
  );

  /* ─── EXPENSES ─── */
  const expenseList = useMemo(
    () => [...activities].sort((a, b) => b.date.localeCompare(a.date)),
    [activities]
  );

  const resetExpenseForm = () => {
    setExpCat(expenseCats[0] || "Other");
    setExpName(""); setExpAmt(""); setExpDate(todayISO());
    setExpNote(""); setExpReceipt("");
  };

  const onReceiptFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => setExpReceipt(typeof r.result === "string" ? r.result : "");
    r.readAsDataURL(f);
  };
  const scanReceipt = () => {
    // Mock OCR: populate sample data
    const samples = [
      { name:"Pick n Pay", amt:"245.50", cat:"Groceries" },
      { name:"Woolworths", amt:"412.80", cat:"Groceries" },
      { name:"Nando's", amt:"178.00", cat:"Food & Drink" },
      { name:"Uber", amt:"68.40", cat:"Transport" },
    ];
    const s = samples[Math.floor(Math.random() * samples.length)];
    setExpName(s.name); setExpAmt(s.amt);
    if (expenseCats.includes(s.cat)) setExpCat(s.cat);
    setExpDate(todayISO());
    toast("Receipt scanned");
  };

  const ExpensesScreen = (
    <div style={{ flex:1, overflowY:"auto", padding:"20px 20px 150px", animation:"afu .3s ease-out" }}>
      <div className="safe-top" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:700, color:W, margin:0 }}>Expenses</h2>
          <div style={{ fontSize:12, color:S, marginTop:2 }}>{expenseList.length} entries logged</div>
        </div>
        <T onClick={() => { resetExpenseForm(); openSheet("add-expense"); }} style={{
          ...gl("rgba(94,234,212,0.12)", 14, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.3)" }),
          display:"flex", alignItems:"center", gap:6, padding:"10px 14px", color:AC, fontSize:13, fontWeight:700,
        }}>
          <Plus size={16}/> New
        </T>
      </div>

      <div style={{ display:"flex", gap:10, marginBottom:18 }}>
        <T onClick={() => { resetExpenseForm(); openSheet("add-expense"); setTimeout(scanReceipt, 50); }} style={{
          flex:1, ...gl("rgba(96,165,250,0.1)", 16, { border:"1px solid rgba(96,165,250,0.25)" }),
          padding:"14px", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
          color:BL, fontSize:13, fontWeight:700, minHeight:52,
        }}>
          <Camera size={18}/> Scan Receipt
        </T>
        <T onClick={() => { resetExpenseForm(); openSheet("add-expense"); }} style={{
          flex:1, ...gl("rgba(255,255,255,0.06)", 16),
          padding:"14px", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
          color:W, fontSize:13, fontWeight:700, minHeight:52,
        }}>
          <Pencil size={18}/> Manual Entry
        </T>
      </div>

      <h3 style={{ fontSize:14, color:W, fontWeight:700, margin:"4px 0 12px" }}>Recent Activities</h3>

      {expenseList.length === 0 ? (
        <div style={{ ...gl(), padding:30, textAlign:"center", color:S, fontSize:13 }}>
          No expenses yet. Tap “New” to add your first.
        </div>
      ) : (
        expenseList.map(a => {
          const meta = getCatMeta(a.cat);
          const Icon = meta.icon;
          return (
            <div key={a.id} style={{ ...gl(), padding:12, display:"flex", alignItems:"center", gap:11, marginBottom:9 }}>
              <div style={{ width:38, height:38, borderRadius:11, background:meta.ibg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <Icon size={18} color={meta.ic}/>
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:W, fontSize:13, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{a.name}</div>
                <div style={{ color:S, fontSize:10.5, marginTop:1 }}>{a.cat} · {a.date}</div>
                {a.note && <div style={{ color:S2, fontSize:10, marginTop:2, fontStyle:"italic", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>“{a.note}”</div>}
              </div>
              {a.receipt && (
                <T onClick={() => setViewReceipt(a.receipt!)} style={{
                  ...gl("rgba(96,165,250,0.1)", 10, { boxShadow:"none", border:"1px solid rgba(96,165,250,0.25)", padding:0 }),
                  width:30, height:30, display:"flex", alignItems:"center", justifyContent:"center", color:BL,
                }}>
                  <FileText size={13}/>
                </T>
              )}
              <div style={{ color:"#f87171", fontSize:13, fontWeight:700, whiteSpace:"nowrap" }}>
                -{curSym}{a.amt.toFixed(2)}
              </div>
            </div>
          );
        })
      )}
    </div>
  );


  /* ─── ADD EXPENSE SHEET ─── */
  const AddExpenseSheet = sheet === "add-expense" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ padding:"6px 20px 150px", overflowY:"auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <h3 style={{ color:W, fontSize:18, fontWeight:700, margin:0 }}>New Expense</h3>
            <T onClick={closeSheet} style={{ ...gl("rgba(255,255,255,0.07)","50%",{boxShadow:"none",padding:0}), width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", color:S }}>
              <X size={16}/>
            </T>
          </div>

          <div style={{ display:"flex", gap:10, marginBottom:16 }}>
            <T onClick={scanReceipt} style={{
              flex:1, ...gl("rgba(96,165,250,0.12)", 14, { border:"1px solid rgba(96,165,250,0.3)" }),
              padding:"12px", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
              color:BL, fontSize:13, fontWeight:700,
            }}>
              <Camera size={16}/> Scan to Auto-fill
            </T>
            <label style={{
              flex:1, ...gl("rgba(255,255,255,0.06)", 14),
              padding:"12px", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
              color:W, fontSize:13, fontWeight:700, cursor:"pointer",
            }}>
              <FileText size={16}/> Attach Photo
              <input type="file" accept="image/*" capture="environment" onChange={onReceiptFile} style={{ display:"none" }}/>
            </label>
          </div>

          {expReceipt && (
            <div style={{ marginBottom:14, position:"relative", borderRadius:14, overflow:"hidden", border:"1px solid rgba(255,255,255,0.1)" }}>
              <img src={expReceipt} alt="receipt" style={{ width:"100%", maxHeight:180, objectFit:"cover", display:"block" }}/>
              <T onClick={() => setExpReceipt("")} style={{
                position:"absolute", top:8, right:8, ...gl("rgba(0,0,0,0.55)", 10, { boxShadow:"none", padding:0 }),
                width:30, height:30, display:"flex", alignItems:"center", justifyContent:"center", color:W,
              }}>
                <Trash2 size={14}/>
              </T>
            </div>
          )}

          <label style={{ display:"block", fontSize:11, color:S, fontWeight:600, marginBottom:6 }}>MERCHANT</label>
          <input value={expName} onChange={e => setExpName(e.target.value)} placeholder="e.g. Pick n Pay" style={{ width:"100%", boxSizing:"border-box", padding:"12px 14px", ...gl(), color:W, fontSize:14, outline:"none", marginBottom:12 }}/>

          <div style={{ display:"flex", gap:10, marginBottom:12 }}>
            <div style={{ flex:1 }}>
              <label style={{ display:"block", fontSize:11, color:S, fontWeight:600, marginBottom:6 }}>AMOUNT</label>
              <input value={expAmt} onChange={e => setExpAmt(e.target.value)} placeholder="0.00" inputMode="decimal" style={{ width:"100%", boxSizing:"border-box", padding:"12px 14px", ...gl(), color:W, fontSize:14, outline:"none" }}/>
            </div>
            <div style={{ flex:1 }}>
              <label style={{ display:"block", fontSize:11, color:S, fontWeight:600, marginBottom:6 }}>DATE</label>
              <input type="date" value={expDate} onChange={e => setExpDate(e.target.value)} style={{ width:"100%", boxSizing:"border-box", padding:"12px 14px", ...gl(), color:W, fontSize:14, outline:"none" }}/>
            </div>
          </div>

          <label style={{ display:"block", fontSize:11, color:S, fontWeight:600, marginBottom:6 }}>CATEGORY</label>
          <select value={expCat} onChange={e => setExpCat(e.target.value)} style={{ width:"100%", boxSizing:"border-box", padding:"12px 14px", ...gl(), color:W, fontSize:14, outline:"none", marginBottom:12, appearance:"none" }}>
            {expenseCats.map(c => <option key={c} value={c} style={{ background:"#001535" }}>{c}</option>)}
          </select>

          <label style={{ display:"block", fontSize:11, color:S, fontWeight:600, marginBottom:6 }}>NOTE (optional)</label>
          <textarea value={expNote} onChange={e => setExpNote(e.target.value)} placeholder="Add a note…" rows={2} style={{ width:"100%", boxSizing:"border-box", padding:"12px 14px", ...gl(), color:W, fontSize:14, outline:"none", marginBottom:18, resize:"none", fontFamily:"inherit" }}/>

          <T onClick={() => {
            const amt = parseFloat(expAmt);
            if (!expName.trim()) return toast("Add a merchant name");
            if (!amt || amt <= 0) return toast("Enter a valid amount");
            const entry: Activity = {
              id: "u-" + Date.now(),
              cat: expCat, name: expName.trim(), amt: Math.round(amt * 100) / 100,
              date: expDate, note: expNote.trim() || undefined,
              receipt: expReceipt || undefined,
            };
            setActivities(p => [entry, ...p]);
            closeSheet(); resetExpenseForm(); toast("Expense saved");
          }} style={{ width:"100%", padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54 }}>
            Save Expense
          </T>
        </div>
      </SheetWrap>
    </>
  );

  /* ─── Swap Sheet ─── */
  const FIAT_RECV = [
    { id:"zar", sym:"R", name:"South African Rand", code:"ZAR", clr:"#34d399", addr:"PayShap: 067 555 0199" },
    { id:"usd", sym:"$", name:"US Dollar", code:"USD", clr:"#60a5fa", addr:"ACH 4583 9921 0042 · Routing 121000358" },
    { id:"eur", sym:"€", name:"Euro", code:"EUR", clr:"#fbbf24", addr:"IBAN DE89 3704 0044 0532 0130 00" },
  ];
  const RECV_ASSETS: { id:string; name:string; sym:string; clr:string; addr:string; kind:"crypto"|"fiat" }[] = [
    ...CRYPTO.map(c => ({ id:c.id, name:c.name, sym:c.sym, clr:c.clr, kind:"crypto" as const,
      addr:
        c.id==="btc" ? "bc1qhz2k4r9pq7l5fgxz8u3y0n4m2vd6w8t9c3xfah" :
        c.id==="eth" ? "0x9aF3c52E1bD7c0e8b4F2A1d3E6c5B9f0a2D4c8E1" :
        c.id==="xlm" ? "GA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJUWDA" :
        c.id==="xrp" ? "rN7n7otQDd6FczFgLdSqtcsAUxDkw6fzRH" :
        c.id==="usdc" ? "0x4F2B8c9D1E3a5F7B6c8D9e0a1B2c3D4e5F6a7B8c (ERC-20)" :
        c.id==="usdt" ? "TJYeasTPa6gpEEfYYZh4otVwzM1HnL7K4u (TRC-20)" :
        c.id==="ada" ? "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp" :
        "0.0.4382991"
    })),
    ...FIAT_RECV.map(f => ({ id:f.id, name:f.name, sym:f.sym, clr:f.clr, kind:"fiat" as const, addr:f.addr })),
  ];
  const swapFromAsset = CRYPTO.find(c => c.id === swapFrom) || CRYPTO[0];
  const swapToAsset = CRYPTO.find(c => c.id === swapTo) || CRYPTO[1];
  const swapAmtNum = parseFloat(swapAmt) || 0;
  const swapRate = swapFromAsset.price / swapToAsset.price;
  const swapReceive = swapAmtNum * swapRate;
  const swapFee = swapAmtNum * 0.003;

  const SwapSheet = sheet === "swap" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap height="auto">
        <div style={{ padding:"4px 4px 8px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
            <h3 style={{ fontSize:18, color:W, fontWeight:700 }}>Swap</h3>
            <T onClick={closeSheet} style={{ width:36, height:36, ...gl("rgba(255,255,255,0.06)","50%",{boxShadow:"none",padding:0}), display:"flex", alignItems:"center", justifyContent:"center", color:S }}><X size={16}/></T>
          </div>

          {/* From */}
          <div style={{ ...gl(), padding:14, marginBottom:8 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:11, color:S, fontWeight:600 }}>You pay</span>
              <span style={{ fontSize:11, color:S }}>Bal: {swapFromAsset.bal} {swapFromAsset.sym}</span>
            </div>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <select value={swapFrom} onChange={e => setSwapFrom(e.target.value)} style={{ background:"rgba(255,255,255,0.06)", color:W, border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"10px 12px", fontSize:13, fontWeight:700, outline:"none", minWidth:110 }}>
                {CRYPTO.map(c => <option key={c.id} value={c.id} style={{background:"#001535"}}>{c.sym}</option>)}
              </select>
              <input type="number" inputMode="decimal" value={swapAmt} onChange={e => setSwapAmt(e.target.value)} placeholder="0.00" style={{ flex:1, background:"transparent", border:"none", color:W, fontSize:22, fontWeight:700, outline:"none", textAlign:"right", minWidth:0 }}/>
            </div>
            <div style={{ display:"flex", gap:6, marginTop:10 }}>
              {[25,50,75,100].map(pct => (
                <T key={pct} onClick={() => setSwapAmt(String(+(swapFromAsset.bal * pct/100).toFixed(6)))} style={{ flex:1, padding:"6px 0", borderRadius:8, background:"rgba(94,234,212,0.08)", border:"1px solid rgba(94,234,212,0.2)", color:AC, fontSize:11, fontWeight:700 }}>{pct === 100 ? "MAX" : pct + "%"}</T>
              ))}
            </div>
          </div>

          {/* Swap arrow */}
          <div style={{ display:"flex", justifyContent:"center", margin:"-2px 0" }}>
            <T onClick={() => { const a = swapFrom; setSwapFrom(swapTo); setSwapTo(a); }} style={{ width:38, height:38, borderRadius:"50%", background:"linear-gradient(135deg,#5eead4,#06b6d4)", border:"3px solid #001a3d", color:"#001535", display:"flex", alignItems:"center", justifyContent:"center", padding:0, zIndex:2 }}>
              <ArrowLeftRight size={16} style={{transform:"rotate(90deg)"}}/>
            </T>
          </div>

          {/* To */}
          <div style={{ ...gl(), padding:14, marginBottom:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:11, color:S, fontWeight:600 }}>You receive</span>
              <span style={{ fontSize:11, color:S }}>Bal: {swapToAsset.bal} {swapToAsset.sym}</span>
            </div>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <select value={swapTo} onChange={e => setSwapTo(e.target.value)} style={{ background:"rgba(255,255,255,0.06)", color:W, border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"10px 12px", fontSize:13, fontWeight:700, outline:"none", minWidth:110 }}>
                {CRYPTO.map(c => <option key={c.id} value={c.id} style={{background:"#001535"}}>{c.sym}</option>)}
              </select>
              <div style={{ flex:1, fontSize:22, fontWeight:700, color:W, textAlign:"right", minWidth:0, overflow:"hidden", textOverflow:"ellipsis" }}>
                {swapReceive ? swapReceive.toFixed(6) : "0.00"}
              </div>
            </div>
          </div>

          {/* Rate info */}
          <div style={{ ...gl("rgba(94,234,212,0.05)", 14, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.15)" }), padding:12, marginBottom:14, fontSize:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, color:S }}>
              <span>Rate</span><span style={{color:W, fontWeight:600}}>1 {swapFromAsset.sym} ≈ {swapRate.toFixed(6)} {swapToAsset.sym}</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, color:S }}>
              <span>Network fee</span><span style={{color:W, fontWeight:600}}>{swapFee.toFixed(6)} {swapFromAsset.sym}</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", color:S }}>
              <span>Estimated time</span><span style={{color:GN, fontWeight:600}}>~30 sec</span>
            </div>
          </div>

          <T onClick={() => {
            if (!swapAmtNum) return toast("Enter an amount");
            if (swapAmtNum > swapFromAsset.bal) return toast("Insufficient balance");
            if (swapFrom === swapTo) return toast("Choose a different asset");
            toast(`Swapped ${swapAmtNum} ${swapFromAsset.sym} → ${swapReceive.toFixed(6)} ${swapToAsset.sym}`);
            setSwapAmt(""); closeSheet();
          }} style={{ width:"100%", padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54 }}>
            Review Swap
          </T>
        </div>
      </SheetWrap>
    </>
  );

  /* ─── Receive Sheet ─── */
  const recvAssetObj = RECV_ASSETS.find(a => a.id === recvAsset) || RECV_ASSETS[0];
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&bgcolor=ffffff&color=001535&margin=8&data=${encodeURIComponent(recvAssetObj.addr)}`;

  const ReceiveSheet = sheet === "receive" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap height="auto">
        <div style={{ padding:"4px 4px 8px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <h3 style={{ fontSize:18, color:W, fontWeight:700 }}>Receive</h3>
            <T onClick={closeSheet} style={{ width:36, height:36, ...gl("rgba(255,255,255,0.06)","50%",{boxShadow:"none",padding:0}), display:"flex", alignItems:"center", justifyContent:"center", color:S }}><X size={16}/></T>
          </div>

          <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:8, marginBottom:14 }}>
            {RECV_ASSETS.map(a => {
              const on = a.id === recvAsset;
              return (
                <T key={a.id} onClick={() => setRecvAsset(a.id)} style={{
                  padding:"7px 12px", borderRadius:999, fontSize:12, fontWeight:700, whiteSpace:"nowrap",
                  background: on ? "rgba(94,234,212,0.18)" : "rgba(255,255,255,0.05)",
                  color: on ? AC : S, border: on ? "1px solid rgba(94,234,212,0.35)" : "1px solid transparent",
                }}>{a.sym} <span style={{ opacity:0.6, fontWeight:500 }}>{a.kind === "fiat" ? "· fiat" : ""}</span></T>
              );
            })}
          </div>

          <div style={{ ...gl(), padding:18, display:"flex", flexDirection:"column", alignItems:"center", marginBottom:14 }}>
            <div style={{ width:220, height:220, background:"#fff", borderRadius:18, padding:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <img src={qrUrl} alt={`${recvAssetObj.name} address QR`} width={200} height={200} style={{ display:"block" }}/>
            </div>
            <div style={{ marginTop:14, display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:30, height:30, borderRadius:"50%", background:recvAssetObj.clr, display:"flex", alignItems:"center", justifyContent:"center", color:"#001535", fontSize:11, fontWeight:800 }}>{recvAssetObj.sym.slice(0,2)}</div>
              <div>
                <div style={{ fontSize:13, color:W, fontWeight:700 }}>{recvAssetObj.name}</div>
                <div style={{ fontSize:10, color:S }}>{recvAssetObj.kind === "crypto" ? "Send only " + recvAssetObj.sym + " to this address" : "Send via your bank or instant payment"}</div>
              </div>
            </div>
          </div>

          <div style={{ ...gl("rgba(94,234,212,0.05)", 14, { boxShadow:"none", border:"1px solid rgba(94,234,212,0.18)" }), padding:12, marginBottom:14 }}>
            <div style={{ fontSize:10, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>{recvAssetObj.kind === "crypto" ? "Wallet address" : "Account details"}</div>
            <div style={{ fontSize:12, color:W, fontWeight:600, wordBreak:"break-all", lineHeight:1.5 }}>{recvAssetObj.addr}</div>
          </div>

          <div style={{ display:"flex", gap:8 }}>
            <T onClick={() => {
              if (navigator.clipboard) navigator.clipboard.writeText(recvAssetObj.addr);
              toast("Address copied");
            }} style={{ flex:1, background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", padding:"14px", borderRadius:14, fontSize:13, fontWeight:800, minHeight:50 }}>
              Copy Address
            </T>
            <T onClick={() => {
              if ((navigator as Navigator & { share?: (d: ShareData) => Promise<void> }).share) {
                (navigator as Navigator & { share: (d: ShareData) => Promise<void> }).share({ title:`My ${recvAssetObj.name} address`, text:recvAssetObj.addr }).catch(() => {});
              } else { toast("Sharing not supported"); }
            }} style={{ flex:1, ...gl("rgba(255,255,255,0.06)", 14, { boxShadow:"none", border:"1px solid rgba(255,255,255,0.1)" }), color:W, padding:"14px", fontSize:13, fontWeight:800, minHeight:50 }}>
              Share
            </T>
          </div>
        </div>
      </SheetWrap>
    </>
  );

  /* ─── Notifications ─── */
  const NotificationsScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:themeObj.bg, animation:"afi .25s ease-out", zIndex:16 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={() => openSub("settings")} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Notifications</h3>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"6px 20px 150px" }}>
        {([
          { k:"pushAll", lbl:"Push notifications", desc:"Master toggle for all alerts" },
          { k:"payments", lbl:"Payments & transfers", desc:"Money sent, received, declined" },
          { k:"requests", lbl:"Payment requests", desc:"Incoming requests from contacts" },
          { k:"chat", lbl:"Chat messages", desc:"Direct messages and reactions" },
          { k:"budget", lbl:"Budget alerts", desc:"When you approach or exceed a budget" },
          { k:"security", lbl:"Security alerts", desc:"Sign-ins, device changes, 2FA" },
          { k:"marketing", lbl:"News & offers", desc:"Product updates and promotions" },
          { k:"sound", lbl:"Sound", desc:"Play a tone for notifications" },
          { k:"vibrate", lbl:"Vibration", desc:"Vibrate for notifications" },
        ] as const).map(row => (
          <div key={row.k} style={{ ...gl(), padding:"14px 16px", display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600 }}>{row.lbl}</div>
              <div style={{ fontSize:11, color:S, marginTop:2 }}>{row.desc}</div>
            </div>
            <T onClick={() => setNotif(p => ({ ...p, [row.k]: !p[row.k] }))} style={{
              width:46, height:26, borderRadius:13,
              background: notif[row.k] ? AC : "rgba(255,255,255,0.15)",
              border:"none", position:"relative", padding:0, transition:"background .2s",
            }}>
              <div style={{ position:"absolute", top:3, left: notif[row.k] ? 23 : 3, width:20, height:20, borderRadius:"50%", background:"#fff", transition:"left .2s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }}/>
            </T>
          </div>
        ))}
      </div>
    </div>
  );

  /* ─── Appearance ─── */
  const AppearanceScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:themeObj.bg, animation:"afi .25s ease-out", zIndex:16 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={() => openSub("settings")} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Appearance</h3>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"6px 20px 150px" }}>
        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"4px 4px 10px" }}>Mode</div>
        <div style={{ display:"flex", gap:10, marginBottom:20 }}>
          {[
            { id:"hazel", Icon:Moon, lbl:"Dark mode", desc:"HazelPay signature" },
            { id:"warm-grad", Icon:Sun, lbl:"Light mode", desc:"White background" },
          ].map(m => {
            const on = themeId === m.id;
            return (
              <T key={m.id} onClick={() => setThemeId(m.id)} style={{
                flex:1, ...gl(on ? "rgba(94,234,212,0.16)" : "rgba(255,255,255,0.05)", 16, { border: on ? "1px solid rgba(94,234,212,0.35)" : "1px solid rgba(255,255,255,0.08)" }),
                padding:"16px 12px", display:"flex", flexDirection:"column", alignItems:"center", gap:8, color: on ? AC : W,
              }}>
                <m.Icon size={22}/>
                <div style={{ fontSize:13, fontWeight:700 }}>{m.lbl}</div>
                <div style={{ fontSize:10, color:S }}>{m.desc}</div>
              </T>
            );
          })}
        </div>

        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"4px 4px 10px" }}>App theme</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10 }}>
          {APP_THEMES.map(t => {
            const on = themeId === t.id;
            return (
              <T key={t.id} onClick={() => { setThemeId(t.id); toast(`${t.name} applied`); }} style={{
                ...gl(on ? "rgba(94,234,212,0.12)" : "rgba(255,255,255,0.04)", 14, { border: on ? "1px solid rgba(94,234,212,0.4)" : "1px solid rgba(255,255,255,0.08)", padding:0 }),
                display:"flex", flexDirection:"column", alignItems:"stretch", gap:0, padding:0, color:W, textAlign:"left",
              }}>
                <div style={{ height:74, background:t.bg, borderTopLeftRadius:14, borderTopRightRadius:14, position:"relative", display:"flex", alignItems:"flex-end", padding:8 }}>
                  <div style={{ width:22, height:22, borderRadius:"50%", background:t.accent, border:"2px solid rgba(255,255,255,0.4)" }}/>
                  {on && (
                    <div style={{ position:"absolute", top:6, right:6, width:22, height:22, borderRadius:"50%", background:AC, color:"#001535", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <Check size={13} strokeWidth={3}/>
                    </div>
                  )}
                </div>
                <div style={{ padding:"10px 12px 12px" }}>
                  <div style={{ fontSize:12, color:W, fontWeight:700 }}>{t.name}</div>
                  <div style={{ fontSize:10, color:S, marginTop:3, lineHeight:1.35 }}>{t.desc}</div>
                </div>
              </T>
            );
          })}
        </div>
      </div>
    </div>
  );

  /* ─── Security ─── */
  const SecurityScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:themeObj.bg, animation:"afi .25s ease-out", zIndex:16 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Security</h3>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"6px 20px 150px" }}>
        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"4px 4px 10px" }}>Authentication</div>
        {[
          { Icon:Shield, lbl:"Two-factor authentication", desc:"Require a 6-digit code on sign in", on:twoFA, set: () => setTwoFA(v => !v), clr:GN },
          { Icon:Fingerprint, lbl:"Biometric unlock", desc:"Face ID / Touch ID for the app", on:biometrics, set: () => setBiometrics(v => !v), clr:AC },
        ].map(row => (
          <div key={row.lbl} style={{ ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
            <div style={{ width:38, height:38, borderRadius:11, background:"rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <row.Icon size={18} color={row.clr}/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600 }}>{row.lbl}</div>
              <div style={{ fontSize:11, color:S, marginTop:2 }}>{row.desc}</div>
            </div>
            <T onClick={row.set} style={{
              width:46, height:26, borderRadius:13,
              background: row.on ? AC : "rgba(255,255,255,0.15)", border:"none", position:"relative", padding:0,
            }}>
              <div style={{ position:"absolute", top:3, left: row.on ? 23 : 3, width:20, height:20, borderRadius:"50%", background:"#fff", transition:"left .2s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }}/>
            </T>
          </div>
        ))}

        <T onClick={() => { setPinMode("setup-1"); setPinInput(""); setPinConfirm(""); openSheet("pin"); }} style={{
          width:"100%", ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10, textAlign:"left",
        }}>
          <div style={{ width:38, height:38, borderRadius:11, background:"rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <KeyRound size={18} color={"#fbbf24"}/>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, color:W, fontWeight:600 }}>Wallet PIN</div>
            <div style={{ fontSize:11, color:S, marginTop:2 }}>{walletPin ? "Change your 4-digit wallet PIN" : "Set up a 4-digit wallet PIN"}</div>
          </div>
          <ChevronRight size={16} color={S2}/>
        </T>

        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"18px 4px 10px" }}>Devices</div>
        {devices.map(d => (
          <div key={d.id} style={{ ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
            <div style={{ width:38, height:38, borderRadius:11, background:"rgba(96,165,250,0.12)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Smartphone size={18} color={BL}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, color:W, fontWeight:600, display:"flex", alignItems:"center", gap:6 }}>
                {d.name}
                {d.current && <span style={{ fontSize:9, color:GN, background:"rgba(52,211,153,0.15)", padding:"2px 6px", borderRadius:6, fontWeight:700 }}>THIS DEVICE</span>}
              </div>
              <div style={{ fontSize:11, color:S, marginTop:2 }}>{d.loc} · {d.last}</div>
            </div>
            {!d.current && (
              <T onClick={() => toast(`${d.name} signed out`)} style={{ background:"none", border:"none", color:"#f87171", fontSize:11, fontWeight:700, padding:"6px 10px" }}>
                Revoke
              </T>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  /* ─── Help & Support ─── */
  const HelpSupportScreen = (
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", background:themeObj.bg, animation:"afi .25s ease-out", zIndex:16 }}>
      <div className="safe-top" style={{ display:"flex", alignItems:"center", gap:8, padding:"14px 14px" }}>
        <T onClick={closeSub} style={{ width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", background:"none", border:"none", color:W, borderRadius:14 }}>
          <ChevronLeft size={22}/>
        </T>
        <h3 style={{ flex:1, fontSize:17, color:W, fontWeight:700 }}>Help & Support</h3>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"6px 20px 150px" }}>
        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"4px 4px 10px" }}>Wallet FAQs</div>
        {[
          { q:"How do I send money?", a:"From the wallet page tap Send, pick a contact, choose a method, enter an amount, and confirm." },
          { q:"What is the Pay block for?", a:"Pay opens your camera to scan a merchant QR code so you can pay them instantly." },
          { q:"How does the budget work?", a:"Set a monthly amount under Budget. Expenses are deducted automatically per category." },
          { q:"How do I export my expenses?", a:"Open Settings → Backup → choose CSV, XLSX or PDF to download your history." },
          { q:"How are crypto addresses generated?", a:"Each asset has a unique address. Tap Receive on the Assets page to view and share it." },
        ].map(f => (
          <details key={f.q} style={{ ...gl(), padding:"12px 14px", marginBottom:8 }}>
            <summary style={{ fontSize:13, color:W, fontWeight:600, cursor:"pointer", listStyle:"none" }}>{f.q}</summary>
            <div style={{ fontSize:12, color:S, marginTop:8, lineHeight:1.5 }}>{f.a}</div>
          </details>
        ))}

        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"18px 4px 10px" }}>Chat FAQs</div>
        {[
          { q:"How do I find people?", a:"Switch to the Chat phase and tap Find. Search by name, username, email or phone." },
          { q:"Can I send money from a chat?", a:"Yes — open a conversation, tap the money icon and pick an amount and payment method." },
          { q:"Are my chats private?", a:"All HazelPay messages are end-to-end encrypted between sender and recipient." },
          { q:"How do I block someone?", a:"Open the chat, tap the menu, and choose Block contact. You can unblock later from Profile." },
        ].map(f => (
          <details key={f.q} style={{ ...gl(), padding:"12px 14px", marginBottom:8 }}>
            <summary style={{ fontSize:13, color:W, fontWeight:600, cursor:"pointer", listStyle:"none" }}>{f.q}</summary>
            <div style={{ fontSize:12, color:S, marginTop:8, lineHeight:1.5 }}>{f.a}</div>
          </details>
        ))}

        <div style={{ fontSize:11, color:S, fontWeight:700, textTransform:"uppercase", letterSpacing:1, margin:"18px 4px 10px" }}>Contact us</div>
        <div style={{ ...gl(), padding:16, marginBottom:10 }}>
          <div style={{ fontSize:13, color:W, fontWeight:700, marginBottom:10 }}>We usually reply within a few hours.</div>
          <T onClick={() => { window.location.href = "mailto:support@hazelpay.app"; }} style={{
            width:"100%", display:"flex", alignItems:"center", gap:10, padding:"12px 14px",
            background:"rgba(94,234,212,0.12)", border:"1px solid rgba(94,234,212,0.3)", borderRadius:12, color:AC, fontSize:13, fontWeight:700, marginBottom:8,
          }}>
            <Mail size={16}/> support@hazelpay.app
          </T>
          <T onClick={() => { window.location.href = "tel:+27115550199"; }} style={{
            width:"100%", display:"flex", alignItems:"center", gap:10, padding:"12px 14px",
            background:"rgba(96,165,250,0.1)", border:"1px solid rgba(96,165,250,0.25)", borderRadius:12, color:BL, fontSize:13, fontWeight:700,
          }}>
            <Phone size={16}/> +27 11 555 0199
          </T>
        </div>
      </div>
    </div>
  );

  /* ─── QR Pay Sheet ─── */
  const QrPaySheet = sheet === "qr-pay" && (
    <>
      <Backdrop onClick={closeSheet}/>
      <SheetWrap>
        <div style={{ padding:"6px 20px 30px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <h3 style={{ color:W, fontSize:18, fontWeight:700, margin:0 }}>Pay with QR</h3>
            <T onClick={closeSheet} style={{ ...gl("rgba(255,255,255,0.07)","50%",{boxShadow:"none",padding:0}), width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", color:S }}>
              <X size={16}/>
            </T>
          </div>

          {qrPayStep === "scan" ? (
            <>
              <div style={{
                position:"relative", aspectRatio:"1/1", borderRadius:20, overflow:"hidden",
                background:"radial-gradient(ellipse at center, rgba(94,234,212,0.08), rgba(0,0,0,0.6))",
                border:"1px solid rgba(255,255,255,0.1)", marginBottom:14,
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>
                <ScanLine size={72} color={AC} style={{ opacity:0.4 }}/>
                {/* corner brackets */}
                {[
                  { top:14, left:14, bt:"none", br:"none" },
                  { top:14, right:14, bt:"none", bl:"none" },
                  { bottom:14, left:14, bb:"none", br:"none" },
                  { bottom:14, right:14, bb:"none", bl:"none" },
                ].map((p, i) => (
                  <div key={i} style={{ position:"absolute", width:36, height:36, border:`3px solid ${AC}`, borderRadius:6, ...p as CSSProperties }}/>
                ))}
                <div style={{ position:"absolute", bottom:18, left:0, right:0, textAlign:"center", color:S, fontSize:11 }}>Align the merchant QR within the frame</div>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <T onClick={() => { setQrPayStep("amount"); }} style={{
                  flex:1, background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", padding:"14px",
                  borderRadius:14, fontSize:13, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", gap:8, minHeight:52,
                }}>
                  <ScanLine size={16}/> Simulate Scan
                </T>
                <label style={{
                  flex:1, ...gl("rgba(255,255,255,0.06)", 14), padding:"14px",
                  display:"flex", alignItems:"center", justifyContent:"center", gap:8, color:W, fontSize:13, fontWeight:700, cursor:"pointer",
                }}>
                  <Camera size={16}/> Upload QR
                  <input type="file" accept="image/*" style={{ display:"none" }} onChange={() => setQrPayStep("amount")}/>
                </label>
              </div>
            </>
          ) : (
            <>
              <div style={{ ...gl(), padding:14, display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
                <div style={{ width:42, height:42, borderRadius:12, background:"rgba(94,234,212,0.15)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <ShoppingBag size={18} color={AC}/>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, color:W, fontWeight:700 }}>Pick n Pay</div>
                  <div style={{ fontSize:11, color:S, marginTop:2 }}>Cape Town · Merchant ID 88412</div>
                </div>
                <CheckCircle size={20} color={GN}/>
              </div>
              <label style={{ display:"block", fontSize:11, color:S, fontWeight:600, marginBottom:6 }}>AMOUNT</label>
              <input value={qrPayAmt} onChange={e => setQrPayAmt(e.target.value)} placeholder="0.00" inputMode="decimal" style={{
                width:"100%", boxSizing:"border-box", padding:"14px 16px", ...gl(), color:W, fontSize:18, fontWeight:700, outline:"none", marginBottom:14,
              }}/>
              <T onClick={() => {
                const a = parseFloat(qrPayAmt);
                if (!a || a <= 0) return toast("Enter a valid amount");
                closeSheet();
                toast(`${curSym}${a.toFixed(2)} paid to Pick n Pay`);
              }} style={{
                width:"100%", padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535", border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54,
              }}>
                Pay {curSym}{qrPayAmt || "0.00"}
              </T>
            </>
          )}
        </div>
      </SheetWrap>
    </>
  );

  /* ─── PIN Sheet ─── */
  const pinTitle = pinMode === "verify" ? "Enter wallet PIN" : pinMode === "setup-1" ? "Create wallet PIN" : "Confirm wallet PIN";
  const pinSubtitle = pinMode === "verify" ? "Required to access the Wallet" : pinMode === "setup-1" ? "Choose a 4-digit PIN" : "Re-enter your new PIN";
  const pinValue = pinMode === "setup-2" ? pinConfirm : pinInput;
  const setPinValue = (s: string) => pinMode === "setup-2" ? setPinConfirm(s) : setPinInput(s);
  const submitPin = () => {
    if (pinValue.length !== 4) return toast("Enter 4 digits");
    if (pinMode === "verify") {
      if (pinValue === walletPin) {
        setPinUnlocked(true); closeSheet(); enterWallet(); setPinInput("");
      } else { toast("Wrong PIN"); setPinInput(""); }
    } else if (pinMode === "setup-1") {
      setPinMode("setup-2"); setPinConfirm("");
    } else {
      if (pinConfirm === pinInput) {
        setWalletPin(pinInput); setPinUnlocked(true);
        closeSheet(); toast("Wallet PIN set"); enterWallet();
        setPinInput(""); setPinConfirm("");
      } else { toast("PINs don't match"); setPinMode("setup-1"); setPinInput(""); setPinConfirm(""); }
    }
  };
  const PinSheet = sheet === "pin" && (
    <>
      <Backdrop onClick={() => { if (pinMode === "verify") closeSheet(); else { closeSheet(); setPinInput(""); setPinConfirm(""); } }}/>
      <SheetWrap>
        <div style={{ padding:"6px 20px 30px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
            <h3 style={{ color:W, fontSize:18, fontWeight:700, margin:0 }}>{pinTitle}</h3>
            <T onClick={closeSheet} style={{ ...gl("rgba(255,255,255,0.07)","50%",{boxShadow:"none",padding:0}), width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", color:S }}>
              <X size={16}/>
            </T>
          </div>
          <div style={{ fontSize:12, color:S, marginBottom:18 }}>{pinSubtitle}</div>

          <div style={{ display:"flex", justifyContent:"center", gap:14, marginBottom:22 }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{
                width:52, height:60, borderRadius:14, ...gl("rgba(255,255,255,0.06)", 14, { boxShadow:"none", padding:0 }),
                border: pinValue.length === i ? "1.5px solid " + AC : "1px solid rgba(255,255,255,0.12)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:24, fontWeight:800, color:W,
              }}>
                {pinValue[i] ? "•" : ""}
              </div>
            ))}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:14 }}>
            {[1,2,3,4,5,6,7,8,9].map(n => (
              <T key={n} onClick={() => { if (pinValue.length < 4) setPinValue(pinValue + n); }} style={{
                ...gl("rgba(255,255,255,0.05)", 16, { boxShadow:"none", padding:0 }),
                minHeight:54, fontSize:22, fontWeight:700, color:W,
              }}>{n}</T>
            ))}
            <T onClick={() => setPinValue("")} style={{
              ...gl("rgba(255,255,255,0.03)", 16, { boxShadow:"none", padding:0 }),
              minHeight:54, fontSize:12, fontWeight:700, color:S,
            }}>Clear</T>
            <T onClick={() => { if (pinValue.length < 4) setPinValue(pinValue + "0"); }} style={{
              ...gl("rgba(255,255,255,0.05)", 16, { boxShadow:"none", padding:0 }),
              minHeight:54, fontSize:22, fontWeight:700, color:W,
            }}>0</T>
            <T onClick={() => setPinValue(pinValue.slice(0,-1))} style={{
              ...gl("rgba(255,255,255,0.03)", 16, { boxShadow:"none", padding:0 }),
              minHeight:54, color:S, display:"flex", alignItems:"center", justifyContent:"center",
            }}><ChevronLeft size={20}/></T>
          </div>

          <T onClick={submitPin} style={{
            width:"100%", padding:"15px", background:"linear-gradient(135deg,#5eead4,#06b6d4)", color:"#001535",
            border:"none", borderRadius:16, fontSize:15, fontWeight:800, minHeight:54,
            opacity: pinValue.length === 4 ? 1 : 0.5,
          }}>
            {pinMode === "verify" ? "Unlock Wallet" : pinMode === "setup-1" ? "Continue" : "Confirm PIN"}
          </T>
        </div>
      </SheetWrap>
    </>
  );


  /* ─── FLOATING GLASS NAV ─── */
  type NavItem = { id:string; Icon:LucideIcon; label:string; fn:() => void; on:boolean };
  const walletMenu: NavItem[] = [
    { id:"analytics", Icon:BarChart3, label:"Budget", fn:() => { closeSub(); setPhase("wallet"); setScreen("analytics"); }, on: screen === "analytics" },
    { id:"expenses", Icon:FileText, label:"Expenses", fn:() => { closeSub(); setPhase("wallet"); setScreen("expenses"); }, on: screen === "expenses" },
    { id:"assets", Icon:WalletIcon, label:"Assets", fn:() => { closeSub(); setPhase("wallet"); setScreen("wallet"); }, on: screen === "wallet" },
    { id:"settings", Icon:SettingsIcon, label:"Settings", fn:() => openSub("settings"), on: subScreen === "settings" || subScreen === "backup" || subScreen === "account-settings" || subScreen === "income-cats" || subScreen === "expense-cats" || subScreen === "notifications" || subScreen === "appearance" },
  ];
  const chatMenu: NavItem[] = [
    { id:"find", Icon:Users, label:"Find", fn:() => openSub("find-people"), on: subScreen === "find-people" },
    { id:"profile", Icon:UserIcon, label:"Profile", fn:() => { closeSub(); setPhase("chat"); setScreen("profile"); }, on: screen === "profile" },
  ];
  const menu = phase === "wallet" ? walletMenu : chatMenu;
  const ToggleIcon = phase === "wallet" ? MessageCircle : WalletIcon;
  const toggleLabel = phase === "wallet" ? "Chat" : "Wallet";
  const enterWallet = () => {
    closeSub();
    setPhase("wallet"); setScreen("home");
  };
  const switchPhase = () => {
    closeSub();
    if (phase === "wallet") { setPhase("chat"); setScreen("chat"); setPinUnlocked(false); }
    else {
      if (!walletPin) { setPinMode("setup-1"); setPinInput(""); setPinConfirm(""); openSheet("pin"); }
      else if (!pinUnlocked) { setPinMode("verify"); setPinInput(""); openSheet("pin"); }
      else enterWallet();
    }
  };

  const glassPill: CSSProperties = {
    background:"rgba(10,30,60,0.55)",
    backdropFilter:"blur(28px) saturate(180%)",
    WebkitBackdropFilter:"blur(28px) saturate(180%)",
    border:"1px solid rgba(255,255,255,0.14)",
    boxShadow:"0 12px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12)",
  };

  const FloatingNav = (
    <div className="safe-bottom" style={{
      position:"absolute", bottom:14, left:0, right:0, zIndex:6,
      display:"flex", justifyContent:"center", alignItems:"center", gap:8, pointerEvents:"none", padding:"0 12px",
    }}>
      {/* Phase toggle circle */}
      <T onClick={switchPhase} active="rgba(94,234,212,0.18)" style={{
        ...glassPill, borderRadius:"50%", width:56, height:56,
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:1,
        color:AC, pointerEvents:"auto", padding:0,
      }} aria-label={`Switch to ${toggleLabel}`}>
        <ToggleIcon size={17} color={AC}/>
        <span style={{ fontSize:8, fontWeight:700, letterSpacing:0.3, textTransform:"uppercase", color:AC }}>{toggleLabel}</span>
      </T>

      {/* Menu pill */}
      <div style={{ ...glassPill, borderRadius:999, padding:5, display:"flex", gap:2, pointerEvents:"auto" }}>
        {menu.map(item => (
          <T key={item.id} onClick={item.fn} active="rgba(94,234,212,0.12)" style={{
            display:"flex", flexDirection:"column", alignItems:"center", gap:1,
            padding:"7px 11px", borderRadius:999, border:"none",
            background: item.on ? "rgba(94,234,212,0.16)" : "transparent",
            color: item.on ? AC : "rgba(255,255,255,0.55)",
            minWidth:50, minHeight:46,
          }}>
            <item.Icon size={17} color={item.on ? AC : "rgba(255,255,255,0.55)"}/>
            <span style={{ fontSize:9, fontWeight: item.on ? 700 : 500 }}>{item.label}</span>
          </T>
        ))}
      </div>
    </div>
  );

  const screenMap: Record<string, ReactNode> = {
    home: HomeScreen,
    analytics: AnalyticsScreen,
    wallet: WalletScreen,
    chat: ChatScreen,
    profile: ProfileScreen,
    expenses: ExpensesScreen,
  };

  return (
    <>
      <style>{`
        html, body { margin: 0; padding: 0; background: #001535; font-family: 'Montserrat', sans-serif; -webkit-font-smoothing: antialiased; overscroll-behavior: none; }
        input, button, textarea, select { font-family: 'Montserrat', sans-serif; }
        input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.3); }
        input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        input[type=date] { color-scheme: dark; }
        .hp-shell ::-webkit-scrollbar { width: 0; height: 0; display: none; }
        @keyframes hp-fadeUp { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }
        @keyframes hp-slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes hp-fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes hp-float1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(12px,-16px) scale(1.04); } }
        @keyframes hp-float2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-16px,12px) scale(1.06); } }
        @keyframes hp-barGrow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes hp-toastIn { from { opacity:0; transform: translate(-50%,20px); } to { opacity:1; transform: translate(-50%,0); } }
        .afu { animation: hp-fadeUp .3s ease-out both; }
        .asu { animation: hp-slideUp .35s cubic-bezier(.16,1,.3,1) both; }
        .afi { animation: hp-fadeIn .25s ease-out both; }
        .bar-anim { animation: hp-barGrow .6s ease-out both; transform-origin: bottom; }
        .safe-top { padding-top: env(safe-area-inset-top, 0px); }
        .safe-bottom { padding-bottom: env(safe-area-inset-bottom, 0px); }
      `}</style>
      <div className="hp-shell" style={{ minHeight:"100vh", width:"100%", display:"flex", justifyContent:"center", background: themeObj.light ? "#f3f4f6" : "#001535" }}>
        <div style={{
          height:"100vh", display:"flex", flexDirection:"column",
          width:"100%", maxWidth:430, margin:"0 auto", position:"relative",
          background: themeObj.bg,
          fontFamily:"Montserrat, sans-serif", overflow:"hidden",
        }}>
          <div style={{ position:"absolute", top:-80, right:-80, width:240, height:240, background:"radial-gradient(circle,rgba(94,234,212,0.06) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none", animation:"hp-float1 8s ease-in-out infinite" }}/>
          <div style={{ position:"absolute", bottom:140, left:-60, width:200, height:200, background:"radial-gradient(circle,rgba(96,165,250,0.04) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none", animation:"hp-float2 10s ease-in-out infinite" }}/>

          {screenMap[screen]}
          {screen === "chat-view" && <ChatView />}
          {subScreen === "edit-profile" && EditProfile}
          {subScreen === "find-people" && FindPeople}
          {subScreen === "category-detail" && CategoryDetail}
          {subScreen === "settings" && SettingsScreen}
          {subScreen === "backup" && BackupScreen}
          {subScreen === "account-settings" && AccountSettingsScreen}
          {subScreen === "income-cats" && renderCatEditor("Income Categories", incomeCats, setIncomeCats, newIncomeCat, setNewIncomeCat, 16)}
          {subScreen === "expense-cats" && renderCatEditor("Expense Categories", expenseCats, setExpenseCats, newExpenseCat, setNewExpenseCat, 16)}
          {subScreen === "notifications" && NotificationsScreen}
          {subScreen === "appearance" && AppearanceScreen}
          {subScreen === "security" && SecurityScreen}
          {subScreen === "help" && HelpSupportScreen}

          {SendSheet}
          {AddCardSheet}
          {MonthPickerSheet}
          {BudgetEditSheet}
          {CurrencyPickerSheet}
          {LanguagePickerSheet}
          {AddAccountSheet}
          {AddExpenseSheet}
          {SwapSheet}
          {ReceiveSheet}
          {QrPaySheet}
          {PinSheet}

          {viewReceipt && (
            <>
              <Backdrop onClick={() => setViewReceipt("")}/>
              <div className="afi" style={{ position:"absolute", inset:0, zIndex:22, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
                <div style={{ position:"relative", maxWidth:"100%", maxHeight:"100%" }}>
                  <img src={viewReceipt} alt="receipt" style={{ maxWidth:"100%", maxHeight:"80vh", borderRadius:18, border:"1px solid rgba(255,255,255,0.15)" }}/>
                  <T onClick={() => setViewReceipt("")} style={{
                    position:"absolute", top:10, right:10, ...gl("rgba(0,0,0,0.55)","50%",{boxShadow:"none",padding:0}),
                    width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", color:W,
                  }}>
                    <X size={16}/>
                  </T>
                </div>
              </div>
            </>
          )}

          {screen !== "chat-view" && subScreen !== "edit-profile" && subScreen !== "category-detail" && !sheet && FloatingNav}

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
