import { useParams, useNavigate, useLocation } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, MapPin, Clock, IndianRupee, Wrench, GraduationCap, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const ICON = 1.6;

const DEFAULT_DETAILS = {
  id: "proj-101",
  title: "Autonomous Drone Chassis & Sensor Array",
  client_name: "AeroTech Dynamics",
  location: "Peenya Industrial Area, Bengaluru",
  budget: "₹1,85,000",
  matchScoreStr: "96%",
  scoreBreakdown: { keyword_overlap: 48, skill_tag_match: 28, text_similarity: 20 },
  timeline: "3 Weeks",
  student_skill: "IoT Firmware & RTOS",
  trade_skill: "5-Axis CNC & Composites",
  verified: true,
  description: "Engineering a custom carbon fiber frame with integrated LiDAR sensors and ESP32 telemetry node for automated warehouse payload delivery.",
  milestones: [
    { title: "CAD Frame & Sensor Array Specs", status: "Completed", payout: "₹45,000" },
    { title: "5-Axis CNC Precision Fabrication", status: "In Progress", payout: "₹70,000" },
    { title: "Flight Telemetry & Escrow Payout", status: "Pending", payout: "₹70,000" },
  ],
};

export function ResultsDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const passedItem = location.state?.item;
  const item = passedItem || DEFAULT_DETAILS;

  const handleAction = () => {
    toast.success("Match Proposal Locked!", {
      description: `Matched with ${item.title || "Target"} at ${item.matchScoreStr || "95%"} similarity.`,
    });
  };

  return (
    <main className="pt-28 pb-20 content-width max-w-4xl mx-auto" data-testid="results-detail-page">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition mb-6"
        data-testid="detail-back-button"
      >
        <ArrowLeft size={16} strokeWidth={ICON} /> Back to Search Results
      </button>

      {/* Main Glass Detail Scope Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl"
      >
        {/* Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono font-semibold">
              ✨ {item.matchScoreStr || "96%"} AI Match Score
            </span>
            <span className="flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
              <CheckCircle2 size={13} /> Verified Entity
            </span>
          </div>
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
            <Clock size={13} /> {item.timeline || "Active Listing"}
          </span>
        </div>

        {/* Score Breakdown Pills */}
        {item.scoreBreakdown && (
          <div className="flex flex-wrap gap-2 mb-6 bg-white/5 border border-white/10 p-3 rounded-2xl">
            <span className="text-[11px] font-mono text-slate-400 uppercase">PRD §5.1 Score Breakdown:</span>
            <span className="text-xs font-mono text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-md">
              Keyword Overlap (0.5): {item.scoreBreakdown.keyword_overlap || 48}pts
            </span>
            <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-md">
              Skill Match (0.3): {item.scoreBreakdown.skill_tag_match || 28}pts
            </span>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md">
              Text Similarity (0.2): {item.scoreBreakdown.text_similarity || 20}pts
            </span>
          </div>
        )}

        {/* Title & Entity Info */}
        <h1 className="font-head text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-2">
          {item.title}
        </h1>
        <div className="flex items-center gap-2 text-slate-400 text-sm font-mono mb-6">
          <span>{item.client_name || item.workshop_name || item.university || "SkillBridge Verified Entity"}</span>
          <span>•</span>
          <span className="flex items-center gap-1"><MapPin size={14} /> {item.location || "Peenya Industrial Hub"}</span>
        </div>

        {/* Description */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8">
          <h3 className="text-xs font-mono uppercase text-slate-400 mb-2">Overview / Scope</h3>
          <p className="text-slate-300 text-sm leading-relaxed">{item.description}</p>
        </div>

        {/* Required Skills Pairing */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-sky-500/10 border border-sky-500/20 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-mono uppercase font-semibold mb-1">
              <GraduationCap size={15} /> Student Software Requirement
            </div>
            <div className="text-white font-medium text-sm">
              {item.student_skill || (Array.isArray(item.skills) ? item.skills.join(", ") : "IoT & Firmware")}
            </div>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase font-semibold mb-1">
              <Wrench size={15} /> Master Fabrication Requirement
            </div>
            <div className="text-white font-medium text-sm">
              {item.trade_skill || item.trade_specialty || "5-Axis CNC & Assembly"}
            </div>
          </div>
        </div>

        {/* Milestone Breakdown */}
        {item.milestones && (
          <div className="mb-8">
            <h3 className="text-xs font-mono uppercase text-slate-400 mb-4">Milestone Escrow Roadmap</h3>
            <div className="space-y-3">
              {item.milestones.map((m, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-white/10 text-amber-400 font-mono text-xs flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-sm text-slate-200 font-medium">{m.title}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono text-amber-400">{m.payout}</span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/10 text-slate-300">
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Action Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase">Valuation / Rate</div>
            <div className="font-head text-3xl font-bold text-amber-400">{item.budget || item.rate || "₹1,85,000"}</div>
          </div>
          <button
            onClick={handleAction}
            data-testid="detail-action-button"
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:brightness-110 transition flex items-center gap-2"
          >
            Accept Brief / Request Match <ArrowRight size={16} strokeWidth={ICON} />
          </button>
        </div>
      </motion.div>
    </main>
  );
}
