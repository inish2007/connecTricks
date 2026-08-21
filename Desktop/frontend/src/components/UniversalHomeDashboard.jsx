import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Sparkles, ArrowRight, Briefcase, Wrench, GraduationCap, ShieldCheck, Activity, Brain, Target, BookOpen, ExternalLink, CheckCircle2, Circle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { generateJobRecommendationsAndPath } from "@/lib/pathAdvisor";
import { toast } from "sonner";

const ICON = 1.6;

export function UniversalHomeDashboard() {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState("student");
  const [userProfile, setUserProfile] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userId, setUserId] = useState(null);

  // Phase 6 Advisor States
  const [targetJob, setTargetJob] = useState("");
  const [loadingPath, setLoadingPath] = useState(false);
  const [advisorData, setAdvisorData] = useState(null);

  useEffect(() => {
    async function loadUserAndPath() {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (user) {
        setUserId(user.id);
        const { data: profile } = await supabase.from("users").select("role, email").eq("id", user.id).single();
        const activeRole = profile?.role || "student";
        setUserRole(activeRole);
        setUserProfile(profile || { role: activeRole, email: user.email });

        // Load existing path advisor records exclusively for student or worker roles
        if (activeRole === "student" || activeRole === "worker") {
          const { data: pathRecord } = await supabase
            .from("skillbridge_paths")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (pathRecord) {
            setTargetJob(pathRecord.target_job || "");
            const courses = pathRecord.course_list || pathRecord.learning_path || [];
            setAdvisorData({
              recommended_jobs: pathRecord.recommended_jobs || [],
              course_list: courses,
            });
          }
        }
      }
    }
    loadUserAndPath();
  }, [userRole]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleAdvisorSubmit = async (e) => {
    e.preventDefault();
    if (!targetJob.trim()) {
      toast.error("Please specify your target technical role.");
      return;
    }

    setLoadingPath(true);
    toast.info("Generating Custom Learning Path...", {
      description: "Analyzing skill gap & compiling industry courses roadmap.",
    });

    try {
      let existingSkills = [];

      // 1. Extract existing skills based on active role
      if (userId) {
        if (userRole === "student") {
          const { data: studProfile } = await supabase
            .from("student_profiles")
            .select("skills, extracted_skills")
            .eq("user_id", userId)
            .maybeSingle();

          if (studProfile) {
            existingSkills = [
              ...(studProfile.skills || []),
              ...(studProfile.extracted_skills || [])
            ];
          }
        } else if (userRole === "worker") {
          const { data: workerProfile } = await supabase
            .from("worker_profiles")
            .select("skills, trade_specialty")
            .eq("user_id", userId)
            .maybeSingle();

          if (workerProfile) {
            existingSkills = [
              ...(workerProfile.skills || []),
              workerProfile.trade_specialty,
            ].filter(Boolean);
          }
        }
      }

      // 2. Call AI Path Advisor with targetJob and validated skills
      const result = await generateJobRecommendationsAndPath(targetJob, existingSkills, userRole);

      // 3. Write structured, validated JSON to skillbridge_paths table
      if (userId) {
        const { error: dbErr } = await supabase.from("skillbridge_paths").insert({
          user_id: userId,
          target_job: targetJob,
          recommended_jobs: result.recommended_jobs,
          course_list: result.course_list,
        });

        if (dbErr) {
          console.warn("[skillbridge_paths DB Insert Notice]:", dbErr.message);
        }
      }

      setAdvisorData(result);
      toast.success("SkillBridge Path Generated!", {
        description: "Your custom learning roadmap & matching opportunities are ready below.",
      });
    } catch (err) {
      toast.error("Generation Failed", { description: err.message || "Could not generate path." });
    } finally {
      setLoadingPath(false);
    }
  };

  const toggleCourseProgress = (index) => {
    if (!advisorData || !advisorData.course_list) return;
    const updatedCourses = [...advisorData.course_list];
    updatedCourses[index].completed = !updatedCourses[index].completed;
    setAdvisorData({
      ...advisorData,
      course_list: updatedCourses,
    });
    toast.success(
      updatedCourses[index].completed ? "Module Marked Complete!" : "Module Re-opened",
      { description: updatedCourses[index].title }
    );
  };

  const getGreeting = () => {
    if (userRole === "student") {
      return {
        title: "Welcome back, Student Innovator!",
        subtitle: "Find industrial hardware challenges, micro-agency gigs, and trade partners to co-build prototypes.",
        badge: "Student Innovation Hub",
        icon: GraduationCap,
        quickAction: "Explore Hardware Gigs",
      };
    } else if (userRole === "worker") {
      return {
        title: "Welcome back, Master Craftsman!",
        subtitle: "Discover high-margin hardware integration briefs and pair with firmware engineering leads.",
        badge: "Skilled Trades Showcase",
        icon: Wrench,
        quickAction: "View Open Briefs",
      };
    } else {
      return {
        title: "Welcome back, Enterprise Founder!",
        subtitle: "Assemble high-velocity micro-agencies of student engineers and master machinists under escrow protection.",
        badge: "MSME Command Center",
        icon: Briefcase,
        quickAction: "Post New Brief",
      };
    }
  };

  const greeting = getGreeting();
  const Icon = greeting.icon;

  // Strict Role Guard: Only 'student' and 'worker' roles can see the SkillBridge Path Feature.
  // MSME users must NOT see this interface.
  const isCandidateRole = userRole === "student" || userRole === "worker";

  return (
    <main className="pt-28 pb-20 content-width" data-testid="universal-home-dashboard">
      {/* Hero Welcome Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-12 mb-10 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold tracking-wider uppercase mb-4 bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-500/20">
          <Icon size={14} strokeWidth={ICON} /> {greeting.badge}
        </div>

        <h1 className="font-head text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-3xl">
          {greeting.title}
        </h1>
        <p className="text-slate-400 text-base sm:text-lg mt-3 max-w-2xl leading-relaxed">
          {greeting.subtitle}
        </p>

        {/* Role-Agnostic Natural-Language Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-8 max-w-3xl" data-testid="dashboard-search-form">
          <div className="relative flex items-center">
            <Search className="absolute left-5 text-slate-400" size={20} strokeWidth={ICON} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search with natural language e.g. '5-axis CNC machinist in Peenya for drone frame' or 'IoT firmware lead'..."
              className="w-full bg-slate-900/90 border border-white/15 rounded-2xl text-white pl-14 pr-36 py-4 text-sm sm:text-base focus:outline-none focus:border-amber-500/50 shadow-inner"
              data-testid="dashboard-search-input"
            />
            <button
              type="submit"
              data-testid="dashboard-search-button"
              className="absolute right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm hover:brightness-110 transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
            >
              Search <ArrowRight size={15} strokeWidth={ICON} />
            </button>
          </div>
        </form>
      </motion.div>

      {/* ========================================================================= */}
      {/* ACCESS CONTROL & ROLE GUARD: SkillBridge Path Feature                     */}
      {/* EXCLUSIVELY rendered for 'student' or 'worker'. MSME users NEVER see this. */}
      {/* ========================================================================= */}
      {isCandidateRole && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-950/85 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 mb-10 shadow-2xl relative overflow-hidden"
          data-testid="skillbridge-path-container"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs font-semibold tracking-wider uppercase mb-2">
            <Brain size={16} strokeWidth={ICON} /> SkillBridge AI Path Advisor (PRD §5.3)
          </div>
          <h2 className="font-head text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
            🚀 Build Your SkillBridge Learning Path
          </h2>
          <p className="text-sm text-slate-400 mb-6 max-w-2xl leading-relaxed">
            Define your target career role or technical specialty to generate matched industry project types and an ordered learning roadmap.
          </p>

          {/* Target Job Prompt Form */}
          <form onSubmit={handleAdvisorSubmit} className="flex flex-col sm:flex-row gap-3 mb-8" data-testid="path-advisor-form">
            <div className="relative flex-1">
              <input
                type="text"
                required
                value={targetJob}
                onChange={(e) => setTargetJob(e.target.value)}
                placeholder={
                  userRole === "worker"
                    ? "e.g. 5-Axis CNC Precision Machinist, Master Toolmaker & Fixture Designer"
                    : "e.g. Embedded IoT Engineer, Robotics Perception Specialist, TinyML Firmware Architect"
                }
                className="w-full bg-slate-900/90 border border-white/15 rounded-2xl text-white px-5 py-4 text-sm focus:outline-none focus:border-sky-500/50 shadow-inner"
                data-testid="target-job-input"
              />
            </div>
            <button
              type="submit"
              disabled={loadingPath}
              data-testid="advisor-submit-button"
              className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold px-7 py-4 rounded-2xl text-sm transition shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
              {loadingPath ? (
                <>
                  <span className="spinner" /> Synthesizing Path...
                </>
              ) : (
                <>
                  <Sparkles size={16} strokeWidth={ICON} /> Generate Custom Learning Path
                </>
              )}
            </button>
          </form>

          {/* Rendered SkillBridge Path & Recommendations */}
          {advisorData && (
            <div className="grid lg:grid-cols-2 gap-8 pt-8 border-t border-white/10" data-testid="advisor-results">
              {/* Task A: Recommended Industry Job / Project Opportunities */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2 tracking-wider font-semibold">
                    <Target size={15} className="text-sky-400" /> Matched Industry Project Types
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500">
                    {advisorData.recommended_jobs?.length || 0} Matches Found
                  </span>
                </div>

                <div className="space-y-3.5">
                  {advisorData.recommended_jobs?.map((job, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white/[0.04] border border-white/10 hover:border-sky-500/40 rounded-2xl p-4.5 transition flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-bold text-white leading-snug">{job.title}</h4>
                          <span className="text-xs text-sky-400 font-mono mt-0.5 inline-block">
                            Type: {job.projectType}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 font-bold shrink-0">
                          {job.fitScore} Fit
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{job.rationale}</p>
                      <div className="text-[10px] font-mono uppercase text-slate-500">
                        Market Demand: <span className="text-slate-300 font-semibold">{job.demand}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Task B: Interactive Ordered Learning Roadmap with Progress Checkpoints */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2 tracking-wider font-semibold">
                    <BookOpen size={15} className="text-sky-400" /> Ordered Learning Roadmap (Modules)
                  </h3>
                  <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                    {advisorData.course_list?.filter((c) => c.completed).length || 0} /{" "}
                    {advisorData.course_list?.length || 0} Completed
                  </span>
                </div>

                <div className="space-y-3.5">
                  {advisorData.course_list?.map((course, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className={`rounded-2xl p-4.5 border transition-all flex items-start gap-4 ${
                        course.completed
                          ? "bg-emerald-950/20 border-emerald-500/30"
                          : "bg-white/[0.04] border-white/10 hover:border-white/20"
                      }`}
                    >
                      {/* Checkpoint Toggle Button */}
                      <button
                        type="button"
                        onClick={() => toggleCourseProgress(idx)}
                        aria-label={`Toggle progress for ${course.title}`}
                        className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-400 transition"
                      >
                        {course.completed ? (
                          <CheckCircle2 size={20} className="text-emerald-400 fill-emerald-500/20" />
                        ) : (
                          <Circle size={20} strokeWidth={ICON} />
                        )}
                      </button>

                      {/* Course / Module Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/10 text-sky-400 font-bold">
                            Step 0{course.step}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">⏱️ {course.estimated_hours}</span>
                        </div>
                        <h4
                          className={`text-sm font-bold leading-snug mb-1 ${
                            course.completed ? "text-emerald-300 line-through" : "text-white"
                          }`}
                        >
                          {course.title}
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed mb-2.5">{course.description}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs font-mono">
                          <span className="text-slate-400 truncate max-w-[200px]">{course.platform}</span>
                          <a
                            href={course.link}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sky-400 hover:text-sky-300 font-medium inline-flex items-center gap-1 hover:underline"
                          >
                            Course Link <ExternalLink size={12} strokeWidth={ICON} />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Overview Metrics & Quick Actions Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-slate-950/60 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Matched Micro-Agencies</span>
            <Activity size={18} className="text-amber-500" strokeWidth={ICON} />
          </div>
          <div className="font-head text-4xl font-bold text-white">12 Active</div>
          <p className="text-xs text-slate-500 mt-2">AI Rule-based scoring live across peenya & vit hubs</p>
        </div>

        <div className="bg-slate-950/60 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Escrow Protected</span>
            <ShieldCheck size={18} className="text-emerald-400" strokeWidth={ICON} />
          </div>
          <div className="font-head text-4xl font-bold text-emerald-400">₹4,85,000</div>
          <p className="text-xs text-slate-500 mt-2">0% platform fee on initial project locks</p>
        </div>

        <div className="bg-slate-950/60 border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-1">Quick Action</div>
            <div className="font-head text-2xl font-bold text-white">{greeting.quickAction}</div>
          </div>
          <button
            onClick={() => navigate("/search")}
            className="mt-4 w-full bg-white/10 hover:bg-white/15 text-white font-medium py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 border border-white/10"
            data-testid="explore-search-button"
          >
            Launch Search Hub <ArrowRight size={15} strokeWidth={ICON} />
          </button>
        </div>
      </div>
    </main>
  );
}
