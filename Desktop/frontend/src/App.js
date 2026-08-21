import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Check, ChevronRight, Clock,
  Command, Cpu, GraduationCap, IndianRupee, Layers, Menu, Sparkles, Star, UserPlus, Users, Wrench, X, Zap,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { SpatialBackground } from "./components/SpatialBackground";
import { AuthModal } from "./components/AuthModal";
import { RoleSelectionModal } from "./components/RoleSelectionModal";
import { OnboardingPage } from "./components/OnboardingPage";
import { UniversalHomeDashboard } from "./components/UniversalHomeDashboard";
import { SearchPage } from "./components/SearchPage";
import { ResultsDetailPage } from "./components/ResultsDetailPage";
import "@/App.css";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const ease = [0.22, 1, 0.36, 1];
const ICON = 1.6;

/* ---------- Reusable liquid-glass card with cursor specular glow ---------- */
function GlassCard({ children, className = "", testId, elevated = false, onClick, style }) {
  const onMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div data-testid={testId} onMouseMove={onMove} onClick={onClick} style={style}
      className={`${elevated ? "glass-elevated" : "glass"} rim spec rounded-3xl ${className}`}>
      <div className="glass-inner">{children}</div>
    </div>
  );
}

/* ---------- Skill chips with matched-skill highlighting (explainability) ---------- */
function SkillChips({ skills, matched = [], size = "" }) {
  const set = new Set(matched);
  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((s) => {
        const on = set.has(s);
        return <span key={s} className={`chip ${on ? "chip-matched" : "chip-muted"} ${size}`} data-testid={`skill-${s.toLowerCase().replaceAll(" ", "-")}`}>{on && <Check size={11} strokeWidth={ICON} />}{s}</span>;
      })}
    </div>
  );
}

/* ---------- Talent image with gradient+initials fallback ---------- */
function TalentImage({ person, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (!person.image || failed) return <div className={`avatar-fallback ${className}`}>{person.initials}</div>;
  return <img src={person.image} alt={person.name} loading="lazy" onError={() => setFailed(true)} className={`w-full h-full object-cover ${className}`} />;
}


function ConnTrioNav({ onOpenAuth }) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/home", label: "Dashboard", id: "nav-home", isRoute: true },
    { href: "/search", label: "Search & Match", id: "nav-search", isRoute: true },
    { href: "#how-it-works", label: "How It Works", id: "nav-how-it-works" },
    { href: "#case-studies", label: "Case Studies", id: "nav-case-studies" },
    { href: "#pricing-escrow", label: "Pricing & Escrow", id: "nav-pricing-escrow" },
  ];

  const navigate = useNavigate();

  const handleNavClick = (e, l) => {
    if (l.isRoute) {
      e.preventDefault();
      setOpen(false);
      navigate(l.href);
      return;
    }
    e.preventDefault();
    setOpen(false);
    if (window.location.pathname !== "/") {
      navigate("/" + l.href);
      return;
    }
    const target = document.querySelector(l.href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-4 z-50 mx-auto max-w-7xl px-6" data-testid="top-navigation">
      <div className="bg-black/90 backdrop-blur-xl border border-zinc-800 rounded-full px-5 py-2.5 flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 h-full" data-testid="brand-home">
          <span className="w-9 h-9 grid place-items-center rounded-xl" style={{ background: "linear-gradient(135deg,#F59E0B,#D97706)", color: "#120c02" }}>
            <Command size={17} strokeWidth={ICON} />
          </span>
          <span className="font-head text-2xl font-extrabold tracking-tight text-white">
            Connec<span className="text-amber-500">Tricks</span>
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 h-full">
          {links.map((l) => (
            <a
              key={l.id}
              href={l.href}
              onClick={(e) => handleNavClick(e, l)}
              data-testid={l.id}
              className="whitespace-nowrap text-sm font-medium text-slate-300 hover:text-white transition"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Right Action Items */}
        <div className="flex items-center gap-3 shrink-0 h-full">
          {/* Auth Actions */}
          <button
            onClick={() => onOpenAuth("signin")}
            data-testid="nav-sign-in"
            className="text-sm text-slate-300 hover:text-white transition px-3 py-2"
          >
            Sign In
          </button>
          <button
            onClick={() => onOpenAuth("register")}
            data-testid="nav-get-started"
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-semibold text-sm px-4 py-2 rounded-full hover:brightness-110 whitespace-nowrap shadow-lg shadow-amber-500/20 transition"
          >
            Get Started
          </button>

          {/* Mobile Hamburger Toggle (hidden on desktop) */}
          <button
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-full bg-white/5"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
            data-testid="mobile-menu-button"
          >
            {open ? <X size={18} strokeWidth={ICON} /> : <Menu size={18} strokeWidth={ICON} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-black/95 backdrop-blur-2xl border border-zinc-800 rounded-3xl mt-2 p-4 md:hidden flex flex-col gap-2 shadow-2xl"
          >
            {links.map((l) => (
              <a
                key={l.id}
                href={l.href}
                onClick={(e) => handleNavClick(e, l)}
                data-testid={`${l.id}-mobile`}
                className="flex items-center justify-between px-4 py-3 rounded-2xl text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
              >
                {l.label}
                <ChevronRight size={16} strokeWidth={ICON} />
              </a>
            ))}
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <button
                onClick={() => { setOpen(false); onOpenAuth("signin"); }}
                className="w-full py-3 rounded-xl text-slate-300 hover:text-white text-center font-medium bg-white/5"
              >
                Sign In
              </button>
              <button
                onClick={() => { setOpen(false); onOpenAuth("register"); }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-center shadow-lg"
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------- Hero floating spatial preview cards ---------- */
function HeroSpatialCards() {
  const float = (d, o = 0) => ({ animate: { y: [o, o - 14, o] }, transition: { duration: d, repeat: Infinity, ease: "easeInOut" } });
  return (
    <div className="relative h-[440px] hidden md:block" aria-hidden="true">
      <motion.div className="absolute top-2 right-4 w-64" {...float(6)}>
        <GlassCard elevated className="p-5 hover-lift">
          <div className="flex items-center justify-between">
            <span className="eyebrow !text-slate-400"><Sparkles size={13} strokeWidth={ICON} /> AI MATCH</span>
            <span className="text-amber-500 font-head text-3xl font-bold">96%</span>
          </div>
          <div className="mt-4 flex -space-x-2">
            {["RK", "DS", "KR"].map((a) => <span key={a} className="avatar w-9 h-9 border-2 border-black">{a}</span>)}
          </div>
          <p className="mt-3 text-xs text-slate-400 leading-relaxed">Trade lead · Full-stack dev · IoT builder assembled for your brief.</p>
        </GlassCard>
      </motion.div>
      <motion.div className="absolute top-40 left-0 w-56" {...float(7.5, 6)}>
        <GlassCard className="p-5 hover-lift">
          <span className="chip"><Cpu size={12} strokeWidth={ICON} /> FIELD / 04</span>
          <div className="font-head text-3xl font-bold text-white mt-4 leading-none">Smart energy<br />monitor</div>
          <div className="mt-4 h-1 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-2/3" style={{ background: "linear-gradient(90deg,#F59E0B,#D97706)" }} /></div>
          <p className="mt-2 text-[11px] font-mono text-slate-500">Prototype · week 4 of 6</p>
        </GlassCard>
      </motion.div>
      <motion.div className="absolute bottom-0 right-10 w-52" {...float(9, 2)}>
        <GlassCard className="p-5 hover-lift">
          <span className="badge-verified"><BadgeCheck size={12} strokeWidth={ICON} /> SDG 4</span>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">Quality education, applied to real workshop problems.</p>
          <Users size={30} strokeWidth={ICON} className="text-amber-500 mt-3" />
        </GlassCard>
      </motion.div>
    </div>
  );
}

/* ---------- Animated stat ---------- */
function Stat({ value, label, suffix = "", prefix = "" }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start;
    const frame = (t) => { if (!start) start = t; const p = Math.min((t - start) / 1100, 1); setCount(Math.floor(p * value)); if (p < 1) requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }, [value]);
  return (
    <GlassCard className="p-7 hover-lift" testId={`stat-${label.toLowerCase().replaceAll(" ", "-")}`}>
      <div className="font-head text-6xl font-bold text-amber-500 leading-none">{prefix}{count}{suffix}</div>
      <div className="mt-4 text-sm text-slate-400">{label}</div>
    </GlassCard>
  );
}

/* ---------- Talent glass card ---------- */
function TalentCard({ person, testId, footer }) {
  return (
    <GlassCard testId={testId} className="p-0 hover-lift flex flex-col overflow-hidden">
      <div className="relative h-48 w-full overflow-hidden">
        <TalentImage person={person} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.9), transparent 55%)" }} />
        {person.verified && <span className="badge-verified absolute top-3 right-3"><BadgeCheck size={12} strokeWidth={ICON} /> Verified</span>}
        <div className="absolute bottom-3 left-4 right-4">
          <div className="font-head text-2xl font-bold text-white leading-none">{person.name}</div>
          <div className="text-sm text-slate-400 mt-1.5">{person.role} · {person.location}</div>
        </div>
      </div>
      <div className="p-5 flex flex-col gap-4 flex-1">
        <p className="text-sm text-slate-400 leading-relaxed">{person.bio}</p>
        <SkillChips skills={person.skills} />
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-white/10 text-xs font-mono">
          <span className="flex items-center gap-1 text-amber-500"><IndianRupee size={12} strokeWidth={ICON} />{person.rate}/day</span>
          <span className="flex items-center gap-1 text-slate-400"><Clock size={12} strokeWidth={ICON} />{person.availability}</span>
        </div>
        {footer}
      </div>
    </GlassCard>
  );
}

/* ---------- Landing Page ---------- */
function Landing({ onOpenAuth }) {
  const navigate = useNavigate();
  return (
    <main className="pt-32 pb-24">
      <section className="content-width grid lg:grid-cols-[1.1fr_.9fr] gap-12 items-center" data-testid="landing-hero">
        <div className="max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease }} className="eyebrow"><span className="dot" /> Enterprise MSME Portal</motion.div>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .1, ease }}
            data-testid="hero-headline" className="font-head font-light tracking-tight text-white mt-5 leading-[0.92]" style={{ fontSize: "clamp(52px,7vw,88px)" }}>
            Build teams.<br /><span className="font-extrabold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">Execute innovation.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .2, ease }}
            data-testid="hero-description" className="mt-6 text-lg text-slate-400 leading-relaxed max-w-xl">
            ConnecTricks connects MSMEs directly with micro-agencies of vetted student engineers and precision trade craftsmen to deliver rapid industrial prototypes and execution.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .3, ease }} className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => onOpenAuth("register")} className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold px-6 py-3.5 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all flex items-center gap-2" data-testid="hero-post-project-button">Post a project <ArrowRight size={17} strokeWidth={ICON} /></button>
            <button onClick={() => onOpenAuth("signin")} className="btn btn-glass" data-testid="hero-sign-in-button">MSME Command Center <ArrowRight size={17} strokeWidth={ICON} /></button>
          </motion.div>
          <div className="mt-10 flex items-center gap-3 text-sm text-slate-500" data-testid="hero-trust-line">
            <div className="flex -space-x-2">{["AK", "RM", "PS", "+"].map((a) => <span key={a} className="avatar w-7 h-7 text-[9px] border-2 border-black">{a}</span>)}</div>
            Trusted by MSMEs & Industrial Units across 12 cities
          </div>
        </div>
        <HeroSpatialCards />
      </section>

      <section className="content-width mt-24" data-testid="impact-stats">
        <div className="eyebrow mb-6">A better way to build</div>
        <div className="grid sm:grid-cols-3 gap-6">
          <Stat value={42} suffix="+" label="Enterprise Projects Shipped" />
          <Stat value={100} suffix="%" label="AI Explainability & Matching" />
          <Stat value={0} prefix="₹" label="Upfront Platform Fees" />
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="content-width mt-32 grid lg:grid-cols-[.8fr_1.2fr] gap-12 scroll-mt-32">
        <div>
          <div className="eyebrow mb-4">01 / The ConnecTricks Method</div>
          <h2 className="font-head text-4xl sm:text-5xl font-bold text-white tracking-tight leading-tight">Industrial prototypes without bloated overhead.</h2>
          <p className="mt-5 text-slate-400 leading-relaxed max-w-md">Specify your engineering or manufacturing challenge. Our AI algorithm instantly forms an optimal Micro-Agency combining student technical leads and verified tradesmen.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-5 self-center">
          {[["01", "Brief", "Define your technical constraint"], ["02", "Match", "Review AI explainability matrix"], ["03", "Make", "Milestone escrow execution"]].map(([n, t, d]) => (
            <GlassCard key={n} className="p-6 hover-lift" testId={`method-step-${n}`}>
              <span className="font-mono text-amber-500 text-sm">{n}</span>
              <div className="font-head text-2xl font-bold text-white mt-3">{t}</div>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{d}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Case Studies / Live Projects Section */}
      <section id="case-studies" className="content-width mt-32 scroll-mt-32">
        <div className="eyebrow mb-3">02 / Enterprise Proof</div>
        <h2 className="font-head text-4xl sm:text-5xl font-bold text-white tracking-tight">Case Studies & Live Projects</h2>
        <p className="text-slate-400 mt-3 max-w-xl">Explore real manufacturing and IoT prototypes delivered by ConnecTricks Micro-Agencies.</p>
        
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          <GlassCard className="p-6 hover-lift">
            <span className="chip mb-4">Manufacturing / Auto</span>
            <h3 className="font-head text-2xl font-bold text-white">Automated Welding Jig Rig</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">Designed and fabricated a custom pneumatic welding fixture for an auto-component manufacturer in Pune in 3 weeks.</p>
            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-amber-500">
              <span>Saved 40% OEM Cost</span>
              <span>Delivered 21 Days</span>
            </div>
          </GlassCard>

          <GlassCard className="p-6 hover-lift">
            <span className="chip mb-4">Agro Electronics</span>
            <h3 className="font-head text-2xl font-bold text-white">Solar Moisture Telemetry Hub</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">Integrated LoRaWAN sensor nodes with custom metal enclosure for agricultural telemetry client in Nashik.</p>
            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-amber-500">
              <span>99.4% Field Uptime</span>
              <span>Delivered 14 Days</span>
            </div>
          </GlassCard>

          <GlassCard className="p-6 hover-lift">
            <span className="chip mb-4">Industrial Automation</span>
            <h3 className="font-head text-2xl font-bold text-white">PLC Energy Meter Gateway</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">Built Modbus-to-Cloud IoT dashboard gateway connecting 45 lathe machines to real-time power analytics.</p>
            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-amber-500">
              <span>18% Power Savings</span>
              <span>Delivered 28 Days</span>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Pricing & Escrow Section */}
      <section id="pricing-escrow" className="content-width mt-32 scroll-mt-32">
        <GlassCard elevated className="p-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="eyebrow mb-3">03 / Financial Protection</div>
              <h2 className="font-head text-4xl sm:text-5xl font-bold text-white tracking-tight">Milestone Escrow & Transparent Pricing</h2>
              <p className="text-slate-400 mt-4 leading-relaxed">Your capital remains locked in milestone-based smart escrow until physical or digital deliverables pass your inspection criteria.</p>
              <div className="mt-6 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Check size={16} className="text-amber-500" /> Zero upfront retainer fees
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Check size={16} className="text-amber-500" /> Milestone funds released upon MSME sign-off
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Check size={16} className="text-amber-500" /> Full GST compliant invoicing & NDA protection
                </div>
              </div>
            </div>
            <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-6 flex flex-col gap-4">
              <h3 className="font-head text-2xl font-bold text-white">Get Started with ConnecTricks</h3>
              <p className="text-sm text-slate-400">Register your MSME account today to post requirements and access instant AI team matching.</p>
              <button
                onClick={() => onOpenAuth("register")}
                className="w-full mt-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold py-3.5 px-5 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all flex items-center justify-center gap-2"
              >
                Register MSME Account <ArrowRight size={16} strokeWidth={ICON} />
              </button>
            </div>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}

/* ---------- AI Recommendation ---------- */
function Recommendation({ match, form }) {
  const navigate = useNavigate();
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease }} className="mt-6" data-testid="ai-recommendation">
      <GlassCard elevated className="p-8">
        <div className="flex flex-wrap justify-between gap-5 items-start">
          <div className="max-w-xl">
            <div className="eyebrow mb-2"><Sparkles size={13} strokeWidth={ICON} /> {match.ai_powered ? "AI TEAM MATCH" : "SIMULATED MATCH"}</div>
            <h2 ref={(n) => n?.focus()} tabIndex="-1" data-testid="recommendation-heading" className="font-head text-4xl font-bold text-white tracking-tight">Your build team is ready.</h2>
            <p data-testid="recommendation-rationale" className="mt-3 text-slate-400 leading-relaxed">{match.rationale}</p>
          </div>
          <div className="text-right shrink-0" data-testid="match-score">
            <div className="font-head text-5xl font-bold text-amber-500 leading-none">{match.team_fit}%</div>
            <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mt-1">team fit</div>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-7">
          {match.members.map((p, i) => (
            <GlassCard key={p.id} testId={`talent-card-${i + 1}`} className="p-5 hover-lift flex flex-col">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full overflow-hidden border border-white/15 shrink-0"><TalentImage person={p} /></div>
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{p.name}</div>
                  <div className="text-xs text-slate-400 truncate">{p.role}</div>
                </div>
                <span className="ml-auto flex items-center gap-1 text-amber-500 font-mono text-sm"><Check size={13} strokeWidth={ICON} />{p.score}</span>
              </div>
              <div className="mt-3 rounded-2xl bg-amber-500/[0.07] border border-amber-500/20 p-3">
                <div className="text-[10px] font-mono uppercase tracking-widest text-amber-500 flex items-center gap-1.5 mb-1.5"><Sparkles size={11} strokeWidth={ICON} /> Why the AI picked them</div>
                <p className="text-xs text-slate-300 leading-relaxed" data-testid={`match-reason-${i + 1}`}>{p.reason}</p>
              </div>
              <div className="mt-3">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1.5">Skill overlap · {(p.matched_skills || []).length}/{p.skills.length}</div>
                <SkillChips skills={p.skills} matched={p.matched_skills} size="!text-[10px] !px-2 !py-1" />
              </div>
            </GlassCard>
          ))}
        </div>
        <div className="flex flex-wrap justify-between items-center gap-4 mt-7 pt-6 border-t border-white/10">
          <div className="flex items-center gap-3 text-amber-500">
            <Activity size={20} strokeWidth={ICON} />
            <div><div className="text-sm font-semibold text-white">Projected impact</div><div className="text-xs text-slate-400">{match.impact_note}</div></div>
          </div>
          <button className="btn btn-amber" onClick={() => navigate("/dashboard/msme/review", { state: { form, match } })} data-testid="accept-team-button">Review team <ArrowRight size={16} strokeWidth={ICON} /></button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

/* ---------- MSME Dashboard ---------- */
function Dashboard() {
  const [form, setForm] = useState({ title: "", description: "", budget: "", timeline: "" });
  const [loading, setLoading] = useState(false);
  const [match, setMatch] = useState(null);
  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.budget || !form.timeline) {
      toast.error("Complete the brief first", { description: "Every field helps us find the right team." });
      return;
    }
    setLoading(true);
    try {
      // Create project in DB for Live Sync feed
      fetch(`${API}/projects/create`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title, description: form.description, budget: Number(form.budget), timeline: `${form.timeline} weeks` }),
      }).catch(err => console.warn("Sync project create failed", err));

      const res = await fetch(`${API}/match`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title, description: form.description, budget: Number(form.budget), timeline_weeks: Number(form.timeline) }),
      });
      if (!res.ok) throw new Error("match failed");
      const data = await res.json();
      setMatch(data);
      toast.success("Team match generated & project synced live", { description: `${data.members.length} complementary builders found.` });
      setTimeout(() => document.querySelector("[data-testid='recommendation-heading']")?.focus(), 120);
    } catch {
      toast.error("Couldn’t reach the matchmaker", { description: "Please try again in a moment." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-32 pb-24 content-width" data-testid="msme-dashboard">
      <div className="flex flex-wrap justify-between items-start gap-6 mb-10">
        <div>
          <div className="eyebrow mb-3">MSME command center</div>
          <h1 className="font-head font-light tracking-tight text-white leading-[0.9]" style={{ fontSize: "clamp(46px,6vw,74px)" }}>Turn the constraint<br /><span className="font-extrabold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">into a brief.</span></h1>
          <p className="mt-4 text-slate-400 max-w-lg">Tell us what’s stuck. We’ll assemble the local team to move it forward.</p>
        </div>
        <div className="chip !text-slate-400"><Layers size={13} strokeWidth={ICON} /> DEMO WORKSPACE · MUMBAI</div>
      </div>

      <div className="grid lg:grid-cols-[.85fr_2fr] gap-6 items-start">
        <aside className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <GlassCard className="p-6 hover-lift" testId="metric-active-projects">
            <div className="w-10 h-10 grid place-items-center rounded-2xl bg-amber-500/15 text-amber-500 mb-4"><BriefcaseBusiness size={19} strokeWidth={ICON} /></div>
            <span className="text-sm text-slate-400">Active projects</span>
            <div className="font-head text-5xl font-bold text-white mt-1">04</div>
            <div className="text-xs text-amber-500 mt-3 flex items-center gap-1">+2 this month <ArrowUpRight size={12} strokeWidth={ICON} /></div>
          </GlassCard>
          <GlassCard className="p-6 hover-lift" testId="metric-capital-deployed">
            <div className="w-10 h-10 grid place-items-center rounded-2xl bg-amber-500/15 text-amber-500 mb-4"><Activity size={19} strokeWidth={ICON} /></div>
            <span className="text-sm text-slate-400">Capital deployed</span>
            <div className="font-head text-5xl font-bold text-white mt-1">₹8.4L</div>
            <div className="text-xs text-amber-500 mt-3 flex items-center gap-1">Across 11 teams <ArrowUpRight size={12} strokeWidth={ICON} /></div>
          </GlassCard>
          <GlassCard className="p-6 sm:col-span-2 lg:col-span-1" testId="workspace-note">
            <div className="flex gap-3 text-amber-500"><Zap size={18} strokeWidth={ICON} />
              <p className="text-sm text-slate-400 leading-relaxed"><span className="text-white font-semibold">Why ConnecTricks?</span><br />No retainers. No long searches. Just the team your project needs now.</p>
            </div>
          </GlassCard>
        </aside>

        <div>
          <GlassCard elevated className="p-8" testId="requirement-form-card">
            <form onSubmit={submit} data-testid="requirement-form">
              <div className="flex gap-4 pb-6 border-b border-white/10">
                <span className="font-mono text-amber-500 pt-1">01</span>
                <div>
                  <div className="eyebrow mb-1">New requirement</div>
                  <h2 className="font-head text-3xl font-bold text-white">Post a new requirement</h2>
                  <p className="text-sm text-slate-400 mt-1">Give your challenge enough shape for a smart first match.</p>
                </div>
              </div>
              <div className="py-7 flex flex-col gap-5">
                <div className="field"><label>Project title</label><input data-testid="project-title-input" value={form.title} onChange={update("title")} placeholder="e.g. Smart energy monitor for our workshop" /></div>
                <div className="field"><label>Detailed description</label><textarea data-testid="project-description-input" value={form.description} onChange={update("description")} rows="5" placeholder="Explain what needs to be built, who it serves, and where you are today..." /></div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="field"><label>Budget</label><div className="input-prefix"><IndianRupee size={15} strokeWidth={ICON} /><input data-testid="project-budget-input" type="number" value={form.budget} onChange={update("budget")} placeholder="1,50,000" /></div></div>
                  <div className="field"><label>Timeline in weeks</label><input data-testid="project-timeline-input" type="number" value={form.timeline} onChange={update("timeline")} placeholder="6" /></div>
                </div>
              </div>
              <button type="submit" className="btn btn-amber w-full !py-4" disabled={loading} data-testid="generate-team-match-button">
                {loading ? <><span className="spinner" /> Reading your brief…</> : <><Sparkles size={18} strokeWidth={ICON} /> Generate AI team match <ArrowRight size={18} strokeWidth={ICON} /></>}
              </button>
              <div className="flex flex-wrap justify-center gap-6 mt-5 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><Check size={14} strokeWidth={ICON} className="text-amber-500" /> Explainable recommendations</span>
                <span className="flex items-center gap-1.5"><Check size={14} strokeWidth={ICON} className="text-amber-500" /> No commitment to post</span>
              </div>
            </form>
          </GlassCard>
          {match && <Recommendation match={match} form={form} />}
        </div>
      </div>
    </main>
  );
}

/* ---------- Team Review & Acceptance ---------- */
function TeamReview() {
  const location = useLocation();
  const navigate = useNavigate();
  const form = location.state?.form || {};
  const match = location.state?.match;
  const roster = match?.members || [];
  const [shortlist, setShortlist] = useState(() => Object.fromEntries(roster.map((p) => [p.id, true])));
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!match) {
    return (
      <main className="pt-32 pb-24 content-width" data-testid="team-review-empty">
        <GlassCard elevated className="p-10 text-center max-w-lg mx-auto">
          <h1 className="font-head text-3xl font-bold text-white">No team to review yet</h1>
          <p className="text-slate-400 mt-3">Generate an AI team match first, then come back to compare and accept.</p>
          <Link to="/dashboard/msme" className="btn btn-amber mt-6 inline-flex" data-testid="review-go-dashboard">Go to dashboard <ArrowRight size={16} strokeWidth={ICON} /></Link>
        </GlassCard>
      </main>
    );
  }

  const toggle = (id) => setShortlist((p) => ({ ...p, [id]: !p[id] }));
  const shortlisted = roster.filter((p) => shortlist[p.id]);
  const avgScore = shortlisted.length ? Math.round(shortlisted.reduce((s, p) => s + Number(p.score), 0) / shortlisted.length) : 0;
  const weeks = Number(form.timeline) || 6;
  const projectedCost = shortlisted.reduce((s, p) => s + p.rate, 0) * 5 * weeks;

  const accept = async () => {
    if (shortlisted.length === 0) { toast.error("Shortlist at least one builder", { description: "Keep the members you’d like on the Micro-Agency." }); return; }
    setBusy(true);
    try {
      await fetch(`${API}/accept`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ match_id: match.id, project_title: form.title || "Untitled project", member_ids: shortlisted.map((p) => p.id) }),
      });
      setAccepted(true);
      toast.success("Micro-Agency accepted", { description: `${shortlisted.length} builder${shortlisted.length > 1 ? "s" : ""} notified — outreach starts now.` });
    } catch {
      toast.error("Couldn’t save acceptance", { description: "Please try again." });
    } finally { setBusy(false); }
  };

  return (
    <main className="pt-32 pb-24 content-width" data-testid="team-review-page">
      <button onClick={() => navigate("/dashboard/msme")} className="flex items-center gap-2 text-slate-400 hover:text-amber-500 font-mono text-xs uppercase tracking-widest mb-6 transition-colors" data-testid="review-back-link"><ArrowRight size={14} strokeWidth={ICON} className="rotate-180" /> Back to dashboard</button>
      <div className="flex flex-wrap justify-between gap-6 items-start border-b border-white/10 pb-8 mb-8">
        <div className="max-w-xl">
          <div className="eyebrow mb-3"><Sparkles size={13} strokeWidth={ICON} /> Team review & acceptance</div>
          <h1 className="font-head text-4xl sm:text-5xl font-bold text-white tracking-tight" data-testid="review-project-title">{form.title || "Recommended Micro-Agency"}</h1>
          <p className="text-slate-400 mt-3 leading-relaxed" data-testid="review-project-description">{form.description || "Compare, shortlist, and accept the team recommended for this brief."}</p>
        </div>
        <div className="flex gap-3">
          <GlassCard className="p-4 min-w-[120px]"><span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Budget</span><div className="font-head text-2xl font-bold text-white flex items-center gap-1 mt-1" data-testid="review-budget"><IndianRupee size={16} strokeWidth={ICON} className="text-amber-500" />{form.budget ? Number(form.budget).toLocaleString("en-IN") : "1,50,000"}</div></GlassCard>
          <GlassCard className="p-4 min-w-[110px]"><span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Timeline</span><div className="font-head text-2xl font-bold text-white mt-1" data-testid="review-timeline">{weeks} wks</div></GlassCard>
        </div>
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6 items-start">
        <div className="flex flex-col gap-4">
          {roster.map((p, i) => {
            const active = !!shortlist[p.id];
            return (
              <GlassCard key={p.id} testId={`review-card-${i + 1}`} className={`p-6 transition-opacity ${active ? "" : "opacity-50"}`}>
                <div className="flex items-center gap-4">
                  <img src={p.image} alt={p.name} className="w-12 h-12 rounded-full object-cover border border-white/15" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-white">{p.name} {p.verified && <BadgeCheck size={14} strokeWidth={ICON} className="inline text-amber-500 -mt-0.5" />}</div>
                    <div className="text-xs text-slate-400">{p.role} · {p.location}</div>
                  </div>
                  <button onClick={() => toggle(p.id)} data-testid={`shortlist-toggle-${i + 1}`}
                    className={`btn text-xs !py-2 !px-3 ${active ? "btn-amber" : "btn-glass"}`}><Star size={13} strokeWidth={ICON} className={active ? "fill-current" : ""} />{active ? "Shortlisted" : "Shortlist"}</button>
                </div>
                <p className="text-sm text-slate-400 mt-4 leading-relaxed" data-testid={`review-bio-${i + 1}`}>{p.bio}</p>
                <div className="flex flex-wrap gap-2 mt-4">{p.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                <div className="flex flex-wrap gap-5 mt-4 pt-4 border-t border-white/10 text-xs font-mono text-slate-300">
                  <span className="flex items-center gap-1.5 text-amber-500"><Check size={13} strokeWidth={ICON} />{p.score}% fit</span>
                  <span className="flex items-center gap-1.5"><IndianRupee size={13} strokeWidth={ICON} />{p.rate}/day</span>
                  <span className="flex items-center gap-1.5"><Clock size={13} strokeWidth={ICON} />{p.availability}</span>
                </div>
              </GlassCard>
            );
          })}
        </div>

        <GlassCard elevated className="p-7 sticky top-28" testId="review-summary">
          {!accepted ? (
            <>
              <div className="eyebrow mb-5">Decision panel</div>
              {[["Avg. member fit", `${avgScore}%`, "review-avg-score"], ["Builders shortlisted", `${shortlisted.length} / ${roster.length}`, "review-shortlist-count"], ["Projected engagement cost", `₹${projectedCost.toLocaleString("en-IN")}`, "review-projected-cost"]].map(([l, v, id]) => (
                <div key={id} className="flex justify-between items-baseline py-3.5 border-b border-white/10">
                  <span className="text-sm text-slate-400">{l}</span>
                  <strong className="font-head text-2xl font-bold text-white" data-testid={id}>{v}</strong>
                </div>
              ))}
              <button onClick={accept} disabled={busy} className="btn btn-amber w-full mt-6" data-testid="accept-micro-agency-button"><Check size={16} strokeWidth={ICON} /> Accept Micro-Agency</button>
              <button onClick={() => toast.info("Refreshing your match", { description: "We’re re-scanning the local talent pool for alternatives." })} className="btn btn-glass w-full mt-3" data-testid="request-another-match-button">Request another match</button>
              <p className="text-xs text-slate-500 text-center mt-4 leading-relaxed">Outreach is simulated in this demo workspace.</p>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-2" data-testid="team-accepted-panel">
              <div className="w-14 h-14 mx-auto grid place-items-center rounded-full bg-amber-500/15 text-amber-500 mb-4"><Check size={24} strokeWidth={ICON} /></div>
              <h3 className="font-head text-2xl font-bold text-white">Micro-Agency accepted</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed" data-testid="accepted-summary-text">{shortlisted.length} builder{shortlisted.length > 1 ? "s" : ""} notified. We’ll simulate outreach and kickoff milestones next.</p>
              <Link to="/dashboard/msme" className="btn btn-glass w-full mt-6" data-testid="return-to-dashboard-button">Return to dashboard <ArrowRight size={15} strokeWidth={ICON} /></Link>
            </motion.div>
          )}
        </GlassCard>
      </div>
    </main>
  );
}

/* ---------- Directory page (Students / Trades) ---------- */
function Directory({ type, icon: Icon, eyebrow, title, accent, subtitle, testId }) {
  const navigate = useNavigate();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = () => {
    setLoading(true); setError(false);
    fetch(`${API}/talent?type=${type}`)
      .then((r) => { if (!r.ok) throw new Error("bad response"); return r.json(); })
      .then((d) => { setPeople(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [type]);

  return (
    <main className="pt-32 pb-24 content-width" data-testid={testId}>
      <div className="flex flex-wrap justify-between items-start gap-6 mb-10">
        <div className="max-w-xl">
          <div className="eyebrow mb-3"><Icon size={13} strokeWidth={ICON} /> {eyebrow}</div>
          <h1 className="font-head font-light tracking-tight text-white leading-[0.9]" style={{ fontSize: "clamp(44px,6vw,72px)" }}>{title}<br /><span className="font-extrabold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">{accent}</span></h1>
          <p className="mt-4 text-slate-400 max-w-lg leading-relaxed">{subtitle}</p>
        </div>
        <button onClick={() => navigate("/dashboard/msme")} className="btn btn-amber" data-testid="directory-post-project">Post a project <ArrowRight size={16} strokeWidth={ICON} /></button>
      </div>
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="glass rounded-3xl h-96 animate-pulse" />)}</div>
      ) : error ? (
        <GlassCard elevated className="p-10 text-center max-w-lg mx-auto" testId="directory-error">
          <h2 className="font-head text-2xl font-bold text-white">Couldn’t load talent</h2>
          <p className="text-slate-400 mt-2">Something went wrong reaching the directory.</p>
          <button onClick={load} className="btn btn-amber mt-6 inline-flex" data-testid="directory-retry">Try again <ArrowRight size={16} strokeWidth={ICON} /></button>
        </GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {people.map((p, i) => (
            <TalentCard key={p.id} person={p} testId={`directory-card-${i + 1}`}
              footer={<button onClick={() => toast.success(`Invite sent to ${p.name}`, { description: "They’ll appear in your next AI team match." })} className="btn btn-glass w-full !py-2.5 text-sm" data-testid={`invite-${i + 1}`}>Invite to project <ArrowRight size={14} strokeWidth={ICON} /></button>} />
          ))}
        </div>
      )}
    </main>
  );
}

function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signin");
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const openAuth = (mode = "signin") => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setRoleModalOpen(true);
  };

  return (
    <BrowserRouter>
      <SpatialBackground />
      <div className="bg-vignette" />
      <ConnTrioNav onOpenAuth={openAuth} />
      <Routes>
        <Route path="/" element={<Landing onOpenAuth={openAuth} />} />
        <Route path="/home" element={<UniversalHomeDashboard />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/detail/:id" element={<ResultsDetailPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/dashboard/msme" element={<Dashboard />} />
        <Route path="/dashboard/msme/review" element={<TeamReview />} />
        <Route path="/students" element={<Directory type="student" icon={GraduationCap} testId="student-hub-page" eyebrow="Student innovation hub" title="Sharp minds," accent="ready to build." subtitle="A directory of student engineers, developers, and designers ready to turn constraints into working prototypes." />} />
        <Route path="/trades" element={<Directory type="trade" icon={Wrench} testId="trades-showcase-page" eyebrow="Skilled trades showcase" title="Master craft," accent="on demand." subtitle="Verified fabricators, machinists, electricians, and makers who bring hands-on execution to every build." />} />
      </Routes>
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
      />
      <RoleSelectionModal
        isOpen={roleModalOpen}
        user={currentUser}
        onComplete={() => setRoleModalOpen(false)}
      />
      <Toaster position="bottom-right" theme="dark" />
    </BrowserRouter>
  );
}
export default App;
