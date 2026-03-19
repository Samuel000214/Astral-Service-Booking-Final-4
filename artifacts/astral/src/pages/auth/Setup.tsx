import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { api, setToken } from "@/lib/api-client";
import { Loader2, ShieldCheck, Eye, EyeOff, ArrowRight, CheckCircle2, Settings } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

type Step = "welcome" | "create" | "done";

export default function Setup() {
  const [, setLocation] = useLocation();
  const { user, checkSession } = useAuth();
  const [step, setStep] = useState<Step>("welcome");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordValid = password.length >= 8 && password === confirmPassword;

  // Redirect if admin already exists
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const data = await api.get("/auth/admin-check", { auth: false });
        if (data?.hasAdmin) {
          if (user?.role === "admin") {
            setLocation("/dashboard/admin");
          } else if (user) {
            setLocation("/dashboard/customer");
          } else {
            setLocation("/login");
          }
        }
      } catch {
        // ignore - let them proceed
      }
    };
    checkAdmin();
  }, [user, setLocation]);

  // Create a brand-new admin from the form
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordValid) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.post("/auth/setup", { name, email, password }, { auth: false });
      setToken(data.token);
      await checkSession();
      setStep("done");
    } catch (err: any) {
      setError(err.message || "Failed to create admin account.");
    } finally {
      setIsLoading(false);
    }
  };

  // Claim admin for an already-signed-in user
  const handleInitialize = async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.post("/auth/setup", { name: user.name, email: user.email, password: "__existing__" }, { auth: true }).catch(async () => {
        // If the logged-in user isn't in the DB yet as admin, upgrade them
        throw new Error("Cannot claim admin for this user. Please create a new admin account.");
      });
      setToken(data.token);
      await checkSession();
      setStep("done");
    } catch (err: any) {
      setError(err.message || "Failed to initialize.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-orange-500/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Step: Welcome */}
        {step === "welcome" && (
          <div className="bg-white rounded-3xl border border-border shadow-xl shadow-slate-100 p-10 text-center">
            {user ? (
              <>
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Settings className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-black tracking-tight mb-2">Initialize Platform</h1>
                <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
                  You are signed in as <strong>{user.email}</strong>. Create a new admin account below.
                </p>
                <button
                  onClick={() => setStep("create")}
                  className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-primary transition-all flex items-center justify-center gap-2"
                >
                  Create Admin Account <ArrowRight className="w-4 h-4" />
                </button>
                {error && <p className="mt-4 text-xs text-red-500 font-bold">{error}</p>}
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <img
                  src={`${import.meta.env.BASE_URL}astral-logo.png`}
                  alt="ASTRAL"
                  className="h-5 w-auto object-contain mx-auto mb-6"
                />
                <h1 className="text-2xl font-black tracking-tight mb-2">Welcome to ASTRAL</h1>
                <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
                  No admin account found. Create one to get started as the platform owner.
                </p>
                <button
                  onClick={() => setStep("create")}
                  className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-primary transition-all flex items-center justify-center gap-2"
                >
                  Create Admin Account <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Step: Create Admin */}
        {step === "create" && (
          <div className="bg-white rounded-3xl border border-border shadow-xl shadow-slate-100 p-10">
            <div className="mb-8">
              <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Initial Setup</p>
              <h2 className="text-2xl font-black tracking-tight">Create Admin Account</h2>
              <p className="text-sm text-muted-foreground mt-1">This will be the owner of the platform.</p>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Samuel Campion"
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@yourdomain.com"
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className={`w-full px-4 py-3 rounded-xl bg-muted/50 border focus:ring-4 outline-none text-sm font-bold transition-all ${
                    confirmPassword && confirmPassword !== password
                      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                      : "border-border focus:border-primary focus:ring-primary/10"
                  }`}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 font-bold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !passwordValid || !name || !email}
                className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Admin Account <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        )}

        {/* Step: Done */}
        {step === "done" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl border border-border shadow-xl shadow-slate-100 p-10 text-center"
          >
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-black tracking-tight mb-2">You're all set!</h2>
            <p className="text-sm text-muted-foreground mb-2">
              Admin account created for <span className="font-bold text-foreground">{email}</span>.
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              You're now signed in. Go to your dashboard to configure the platform.
            </p>
            <button
              onClick={() => setLocation("/dashboard/admin")}
              className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-primary transition-all flex items-center justify-center gap-2"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
