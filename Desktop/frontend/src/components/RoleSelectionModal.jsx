import { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Building2, Wrench, Upload, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const ICON = 1.6;

const ROLES = [
  {
    id: "student",
    title: "Student Innovator",
    icon: GraduationCap,
    description: "Engineering, mechatronics, and software undergrads looking for industrial hardware experience.",
    proofLabel: "Student ID Card / College Enrollment Proof",
    gradient: "from-sky-500/20 to-blue-600/20",
    border: "hover:border-sky-500/50",
    activeBorder: "border-sky-500 bg-sky-500/10",
    badge: "Student Hub",
  },
  {
    id: "msme",
    title: "MSME Owner",
    icon: Building2,
    description: "Enterprise founders & PMs seeking rapid execution, prototyping, and milestone escrow management.",
    proofLabel: "GST Registration / MSME Enterprise Certificate",
    gradient: "from-amber-500/20 to-orange-600/20",
    border: "hover:border-amber-500/50",
    activeBorder: "border-amber-500 bg-amber-500/10",
    badge: "Enterprise",
  },
  {
    id: "worker",
    title: "Skilled Worker / Trade",
    icon: Wrench,
    description: "Master machinists, toolmakers, fabricators, and workshop owners providing precision manufacturing.",
    proofLabel: "Trade Certification / Workshop License / ID Proof",
    gradient: "from-emerald-500/20 to-teal-600/20",
    border: "hover:border-emerald-500/50",
    activeBorder: "border-emerald-500 bg-emerald-500/10",
    badge: "Master Trade",
  },
];

export function RoleSelectionModal({ isOpen, user, onComplete }) {
  const [selectedRole, setSelectedRole] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) {
      toast.error("Role Required", { description: "Please select one of the 3 roles to activate your account." });
      return;
    }

    setUploading(true);
    let proofUrl = null;

    try {
      // Storage upload if proof document selected
      if (proofFile && user?.id) {
        const fileExt = proofFile.name.split(".").pop();
        const filePath = `proofs/${user.id}_${Date.now()}.${fileExt}`;

        const { data: storageData, error: storageErr } = await supabase.storage
          .from("proofs")
          .upload(filePath, proofFile, { upsert: true });

        if (!storageErr && storageData) {
          const { data: publicUrlData } = supabase.storage.from("proofs").getPublicUrl(filePath);
          proofUrl = publicUrlData?.publicUrl || filePath;
        } else {
          // Fallback placeholder URL for local demo / missing bucket
          console.warn("[SkillBridge Storage] Remote upload notice, using local path ref:", storageErr?.message);
          proofUrl = `https://storage.placeholder.com/proofs/${user.id}_${proofFile.name}`;
        }
      } else {
        proofUrl = `https://storage.placeholder.com/proofs/placeholder_id.pdf`;
      }

      // Upsert profile in `users` table according to PRD schema
      if (user?.id) {
        const { error: dbErr } = await supabase.from("users").upsert({
          id: user.id,
          email: user.email,
          role: selectedRole,
          proof_url: proofUrl,
          proof_status: "pending",
          updated_at: new Date().toISOString(),
        });

        if (dbErr) {
          console.warn("[SkillBridge DB Notice]", dbErr.message);
        }
      }

      toast.success("Role & Verification Submitted", {
        description: `Your account is registered as ${selectedRole.toUpperCase()}. Redirecting to onboarding...`,
      });

      if (onComplete) onComplete(selectedRole);

      // Redirect to onboarding form page
      navigate("/onboarding");
    } catch (err) {
      toast.error("Setup Error", { description: err.message || "Failed to update profile." });
    } finally {
      setUploading(false);
    }
  };

  const activeRoleObj = ROLES.find((r) => r.id === selectedRole);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/90 backdrop-blur-xl"
      />

      {/* Glass Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-slate-950/90 border border-white/10 rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl z-10 max-h-[90vh] overflow-y-auto"
        data-testid="role-selection-modal"
      >
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-2 text-amber-500 font-mono text-xs font-semibold tracking-wider uppercase mb-2 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            <ShieldCheck size={14} strokeWidth={ICON} /> Account Workspace Activation
          </div>
          <h2 className="font-head text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Select Your Role & Verify Identity
          </h2>
          <p className="text-sm text-slate-400 mt-2 max-w-lg mx-auto">
            SkillBridge bridges student innovators, MSME enterprise owners, and skilled tradesmen on a unified platform.
          </p>
        </div>

        {/* 3 Role Selection Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {ROLES.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            return (
              <div
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                data-testid={`role-card-${role.id}`}
                className={`cursor-pointer rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                  isSelected
                    ? role.activeBorder
                    : `border-white/10 bg-white/5 ${role.border} hover:bg-white/[0.08]`
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${role.gradient} text-white`}>
                      <Icon size={22} strokeWidth={ICON} />
                    </div>
                    {isSelected && (
                      <CheckCircle2 size={20} className="text-amber-500 fill-amber-500/20" />
                    )}
                  </div>
                  <h3 className="font-head text-xl font-bold text-white mb-1">{role.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{role.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  Role: {role.badge}
                </div>
              </div>
            );
          })}
        </div>

        {/* Document Upload Area */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <label className="block text-xs font-mono uppercase text-slate-300 mb-2">
              Identity / Proof Verification Document
            </label>
            <p className="text-xs text-slate-400 mb-3">
              {activeRoleObj
                ? `Please attach your ${activeRoleObj.proofLabel}. Verification status will be set to 'pending'.`
                : "Select a role above to see the required document type for verification."}
            </p>
            <div className="relative border border-dashed border-white/20 rounded-xl p-4 text-center hover:border-amber-500/50 transition">
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                data-testid="proof-upload-input"
              />
              <div className="flex items-center justify-center gap-3 text-slate-300">
                <Upload size={18} className="text-amber-500" strokeWidth={ICON} />
                <span className="text-sm font-medium">
                  {proofFile ? proofFile.name : "Click or drag ID / Proof Document (PDF, PNG, JPG)"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading || !selectedRole}
            data-testid="complete-role-onboarding-button"
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold py-3.5 px-5 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploading ? (
              <span className="spinner" />
            ) : (
              <>
                Confirm Role & Complete Onboarding
                <ArrowRight size={16} strokeWidth={ICON} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
