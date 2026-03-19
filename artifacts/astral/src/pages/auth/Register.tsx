import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Loader2, Eye, EyeOff, CheckCircle2, XCircle, Mail } from "lucide-react";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

type RegistrationStep = "form" | "verify";

export default function Register() {
  const [regStep, setRegStep] = useState<RegistrationStep>("form");

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // OTP
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const { register, verifyRegistration } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const passwordRules = [
    { label: "At least 6 characters", met: password.length >= 6 },
    { label: "Contains a number", met: /\d/.test(password) },
    { label: "Passwords match", met: password === confirmPassword && confirmPassword.length > 0 },
  ];
  const passwordValid = passwordRules.every((r) => r.met);

  // Step 1: Submit registration form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordValid) {
      toast({ title: "Please meet all password requirements", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const result = await register({ name, email, password });
      if (result.requiresVerification) {
        setRegStep("verify");
      } else {
        toast({ title: "Account created!", description: "Welcome to ASTRAL." });
        setLocation("/dashboard/customer");
      }
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message || "Please check your details and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await verifyRegistration(email, otp);
      toast({ title: "Email verified!", description: "Welcome to ASTRAL." });
      setLocation("/dashboard/customer");
    } catch (error: any) {
      toast({
        title: "Verification failed",
        description: error.message || "Invalid or expired code.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    toast({ title: "Email verification not required", description: "Your account was created. Please sign in." });
    setResending(false);
  };

  return (
    <div className="min-h-screen flex flex-row-reverse">
      {/* Right Form Side */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white z-10 relative overflow-y-auto">
        <Link href="/" className="absolute top-6 right-6 flex items-center">
          <img src={`${import.meta.env.BASE_URL}astral-logo.png`} alt="ASTRAL" className="h-5 w-auto object-contain" />
        </Link>

        <AnimatePresence mode="wait">
          {regStep === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-md py-8 lg:py-0"
            >
              <div className="mb-5 text-center">
                <h1 className="text-3xl font-black tracking-tight mb-1">Create Account</h1>
                <p className="text-sm text-muted-foreground">Join thousands of happy ASTRAL customers</p>
              </div>

              {/* Google Sign-Up */}
              <GoogleSignInButton />

              <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px bg-border"></div>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">or register</span>
                <div className="flex-1 h-px bg-border"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-bold"
                    placeholder="John Doe"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-bold"
                    placeholder="you@example.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2.5 pr-10 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-bold"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Confirm</label>
                    <div className="relative">
                      <input
                        type={showConfirm ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-2.5 pr-10 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm font-bold"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password rules */}
                {password.length > 0 && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 p-2 rounded-xl bg-muted/40 border border-border">
                    {passwordRules.map((rule) => (
                      <div key={rule.label} className="flex items-center gap-1.5">
                        {rule.met
                          ? <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0" />
                          : <XCircle className="w-3 h-3 text-muted-foreground shrink-0" />}
                        <span className={`text-[9px] uppercase tracking-tighter font-black ${rule.met ? "text-green-600" : "text-muted-foreground"}`}>
                          {rule.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !passwordValid}
                  className="w-full py-3.5 rounded-xl bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-primary transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Account <ArrowRight className="w-5 h-5" /></>}
                </button>
              </form>

              <p className="mt-4 text-center text-[10px] text-muted-foreground px-4">
                By creating an account, you agree to our{" "}
                <Link href="/terms" className="text-primary hover:underline font-bold">Terms</Link> and <Link href="/privacy" className="text-primary hover:underline font-bold">Privacy Policy</Link>.
              </p>

              <p className="mt-4 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-black text-primary hover:underline">Sign in</Link>
              </p>
            </motion.div>
          )}

          {regStep === "verify" && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-md py-8 lg:py-0"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                <Mail className="w-7 h-7 text-primary" />
              </div>
              <h1 className="text-3xl font-black tracking-tight mb-2">Verify Your Email</h1>
              <p className="text-sm text-muted-foreground mb-1 leading-relaxed">
                We sent a 6-digit code to:
              </p>
              <p className="text-sm font-black text-foreground mb-8">{email}</p>

              <form onSubmit={handleVerify} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Verification Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold tracking-[0.4em] text-center transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.length < 6}
                  className="w-full py-3.5 rounded-xl bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-primary transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Verify & Continue <ArrowRight className="w-5 h-5" /></>}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                Didn't get a code?{" "}
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-primary font-bold hover:underline disabled:opacity-50"
                >
                  {resending ? "Sending..." : "Resend"}
                </button>
                {" "}or{" "}
                <button
                  onClick={() => setRegStep("form")}
                  className="text-primary font-bold hover:underline"
                >
                  go back
                </button>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Left Image Side */}
      <div className="hidden lg:block w-1/2 relative bg-muted/30 overflow-hidden">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt="Abstract Background"
          className="w-full h-full object-cover scale-x-[-1]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-[2px]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-sm">
            <div className="flex gap-1 justify-center mb-3">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-amber-400 text-xl">★</span>
              ))}
            </div>
            <p className="text-sm text-foreground leading-relaxed font-medium italic">
              "ASTRAL fixed my laptop same-day. Professional, fast, and reasonably priced. Highly recommend!"
            </p>
            <p className="text-xs text-muted-foreground mt-3 font-bold">— Maria S., Customer since 2024</p>
          </div>
        </div>
      </div>
    </div>
  );
}
