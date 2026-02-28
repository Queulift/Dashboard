import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import AuthLayout from "@/components/auth/AuthLayout";
import { User, Mail, Building2, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const SignUp = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    name: "", email: "", company: "", industry: "", password: "", confirm: "", terms: false,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Password validation
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!/[A-Z]/.test(form.password)) {
      toast.error("Password must contain at least one uppercase letter");
      return;
    }
    if (!/[a-z]/.test(form.password)) {
      toast.error("Password must contain at least one lowercase letter");
      return;
    }
    if (!/[0-9]/.test(form.password)) {
      toast.error("Password must contain at least one number");
      return;
    }
    
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (!form.terms) {
      toast.error("Please accept the terms");
      return;
    }
    setLoading(true);
    try {
      await signup(form.email, form.password, {
        name: form.name || form.email.split('@')[0],
        company: form.company,
        industry: form.industry
      });
      toast.success("Account created successfully");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Signup error:", error);
      if (error.code === "auth/email-already-in-use") {
        toast.error("This email is already registered. Please sign in instead.");
      } else if (error.code === "auth/weak-password") {
        toast.error("Password should be at least 6 characters");
      } else if (error.code === "auth/invalid-email") {
        toast.error("Invalid email address");
      } else {
        toast.error(error.message || "Failed to create account");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      visual={
        <div className="text-center space-y-8">
          {/* Forecasting visual */}
          <div className="space-y-4">
            <div className="flex items-end justify-center gap-2 h-32">
              {[40, 65, 50, 80, 70, 90, 55, 75, 85, 60].map((h, i) => (
                <div
                  key={i}
                  className="w-6 rounded-t-sm bg-accent/30 animate-float"
                  style={{ height: `${h}%`, animationDelay: `${i * 0.2}s` }}
                >
                  <div
                    className="w-full rounded-t-sm bg-accent/60"
                    style={{ height: `${Math.random() * 40 + 30}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="h-1 bg-gradient-to-r from-transparent via-accent/40 to-transparent rounded" />
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-heading text-foreground">
              Eliminate Physical Waiting
            </h2>
            <p className="text-muted-foreground font-body text-sm leading-relaxed">
              Predict Demand Before It Happens.
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-bold uppercase tracking-widest animate-pulse-gold">
            <div className="w-1.5 h-1.5 rounded-full bg-accent" />
            System Registration
          </div>
          <img src="/logo.svg" alt="Logo" className="h-20 w-auto" />
          <p className="text-muted-foreground font-body text-sm leading-relaxed">
            Deploying new Intelligence Cluster. Complete the registration to initialize your command center.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Full Name</Label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
                <Input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="pl-12 h-11 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Business Email</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
                <Input type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="pl-12 h-11 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Company Name</Label>
              <div className="relative group">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
                <Input placeholder="Your company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="pl-12 h-11 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Industry</Label>
              <Select value={form.industry} onValueChange={(v) => setForm({ ...form, industry: v })}>
                <SelectTrigger className="h-11 bg-white/[0.03] border-white/10 text-foreground font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl">
                  <SelectValue placeholder="Your industry" />
                </SelectTrigger>
                <SelectContent className="bg-[#110c0a] border-white/10">
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="banking">Banking</SelectItem>
                  <SelectItem value="government">Government</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Password</Label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
                <Input type="password" placeholder="Your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="pl-12 h-11 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/70 font-body text-xs uppercase tracking-wider ml-1">Confirm</Label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
                <Input type="password" placeholder="Confirm password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="pl-12 h-11 bg-white/[0.03] border-white/10 text-foreground placeholder:text-muted-foreground/30 font-body focus:ring-accent/20 focus:border-accent/40 transition-all rounded-xl" />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-white/[0.02] p-4 rounded-xl border border-white/5">
            <Checkbox id="terms" checked={form.terms} onCheckedChange={(c) => setForm({ ...form, terms: !!c })} className="border-white/20 data-[state=checked]:bg-accent data-[state=checked]:border-accent" />
            <label htmlFor="terms" className="text-[10px] text-muted-foreground font-body cursor-pointer uppercase tracking-tight leading-tight">
              I acknowledge the deployment terms and certify that I am authorized to manage this Intelligence Node.
            </label>
          </div>

          <Button type="submit" disabled={loading} variant="gold" size="lg" className="w-full h-12 font-body font-bold text-sm tracking-wide shadow-gold-sm hover:shadow-accent/40 transition-all duration-500 rounded-xl">
            {loading ? "Creating Account..." : "Deploy System Node"} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>

          <p className="text-center text-sm text-muted-foreground font-body">
            Already registered?{" "}
            <Link to="/signin" className="text-accent hover:text-accent/80 transition-colors font-semibold underline underline-offset-4">Sign In</Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default SignUp;
