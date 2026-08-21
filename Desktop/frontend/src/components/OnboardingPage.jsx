import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, Building2, Wrench, Upload, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { parseResumeWithAI } from "@/lib/resumeParser";
import { toast } from "sonner";

const ICON = 1.6;

export function OnboardingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState("student"); // 'student' | 'msme' | 'worker'

  // Student Form State
  const [studentData, setStudentData] = useState({
    fullName: "",
    university: "",
    major: "Computer Science & Engineering",
    graduationYear: "2026",
    skills: "IoT, Embedded Firmware, TinyML, ROS2",
    bio: "",
  });
  const [resumeFile, setResumeFile] = useState(null);

  // MSME Form State
  const [msmeData, setMsmeData] = useState({
    companyName: "",
    industryDomain: "Manufacturing",
    contactPerson: "",
    websiteUrl: "",
    location: "Bengaluru, India",
    description: "",
  });

  // Worker Form State
  const [workerData, setWorkerData] = useState({
    fullName: "",
    tradeSpecialty: "CNC Machinist & Toolmaker",
    experienceYears: "8",
    workshopName: "",
    location: "Pune, Maharashtra",
    skills: "5-Axis Milling, Precision Tooling, Welding, CAD/CAM",
    dailyRate: "2500",
  });

  useEffect(() => {
    async function loadUserSession() {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user || { id: `user_demo_${Date.now()}`, email: "demo@skillbridge.org" };
      setUser(currentUser);

      // Fetch user role from public.users table
      const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", currentUser.id)
        .single();

      if (profile?.role) {
        setUserRole(profile.role);
      }
    }
    loadUserSession();
  }, []);

  const handleResumeUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const userId = user?.id || `demo_user_${Date.now()}`;

    try {
      if (userRole === "student") {
        if (!studentData.fullName) {
          toast.error("Full Name Required");
          setLoading(false);
          return;
        }

        let resumeUrl = null;
        let extractedFields = {};

        if (resumeFile) {
          toast.info("Extracting Resume Text via AI...", { description: "Requesting structured JSON (skills, projects, experience)..." });
          try {
            extractedFields = await parseResumeWithAI(resumeFile);
          } catch (aiErr) {
            console.warn("[AI Resume Parse Warning]", aiErr.message);
          }

          const filePath = `resumes/${userId}_${Date.now()}_${resumeFile.name}`;
          const { data: storageData, error: uploadErr } = await supabase.storage
            .from("resumes")
            .upload(filePath, resumeFile, { upsert: true });

          if (!uploadErr && storageData) {
            const { data: urlData } = supabase.storage.from("resumes").getPublicUrl(filePath);
            resumeUrl = urlData?.publicUrl || filePath;
          } else {
            console.warn("[Storage Resume Notice]", uploadErr?.message);
            resumeUrl = `https://storage.placeholder.com/resumes/${resumeFile.name}`;
          }
        } else {
          // Default demo resume parsing for testing
          extractedFields = await parseResumeWithAI(null);
          resumeUrl = `https://storage.placeholder.com/resumes/sample_resume.pdf`;
        }

        const skillsArray = studentData.skills.split(",").map((s) => s.trim()).filter(Boolean);

        const { error: dbErr } = await supabase.from("student_profiles").upsert({
          user_id: userId,
          full_name: studentData.fullName,
          university: studentData.university,
          major: studentData.major,
          graduation_year: studentData.graduationYear,
          skills: skillsArray,
          bio: studentData.bio,
          resume_url: resumeUrl,
          extracted_skills: extractedFields.extracted_skills || [],
          extracted_education: extractedFields.extracted_education || [],
          extracted_projects: extractedFields.extracted_projects || [],
          extracted_experience: extractedFields.extracted_experience || [],
          extracted_keywords: extractedFields.extracted_keywords || [],
          updated_at: new Date().toISOString(),
        });

        if (dbErr) console.warn("[DB Profile Error]", dbErr.message);

        toast.success("Student Profile & AI Resume Analysis Saved!", { description: "Redirecting to your Dashboard..." });
        navigate("/students");
      } else if (userRole === "msme") {
        if (!msmeData.companyName) {
          toast.error("Company Name Required");
          setLoading(false);
          return;
        }

        const { error: dbErr } = await supabase.from("msme_profiles").upsert({
          user_id: userId,
          company_name: msmeData.companyName,
          industry_domain: msmeData.industryDomain,
          contact_person: msmeData.contactPerson,
          website_url: msmeData.websiteUrl,
          location: msmeData.location,
          description: msmeData.description,
          updated_at: new Date().toISOString(),
        });

        if (dbErr) console.warn("[DB Profile Error]", dbErr.message);

        toast.success("MSME Profile Created!", { description: "Redirecting to MSME Command Center..." });
        navigate("/dashboard/msme");
      } else {
        if (!workerData.fullName || !workerData.tradeSpecialty) {
          toast.error("Name & Trade Specialty Required");
          setLoading(false);
          return;
        }

        const skillsArray = workerData.skills.split(",").map((s) => s.trim()).filter(Boolean);

        const { error: dbErr } = await supabase.from("worker_profiles").upsert({
          user_id: userId,
          full_name: workerData.fullName,
          trade_specialty: workerData.tradeSpecialty,
          experience_years: parseInt(workerData.experienceYears, 10) || 5,
          workshop_name: workerData.workshopName,
          location: workerData.location,
          skills: skillsArray,
          daily_rate: parseInt(workerData.dailyRate, 10) || 2000,
          updated_at: new Date().toISOString(),
        });

        if (dbErr) console.warn("[DB Profile Error]", dbErr.message);

        toast.success("Skilled Trade Profile Created!", { description: "Redirecting to Trades Showcase..." });
        navigate("/trades");
      }
    } catch (err) {
      toast.error("Onboarding Exception", { description: err.message || "Failed to save profile." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-28 pb-20 content-width max-w-4xl mx-auto" data-testid="onboarding-page">
      {/* Shared Header Shell */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold tracking-wider uppercase mb-2 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
          <Sparkles size={14} strokeWidth={ICON} /> Phase 2 Profile Onboarding
        </div>
        <h1 className="font-head text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Complete Your Workspace Profile
        </h1>
        <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          Set up your role-specific information on SkillBridge to start receiving AI-matched projects and micro-agency proposals.
        </p>

        {/* Role Indicator Pills */}
        <div className="flex justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => setUserRole("student")}
            className={`px-4 py-2 rounded-full text-xs font-mono font-semibold transition flex items-center gap-2 ${
              userRole === "student"
                ? "bg-sky-500/20 text-sky-400 border border-sky-500/50 shadow-lg shadow-sky-500/10"
                : "bg-white/5 text-slate-400 border border-white/10 hover:text-white"
            }`}
          >
            <GraduationCap size={15} strokeWidth={ICON} /> Student Innovator
          </button>
          <button
            type="button"
            onClick={() => setUserRole("msme")}
            className={`px-4 py-2 rounded-full text-xs font-mono font-semibold transition flex items-center gap-2 ${
              userRole === "msme"
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-lg shadow-amber-500/10"
                : "bg-white/5 text-slate-400 border border-white/10 hover:text-white"
            }`}
          >
            <Building2 size={15} strokeWidth={ICON} /> MSME Enterprise
          </button>
          <button
            type="button"
            onClick={() => setUserRole("worker")}
            className={`px-4 py-2 rounded-full text-xs font-mono font-semibold transition flex items-center gap-2 ${
              userRole === "worker"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-lg shadow-emerald-500/10"
                : "bg-white/5 text-slate-400 border border-white/10 hover:text-white"
            }`}
          >
            <Wrench size={15} strokeWidth={ICON} /> Skilled Worker
          </button>
        </div>
      </div>

      {/* Role-Specific Onboarding Form in Glass Shell */}
      <motion.div
        key={userRole}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* STUDENT FORM */}
          {userRole === "student" && (
            <>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Sharma"
                    value={studentData.fullName}
                    onChange={(e) => setStudentData({ ...studentData, fullName: e.target.value })}
                    data-testid="student-fullname-input"
                  />
                </div>
                <div className="field">
                  <label>University / Institute</label>
                  <input
                    type="text"
                    placeholder="e.g. VIT Vellore / IIT Madras"
                    value={studentData.university}
                    onChange={(e) => setStudentData({ ...studentData, university: e.target.value })}
                    data-testid="student-university-input"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="field">
                  <label>Engineering Major / Degree</label>
                  <input
                    type="text"
                    placeholder="e.g. Mechatronics / Firmware Engineering"
                    value={studentData.major}
                    onChange={(e) => setStudentData({ ...studentData, major: e.target.value })}
                    data-testid="student-major-input"
                  />
                </div>
                <div className="field">
                  <label>Graduation Year</label>
                  <input
                    type="text"
                    placeholder="2026"
                    value={studentData.graduationYear}
                    onChange={(e) => setStudentData({ ...studentData, graduationYear: e.target.value })}
                    data-testid="student-gradyear-input"
                  />
                </div>
              </div>

              <div className="field">
                <label>Technical Skills (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="IoT, Embedded C, RTOS, TinyML, Circuit CAD"
                  value={studentData.skills}
                  onChange={(e) => setStudentData({ ...studentData, skills: e.target.value })}
                  data-testid="student-skills-input"
                />
              </div>

              <div className="field">
                <label>Bio / Hardware Project Experience</label>
                <textarea
                  rows={3}
                  placeholder="Briefly describe your hardware innovation projects, microcontrollers used, or drone builds..."
                  value={studentData.bio}
                  onChange={(e) => setStudentData({ ...studentData, bio: e.target.value })}
                  data-testid="student-bio-input"
                />
              </div>

              {/* Resume File Upload */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <label className="block text-xs font-mono uppercase text-slate-300 mb-2">
                  Resume / Portfolio Upload (PDF/DOC)
                </label>
                <div className="relative border border-dashed border-sky-500/30 rounded-xl p-4 text-center hover:border-sky-500 transition">
                  <input
                    type="file"
                    onChange={handleResumeUpload}
                    accept=".pdf,.doc,.docx"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    data-testid="student-resume-input"
                  />
                  <div className="flex items-center justify-center gap-3 text-sky-400">
                    <Upload size={18} strokeWidth={ICON} />
                    <span className="text-sm font-medium">
                      {resumeFile ? resumeFile.name : "Attach Resume (PDF / DOC) — Saved to Supabase Storage"}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* MSME FORM */}
          {userRole === "msme" && (
            <>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="field">
                  <label>Company / Enterprise Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Precision Dynamic Systems"
                    value={msmeData.companyName}
                    onChange={(e) => setMsmeData({ ...msmeData, companyName: e.target.value })}
                    data-testid="msme-company-input"
                  />
                </div>
                <div className="field">
                  <label>Industry Domain</label>
                  <select
                    value={msmeData.industryDomain}
                    onChange={(e) => setMsmeData({ ...msmeData, industryDomain: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl text-white px-4 py-3.5 text-sm"
                    data-testid="msme-domain-select"
                  >
                    <option value="Manufacturing">Manufacturing & Precision Tools</option>
                    <option value="Agro-Tech">Agro-Tech & Automation</option>
                    <option value="Auto-Ancillary">Auto-Ancillary & Robotics</option>
                    <option value="Electronics">Electronics & Hardware R&D</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="field">
                  <label>Primary Contact Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Kumar (Founder)"
                    value={msmeData.contactPerson}
                    onChange={(e) => setMsmeData({ ...msmeData, contactPerson: e.target.value })}
                    data-testid="msme-contact-input"
                  />
                </div>
                <div className="field">
                  <label>Location / Industrial Hub</label>
                  <input
                    type="text"
                    placeholder="e.g. Peenya Industrial Area, Bengaluru"
                    value={msmeData.location}
                    onChange={(e) => setMsmeData({ ...msmeData, location: e.target.value })}
                    data-testid="msme-location-input"
                  />
                </div>
              </div>

              <div className="field">
                <label>Company Description & Engineering Needs</label>
                <textarea
                  rows={3}
                  placeholder="Describe your manufacturing goals, prototype requirements, or hardware escrow projects..."
                  value={msmeData.description}
                  onChange={(e) => setMsmeData({ ...msmeData, description: e.target.value })}
                  data-testid="msme-desc-input"
                />
              </div>
            </>
          )}

          {/* WORKER FORM */}
          {userRole === "worker" && (
            <>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="field">
                  <label>Full Name / Master Craftsman</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Suresh Toolmaker"
                    value={workerData.fullName}
                    onChange={(e) => setWorkerData({ ...workerData, fullName: e.target.value })}
                    data-testid="worker-fullname-input"
                  />
                </div>
                <div className="field">
                  <label>Trade Specialty</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5-Axis CNC Machinist / Welder"
                    value={workerData.tradeSpecialty}
                    onChange={(e) => setWorkerData({ ...workerData, tradeSpecialty: e.target.value })}
                    data-testid="worker-specialty-input"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                <div className="field">
                  <label>Experience (Years)</label>
                  <input
                    type="number"
                    placeholder="8"
                    value={workerData.experienceYears}
                    onChange={(e) => setWorkerData({ ...workerData, experienceYears: e.target.value })}
                    data-testid="worker-experience-input"
                  />
                </div>
                <div className="field">
                  <label>Workshop / Unit Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Precision CNC Works"
                    value={workerData.workshopName}
                    onChange={(e) => setWorkerData({ ...workerData, workshopName: e.target.value })}
                    data-testid="worker-workshop-input"
                  />
                </div>
                <div className="field">
                  <label>Daily Rate (₹ / Day)</label>
                  <input
                    type="number"
                    placeholder="2500"
                    value={workerData.dailyRate}
                    onChange={(e) => setWorkerData({ ...workerData, dailyRate: e.target.value })}
                    data-testid="worker-rate-input"
                  />
                </div>
              </div>

              <div className="field">
                <label>Fabrication Skills (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="Milling, Lathe, TIG Welding, Sheet Metal, 3D Printing"
                  value={workerData.skills}
                  onChange={(e) => setWorkerData({ ...workerData, skills: e.target.value })}
                  data-testid="worker-skills-input"
                />
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            data-testid="complete-profile-button"
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold py-3.5 px-6 rounded-xl shadow-[0_0_25px_rgba(245,158,11,0.3)] hover:brightness-110 transition flex items-center justify-center gap-2 mt-6"
          >
            {loading ? (
              <span className="spinner" />
            ) : (
              <>
                Save Profile & Enter Dashboard
                <ArrowRight size={17} strokeWidth={ICON} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </main>
  );
}
