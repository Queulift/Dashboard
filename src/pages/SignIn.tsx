import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/components/auth/AuthLayout";
import QueueVisualization from "@/components/auth/QueueVisualization";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const SignIn = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Signed in successfully");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success("Signed in with Google");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in with Google");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.loading("Sending reset email...", { id: "reset-password" });
    try {
      await resetPassword(email);
      toast.success("Password reset email sent! Check your inbox and spam folder.", { id: "reset-password" });
    } catch (error: any) {
      console.error("Password reset error:", error);
      if (error.code === "auth/user-not-found") {
        toast.error("No account found with this email address", { id: "reset-password" });
      } else if (error.code === "auth/invalid-email") {
        toast.error("Invalid email address", { id: "reset-password" });
      } else if (error.code === "auth/too-many-requests") {
        toast.error("Too many requests. Please try again later.", { id: "reset-password" });
      } else {
        toast.error(error.message || "Failed to send reset email", { id: "reset-password" });
      }
    }
  };

  return (
    <AuthLayout
      visual={
        <div className="text-center space-y-8">
          <QueueVisualization />
          <div className="space-y-4">
            <h2 className="text-3xl font-heading text-foreground">
              Access Your Queue Intelligence Command Center
            </h2>
            <p className="text-muted-foreground font-body text-sm leading-relaxed">
              Real-time flow monitoring. AI demand prediction. Zero chaos.
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-bold uppercase tracking-widest animate-pulse-gold">
            <div className="w-1.5 h-1.5 rounded-full bg-accent" />
            Secure Access
          </div>
          <img src="/logo.svg" alt="Logo" className="h-16 w-auto" />
          <p className="text-muted-foreground font-body text-sm leading-relaxed">
            Authenticating organization node... Please provide your credentials to enter the command center.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Business Email</Label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-12 h-12 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <Label htmlFor="password" className="text-foreground/70 font-body text-xs uppercase tracking-wider">Password</Label>
              <button type="button" onClick={handlePasswordReset} className="text-[10px] text-accent hover:text-accent/80 transition-colors uppercase font-bold tracking-tighter">
                Recover Key?
              </button>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-12 h-12 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl"
              />
            </div>
          </div>

          <Button type="submit" disabled={loading} variant="gold" size="lg" className="w-full h-12 font-body font-bold text-sm tracking-wide shadow-gold-sm hover:shadow-accent/40 transition-all duration-500 rounded-xl">
            {loading ? "Authenticating..." : "Initialize Session"} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-[0.2em] text-white/20">
              <span className="bg-[#110c0a] px-4">OR</span>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            variant="outline"
            size="lg"
            className="w-full h-12 font-body font-semibold text-sm bg-white/[0.03] hover:bg-white/[0.06] text-foreground hover:text-accent border-white/10 rounded-xl transition-all"
          >
            <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
              <path fill="currentColor" opacity="0.8" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" opacity="0.8" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" opacity="0.8" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" opacity="0.8" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-[0.2em] text-white/20">
              <span className="bg-[#110c0a] px-4">Node Operations</span>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground font-body">
            New organization?{" "}
            <Link to="/signup" className="text-accent hover:text-accent/80 transition-colors font-semibold underline underline-offset-4">
              Register Module
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default SignIn;
