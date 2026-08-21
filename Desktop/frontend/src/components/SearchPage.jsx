import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, CheckCircle2, MapPin, IndianRupee, Clock, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { calculateMatchScore } from "@/lib/scoring";

const ICON = 1.6;

// Fallback candidates if database rows are empty
const SEED_PROJECTS = [
  {
    id: "proj-101",
    type: "project",
    title: "Autonomous Drone Chassis & Sensor Array",
    client_name: "AeroTech Dynamics",
    location: "Peenya Industrial Area, Bengaluru",
    budget: "₹1,85,000",
    timeline: "3 Weeks",
    student_skill: "IoT Firmware & RTOS",
    trade_skill: "5-Axis CNC & Composites",
    description: "Engineering a custom carbon fiber frame with integrated LiDAR sensors and ESP32 telemetry node.",
    verified: true,
  },
  {
    id: "proj-102",
    type: "project",
    title: "Smart CNC Mill Tool Wear Edge Monitor",
    client_name: "PrecisionFab Global",
    location: "Peenya Phase II, Bengaluru",
    budget: "₹1,20,000",
    timeline: "2 Weeks",
    student_skill: "TinyML Anomaly Model",
    trade_skill: "Industrial Mill Harness",
    description: "Building an IoT vibration compute monitor to detect tool wear in real time.",
    verified: true,
  },
];

const SEED_STUDENTS = [
  {
    id: "stud-101",
    type: "student",
    title: "Rohan Sharma — Embedded Firmware Lead",
    full_name: "Rohan Sharma",
    university: "VIT Vellore",
    major: "Mechatronics '26",
    location: "Vellore / Remote",
    rate: "₹2,500/day",
    skills: ["Embedded C++", "FreeRTOS", "TinyML Anomaly", "STM32"],
    description: "Specialized in low-latency motor control drivers and TinyML vibration monitoring firmware.",
    verified: true,
  },
  {
    id: "stud-102",
    type: "student",
    title: "Ananya Iyer — Mechatronics & Circuit CAD Lead",
    full_name: "Ananya Iyer",
    university: "IIT Madras",
    major: "Electrical Engineering '25",
    location: "Chennai / Remote",
    rate: "₹3,000/day",
    skills: ["KiCAD", "ROS2", "Robotics", "LiDAR Harness"],
    description: "Custom PCB schematics, ROS2 motor controllers, and sensor telemetry harnesses.",
    verified: true,
  },
];

const SEED_WORKERS = [
  {
    id: "work-101",
    type: "worker",
    title: "Suresh Toolmakers & CNC Fabrication",
    full_name: "Suresh Toolmaker",
    workshop_name: "Suresh Precision CNC Works",
    trade_specialty: "5-Axis CNC Machinist",
    location: "Pune Industrial Estate, Maharashtra",
    rate: "₹3,200/day",
    skills: ["5-Axis CNC Milling", "TIG Welding", "ToolingCAD", "Aluminum Fabrication"],
    description: "Master machinist with 14 years experience fabricating precision aerospace parts and custom enclosures.",
    verified: true,
  },
  {
    id: "work-102",
    type: "worker",
    title: "Peenya Precision Sheet Metal Unit",
    full_name: "Peenya Fabricators",
    workshop_name: "Peenya Machine Works",
    trade_specialty: "Precision Sheet Metal & CNC",
    location: "Peenya, Bengaluru",
    rate: "₹2,800/day",
    skills: ["Sheet Metal Bending", "Powder Coating", "Laser Cutting", "Lathe Turning"],
    description: "Industrial workshop specializing in rapid enclosure prototypes and aluminum CNC frames.",
    verified: true,
  },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [userRole, setUserRole] = useState("student");
  const [userId, setUserId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadUserAndMatch() {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      let role = "student";

      if (user) {
        setUserId(user.id);
        const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
        if (profile?.role) role = profile.role;
      }
      setUserRole(role);

      // Determine candidate pool based on PRD §5.1 user role rules:
      // student searches -> msme projects + workers
      // msme searches -> students + workers
      // worker searches -> msme projects + students
      let candidatePool = [];

      try {
        if (role === "student") {
          const { data: dbProj } = await supabase.from("projects").select("*");
          const { data: dbWork } = await supabase.from("worker_profiles").select("*");
          candidatePool = [
            ...(dbProj || SEED_PROJECTS).map((p) => ({ ...p, type: "project" })),
            ...(dbWork || SEED_WORKERS).map((w) => ({ ...w, type: "worker", title: w.full_name || w.workshop_name })),
          ];
        } else if (role === "msme") {
          const { data: dbStud } = await supabase.from("student_profiles").select("*");
          const { data: dbWork } = await supabase.from("worker_profiles").select("*");
          candidatePool = [
            ...(dbStud || SEED_STUDENTS).map((s) => ({ ...s, type: "student", title: s.full_name })),
            ...(dbWork || SEED_WORKERS).map((w) => ({ ...w, type: "worker", title: w.full_name || w.workshop_name })),
          ];
        } else {
          const { data: dbProj } = await supabase.from("projects").select("*");
          const { data: dbStud } = await supabase.from("student_profiles").select("*");
          candidatePool = [
            ...(dbProj || SEED_PROJECTS).map((p) => ({ ...p, type: "project" })),
            ...(dbStud || SEED_STUDENTS).map((s) => ({ ...s, type: "student", title: s.full_name })),
          ];
        }
      } catch (err) {
        console.warn("[Search DB fetch notice, using seed pool]:", err.message);
        if (role === "student") candidatePool = [...SEED_PROJECTS, ...SEED_WORKERS];
        else if (role === "msme") candidatePool = [...SEED_STUDENTS, ...SEED_WORKERS];
        else candidatePool = [...SEED_PROJECTS, ...SEED_STUDENTS];
      }

      // Calculate score for each candidate using shared scoring function
      const scoredResults = candidatePool.map((candidate) => {
        const { score, breakdown } = calculateMatchScore(query || "hardware iot cnc", candidate, candidate.type);
        return {
          ...candidate,
          matchScoreNum: score,
          matchScoreStr: `${score}%`,
          scoreBreakdown: breakdown,
        };
      });

      // Sort descending by calculated score
      scoredResults.sort((a, b) => b.matchScoreNum - a.matchScoreNum);
      setResults(scoredResults);

      // Persist matches to `matches` database table per PRD schema
      if (user?.id && scoredResults.length > 0) {
        try {
          const topMatches = scoredResults.slice(0, 5).map((m) => ({
            searcher_id: user.id,
            target_id: m.id || `target_${Date.now()}`,
            target_type: m.type,
            score: m.matchScoreNum,
            score_breakdown: m.scoreBreakdown,
            query_text: query || "all",
          }));
          await supabase.from("matches").insert(topMatches);
        } catch (insertErr) {
          console.warn("[Matches DB Insert Notice]:", insertErr.message);
        }
      }

      setLoading(false);
    }

    loadUserAndMatch();
  }, [query]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
  };

  const filteredResults = filterType === "all" ? results : results.filter((r) => r.type === filterType);

  return (
    <main className="pt-28 pb-20 content-width" data-testid="search-page">
      {/* Header & Natural-Language Search */}
      <div className="mb-8 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold tracking-wider uppercase mb-2 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
          <Sparkles size={14} strokeWidth={ICON} /> PRD §5.1 Neural Rule-Based Engine
        </div>
        <h1 className="font-head text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-2">
          Matched Opportunity Search
        </h1>
        <p className="text-slate-400 text-sm sm:text-base">
          Role Candidate Pool Active: <span className="text-amber-400 font-mono font-semibold uppercase">{userRole}</span> (Ranked by keyword 0.5 + skills 0.3 + similarity 0.2)
        </p>

        <form onSubmit={handleSearchSubmit} className="mt-6 flex gap-3" data-testid="search-page-form">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 text-slate-400" size={18} strokeWidth={ICON} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Query CNC, IoT, drone, firmware, peenya, RTOS..."
              className="w-full bg-slate-900 border border-white/15 rounded-2xl text-white pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-amber-500/50"
              data-testid="search-page-input"
            />
          </div>
          <button
            type="submit"
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold px-6 py-3 rounded-2xl text-sm hover:brightness-110 transition shadow-lg"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6" data-testid="search-filter-tabs">
        {[
          { id: "all", label: "All Ranked Results" },
          { id: "project", label: "Projects" },
          { id: "student", label: "Student Innovators" },
          { id: "worker", label: "Skilled Fabricators" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterType(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-medium transition ${
              filterType === tab.id
                ? "bg-amber-500 text-slate-950 font-bold shadow-md"
                : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Results List Area */}
      {loading ? (
        <div className="space-y-4 max-w-4xl">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-950/60 border border-white/10 rounded-3xl h-40 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl" data-testid="search-results-list">
          {filteredResults.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => navigate(`/detail/${item.id}`, { state: { item } })}
              data-testid={`search-result-card-${item.id}`}
              className="bg-slate-950/80 backdrop-blur-xl border border-white/10 hover:border-amber-500/40 rounded-3xl p-6 cursor-pointer transition-all hover:shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex flex-col md:flex-row justify-between gap-6"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono font-semibold">
                    ✨ {item.matchScoreStr} AI Match
                  </span>
                  <span className="text-xs text-slate-400 font-mono capitalize">
                    {item.type} {item.university ? `• ${item.university}` : ""}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <CheckCircle2 size={11} /> Verified
                  </span>
                </div>

                <h3 className="font-head text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-4">{item.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-slate-500" /> {item.location || "Bengaluru / Peenya Hub"}
                  </span>
                  {item.budget && (
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <IndianRupee size={13} /> {item.budget} Escrow
                    </span>
                  )}
                  {item.rate && (
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <IndianRupee size={13} /> {item.rate}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button className="bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-2 border border-white/10">
                  Inspect Score <ArrowRight size={15} strokeWidth={ICON} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}
