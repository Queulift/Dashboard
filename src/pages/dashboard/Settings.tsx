import {
  Building2, Key, Users, Bell, Globe, Palette, Shield, Link2,
  Clock, Webhook, Copy, Eye, EyeOff, Plus, Check, AlertTriangle,
  Trash2, RefreshCw, Save, ExternalLink, ChevronRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

const PROD_KEY = "ql_live_a8f3k29d4m1n7x0p";
const TEST_KEY = "ql_test_b2c5e8h1k4n7q0r3";

const initialLocations = [
  { id: 1, name: "Main Branch", address: "123 Main St, New York", counters: 4, status: "active" },
  { id: 2, name: "Downtown", address: "456 Center Ave, New York", counters: 3, status: "active" },
  { id: 3, name: "Airport Kiosk", address: "Terminal 2, JFK Airport", counters: 2, status: "active" },
];

const initialWebhooks = [
  { id: 1, url: "https://api.example.com/queue-events", events: "queue.join, queue.serve", active: true },
  { id: 2, url: "https://crm.example.com/webhook", events: "appointment.created", active: true },
];

const initialIntegrations = [
  { id: 1, name: "Google Calendar", desc: "Sync appointments with Google Calendar", connected: true, icon: "📅" },
  { id: 2, name: "Slack", desc: "Send alerts to Slack channels", connected: false, icon: "💬" },
  { id: 3, name: "Twilio SMS", desc: "SMS notifications via Twilio", connected: true, icon: "📱" },
  { id: 4, name: "Stripe", desc: "Payment processing for premium services", connected: false, icon: "💳" },
];

const ROLES = [
  { role: "Admin", desc: "Full system access", count: 2, permissions: "All modules", color: "text-destructive bg-destructive/10" },
  { role: "Manager", desc: "Branch-level control", count: 5, permissions: "Queue, Appointments, Analytics", color: "text-accent bg-accent/10" },
  { role: "Operator", desc: "Queue management only", count: 12, permissions: "Queue, Notifications", color: "text-info bg-info/10" },
  { role: "Viewer", desc: "Read-only dashboard", count: 3, permissions: "View Analytics", color: "text-success bg-success/10" },
];

import { useAuth } from "@/context/AuthContext";

const SettingsPage = () => {
  const { user, signup } = useAuth();
  const [showProdKey, setShowProdKey] = useState(false);
  const [showTestKey, setShowTestKey] = useState(false);
  const [locations, setLocations] = useState(initialLocations);
  const [webhooks, setWebhooks] = useState(initialWebhooks);
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingQueue, setIsSavingQueue] = useState(false);
  const [isRegeneratingKey, setIsRegeneratingKey] = useState(false);

  const [businessName, setBusinessName] = useState(user?.company || "QueuLift Demo Corp");
  const [email, setEmail] = useState(user?.email || "admin@queulift.com");
  const [phone, setPhone] = useState("+1 (555) 123-4567");
  const [address, setAddress] = useState("123 Main Street, Suite 400, New York, NY 10001");
  const [industry, setIndustry] = useState(user?.industry || "healthcare");
  const [maxQueue, setMaxQueue] = useState("50");
  const [serviceTime, setServiceTime] = useState("8");
  const [welcomeMsg, setWelcomeMsg] = useState("Welcome! You've been added to the queue. We'll notify you when it's your turn.");

  const handleCopyKey = (key: string, label: string) => {
    navigator.clipboard.writeText(key).then(() => {
      toast.success(`${label} copied to clipboard`);
    });
  };

  const handleSaveProfile = () => {
    setIsSavingProfile(true);
    toast.promise(
      new Promise((res) => {
        setTimeout(() => {
          signup({
            name: user?.name || businessName,
            email,
            company: businessName,
            industry
          });
          res(true);
        }, 1500);
      }),
      {
        loading: "Saving business profile...",
        success: () => { setIsSavingProfile(false); return "Business profile saved successfully."; },
        error: "Failed to save profile.",
      }
    );
  };

  const handleSaveQueueConfig = () => {
    setIsSavingQueue(true);
    toast.promise(
      new Promise((res) => setTimeout(res, 1200)),
      {
        loading: "Applying queue settings...",
        success: () => { setIsSavingQueue(false); return "Queue configuration updated."; },
        error: "Failed to save settings.",
      }
    );
  };

  const handleRegenerateKey = (type: "Production" | "Test") => {
    setIsRegeneratingKey(true);
    toast.promise(
      new Promise((res) => setTimeout(res, 2000)),
      {
        loading: `Regenerating ${type} key...`,
        success: () => {
          setIsRegeneratingKey(false);
          return `${type} key regenerated. Update your integrations.`;
        },
        error: "Key regeneration failed.",
      }
    );
  };

  const handleToggleWebhook = (id: number, val: boolean) => {
    setWebhooks(prev => prev.map(w => w.id === id ? { ...w, active: val } : w));
    const wh = webhooks.find(w => w.id === id);
    toast(val ? `Webhook enabled: ${wh?.url}` : `Webhook disabled: ${wh?.url}`);
  };

  const handleDeleteWebhook = (id: number) => {
    const wh = webhooks.find(w => w.id === id);
    setWebhooks(prev => prev.filter(w => w.id !== id));
    toast.error(`Webhook removed`, { description: wh?.url });
  };

  const handleToggleIntegration = (id: number) => {
    const integration = integrations.find(i => i.id === id);
    if (integration?.connected) {
      setIntegrations(prev => prev.map(i => i.id === id ? { ...i, connected: false } : i));
      toast.error(`${integration.name} disconnected`);
    } else {
      toast.promise(
        new Promise((res) => setTimeout(res, 1800)),
        {
          loading: `Connecting to ${integration?.name}...`,
          success: () => {
            setIntegrations(prev => prev.map(i => i.id === id ? { ...i, connected: true } : i));
            return `${integration?.name} connected successfully!`;
          },
          error: "Connection failed.",
        }
      );
    }
  };

  const handleDeleteLocation = (id: number) => {
    const loc = locations.find(l => l.id === id);
    setLocations(prev => prev.filter(l => l.id !== id));
    toast.error(`Location removed: ${loc?.name}`);
  };

  const sectionClass = "bg-card border border-border rounded-lg overflow-hidden";
  const sectionHeaderClass = "p-5 border-b border-border flex items-center justify-between";
  const inputClass = "bg-secondary border-border text-foreground font-body";

  return (
    <div className="space-y-8 max-w-4xl pb-20">
      <div className="px-1 group">
        <h1 className="text-xl sm:text-3xl font-heading text-foreground tracking-tight">Settings & Integrations</h1>
        <div className="flex items-center gap-2 mt-2">
          <div className="h-1 w-12 bg-accent rounded-full group-hover:w-20 transition-all" />
          <p className="text-xs sm:text-sm text-muted-foreground font-body">Manage your organization's queue ecosystem configuration</p>
        </div>
      </div>

      <section className={sectionClass}>
        <div className="p-4 sm:p-5 border-b border-border flex items-center gap-2">
          <Building2 className="h-5 w-5 text-accent" />
          <h3 className="font-heading text-base sm:text-lg text-foreground">Business Profile</h3>
        </div>
        <div className="p-5 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Business Name</Label>
              <Input value={businessName} onChange={e => setBusinessName(e.target.value)} className={`${inputClass} h-11 focus:ring-accent/30`} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Industry Tier</Label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger className={`${inputClass} h-11 focus:ring-accent/30`}><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="banking">Banking</SelectItem>
                  <SelectItem value="government">Government</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Primary Email</Label>
              <Input value={email} onChange={e => setEmail(e.target.value)} className={`${inputClass} h-11 focus:ring-accent/30`} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Support Phone</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} className={`${inputClass} h-11 focus:ring-accent/30`} />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Headquarters Address</Label>
              <Input value={address} onChange={e => setAddress(e.target.value)} className={`${inputClass} h-11 focus:ring-accent/30`} />
            </div>
          </div>
          <div className="pt-2">
            <Button variant="gold" size="lg" className="w-full sm:w-auto font-bold text-xs uppercase tracking-widest h-12 px-10 shadow-glow-gold" onClick={handleSaveProfile} disabled={isSavingProfile}>
              <Save className="h-4 w-4 mr-2.5" />
              {isSavingProfile ? "Synchronizing..." : "Update Profile"}
            </Button>
          </div>
        </div>
      </section>

      {/* Operating Hours */}
      <section className={sectionClass}>
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-base sm:text-lg text-foreground">Operating Hours</h3>
          </div>
          <Button variant="ghost" size="sm" className="h-8 font-body text-xs text-muted-foreground bg-secondary/30 sm:bg-transparent px-3" onClick={() => toast.success("Hours saved")}>
            <Save className="h-3.5 w-3.5 mr-1" /> Save
          </Button>
        </div>
        <div className="divide-y divide-border">
          {[
            { day: "Monday – Friday", open: "8:00 AM", close: "6:00 PM", active: true },
            { day: "Saturday", open: "9:00 AM", close: "2:00 PM", active: true },
            { day: "Sunday", open: "Closed", close: "", active: false },
          ].map((h) => (
            <div key={h.day} className="p-5 flex items-center justify-between hover:bg-secondary/30 transition-all group border-l-2 border-transparent hover:border-accent/40">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${h.active ? "bg-success shadow-glow-green" : "bg-muted-foreground/30"}`} />
                <div>
                  <span className="text-sm font-body font-bold text-foreground group-hover:text-accent transition-colors">{h.day}</span>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">
                    {h.active ? `${h.open} – ${h.close}` : "Business Closed"}
                  </p>
                </div>
              </div>
              <Switch
                defaultChecked={h.active}
                onCheckedChange={(v) => toast(v ? `${h.day} enabled` : `${h.day} set to closed`)}
                className="data-[state=checked]:bg-success"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Multi-Location */}
      <section className={sectionClass}>
        <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-base sm:text-lg text-foreground">Locations</h3>
            <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-body font-bold uppercase">{locations.length} active</span>
          </div>
          <Button variant="gold-outline" size="sm" className="w-full sm:w-auto font-body text-xs" onClick={() => toast.info("Location editor coming soon.")}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Location
          </Button>
        </div>
        <div className="divide-y divide-border">
          {locations.map((loc) => (
            <div key={loc.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
                  <Globe className="h-4 w-4 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-body font-semibold text-foreground truncate">{loc.name}</p>
                  <p className="text-xs text-muted-foreground font-body truncate">{loc.address} · {loc.counters} counters</p>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto ml-12 sm:ml-0">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-success/20 text-success">{loc.status}</span>
                <div className="flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" className="h-8 text-xs font-body text-accent hover:text-accent bg-accent/5 sm:bg-transparent" onClick={() => toast.info(`Editing ${loc.name}...`)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive bg-secondary/30 sm:bg-transparent" onClick={() => handleDeleteLocation(loc.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Queue Configuration */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Queue Configuration</h3>
          </div>
        </div>
        <div className="p-5 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Max Queue Capacity</Label>
              <Input type="number" value={maxQueue} onChange={e => setMaxQueue(e.target.value)} className={`${inputClass} h-11 focus:ring-accent/30`} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Target Service Time (Min)</Label>
              <Input type="number" value={serviceTime} onChange={e => setServiceTime(e.target.value)} className={`${inputClass} h-11 focus:ring-accent/30`} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Pre-Closing Shutdown</Label>
              <Select defaultValue="30">
                <SelectTrigger className={`${inputClass} h-11 focus:ring-accent/30`}><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="15">15 min before closing</SelectItem>
                  <SelectItem value="30">30 min before closing</SelectItem>
                  <SelectItem value="60">60 min before closing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Priority Operations</Label>
              <div className="flex items-center justify-between bg-secondary/50 rounded-xl px-4 h-11 border border-border/50">
                <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">VIP Queue Lane</span>
                <Switch defaultChecked={false} onCheckedChange={(v) => toast(v ? "VIP queue enabled" : "VIP queue disabled")} className="data-[state=checked]:bg-accent" />
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Digital Reception Welcome Message</Label>
            <Textarea
              value={welcomeMsg}
              onChange={e => setWelcomeMsg(e.target.value)}
              className={`${inputClass} text-sm focus:ring-accent/30 resize-none min-h-[100px] leading-relaxed`}
              rows={3}
            />
            <p className="text-[10px] font-bold text-muted-foreground text-right tabular-nums tracking-widest">{welcomeMsg.length} / 200 CHARACTERS</p>
          </div>
          <div className="pt-2">
            <Button variant="gold" size="lg" className="w-full sm:w-auto font-bold text-xs uppercase tracking-widest h-12 px-10 shadow-glow-gold" onClick={handleSaveQueueConfig} disabled={isSavingQueue}>
              <Save className="h-4 w-4 mr-2.5" />
              {isSavingQueue ? "Propagating..." : "Apply Configuration"}
            </Button>
          </div>
        </div>
      </section>

      {/* API Keys */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-lg text-foreground">API Keys</h3>
          </div>
          <span className="text-xs text-muted-foreground font-body bg-secondary px-2 py-1 rounded font-mono">v2.8</span>
        </div>
        <div className="p-5 space-y-4">
          {[
            { label: "Production Key", value: PROD_KEY, show: showProdKey, toggle: () => setShowProdKey(!showProdKey), type: "Production" as const },
            { label: "Test / Sandbox Key", value: TEST_KEY, show: showTestKey, toggle: () => setShowTestKey(!showTestKey), type: "Test" as const },
          ].map((k) => (
            <div key={k.label} className="space-y-2">
              <Label className="text-foreground/80 font-body text-sm">{k.label}</Label>
              <div className="flex gap-2">
                <Input
                  value={k.show ? k.value : k.value.slice(0, 8) + "••••••••••••••••"}
                  readOnly
                  className={`${inputClass} font-mono text-sm flex-1`}
                />
                <Button variant="ghost" size="icon" onClick={k.toggle} className="text-muted-foreground hover:text-foreground flex-shrink-0">
                  {k.show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-accent flex-shrink-0" onClick={() => handleCopyKey(k.value, k.label)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <Button variant="gold-outline" size="sm" className="w-full sm:w-auto font-body text-xs" onClick={() => handleRegenerateKey("Production")} disabled={isRegeneratingKey}>
              <RefreshCw className={`h-3 w-3 mr-1.5 ${isRegeneratingKey ? "animate-spin" : ""}`} /> Regenerate Production
            </Button>
            <Button variant="ghost" size="sm" className="w-full sm:w-auto font-body text-xs text-muted-foreground bg-secondary/30 sm:bg-transparent" onClick={() => handleRegenerateKey("Test")} disabled={isRegeneratingKey}>
              Regenerate Test
            </Button>
          </div>
          <div className="bg-warning/10 border border-warning/20 rounded-md p-3 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-warning flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground font-body">Regenerating a key will invalidate the existing one. All dependent integrations must be updated immediately.</p>
          </div>
        </div>
      </section>

      {/* Webhooks */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex items-center gap-2">
            <Webhook className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Webhooks</h3>
            <span className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-body">{webhooks.filter(w => w.active).length} active</span>
          </div>
          <Button variant="gold-outline" size="sm" className="font-body text-xs" onClick={() => toast.info("Webhook builder coming soon.")}>
            <Plus className="h-3 w-3 mr-1" /> Add Webhook
          </Button>
        </div>
        <div className="divide-y divide-border">
          {webhooks.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground font-body text-center">No webhooks configured.</p>
          )}
          {webhooks.map((w) => (
            <div key={w.id} className="p-4 flex items-center gap-4 hover:bg-secondary/20 transition-colors group">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-body font-mono text-foreground truncate">{w.url}</p>
                <p className="text-xs text-muted-foreground font-body mt-0.5">Events: {w.events}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Switch checked={w.active} onCheckedChange={(v) => handleToggleWebhook(w.id, v)} />
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteWebhook(w.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Integrations */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Integrations</h3>
            <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full font-body">{integrations.filter(i => i.connected).length} connected</span>
          </div>
        </div>
        <div className="divide-y divide-border">
          {integrations.map((int) => (
            <div key={int.id} className="p-4 flex items-center gap-4 hover:bg-secondary/20 transition-colors">
              <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-lg flex-shrink-0">{int.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-body font-semibold text-foreground">{int.name}</p>
                <p className="text-xs text-muted-foreground font-body mt-0.5">{int.desc}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {int.connected && (
                  <span className="hidden sm:flex items-center gap-1 text-xs text-success font-body">
                    <Check className="h-3 w-3" /> Connected
                  </span>
                )}
                <Button
                  variant={int.connected ? "ghost" : "gold-outline"}
                  size="sm"
                  className={`font-body text-xs ${int.connected ? "text-destructive hover:text-destructive hover:bg-destructive/10" : ""}`}
                  onClick={() => handleToggleIntegration(int.id)}
                >
                  {int.connected ? "Disconnect" : "Connect"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RBAC */}
      <section className={sectionClass}>
        <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-base sm:text-lg text-foreground">Role-Based Access</h3>
          </div>
          <Button variant="gold-outline" size="sm" className="w-full sm:w-auto font-body text-xs" onClick={() => toast.info("Invite flow coming soon.")}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Invite User
          </Button>
        </div>
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <div key={r.role} className="bg-secondary/50 border border-border rounded-lg p-4 hover:border-accent/30 transition-colors cursor-pointer" onClick={() => toast.info(`Managing ${r.role} permissions...`)}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${r.color}`}>{r.role}</span>
                <span className="text-xs text-muted-foreground font-body">{r.count} users</span>
              </div>
              <p className="text-sm font-body font-semibold text-foreground">{r.desc}</p>
              <p className="text-xs text-muted-foreground font-body mt-1">Access: {r.permissions}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Security</h3>
          </div>
          <Button variant="ghost" size="sm" className="font-body text-xs text-muted-foreground" onClick={() => toast.success("Security settings saved.")}>
            <Save className="h-3 w-3 mr-1" /> Save
          </Button>
        </div>
        <div className="divide-y divide-border">
          {[
            { label: "Two-Factor Authentication", desc: "Require 2FA for all admin accounts", enabled: true },
            { label: "IP Whitelist", desc: "Restrict API access to specific IPs", enabled: false },
            { label: "Session Timeout", desc: "Auto logout after 30 min of inactivity", enabled: true },
            { label: "Audit Logging", desc: "Log all user actions for compliance", enabled: true },
          ].map((s) => (
            <div key={s.label} className="p-4 flex items-center justify-between hover:bg-secondary/20 transition-colors">
              <div>
                <p className="text-sm font-body font-semibold text-foreground">{s.label}</p>
                <p className="text-xs text-muted-foreground font-body mt-0.5">{s.desc}</p>
              </div>
              <Switch defaultChecked={s.enabled} onCheckedChange={(v) => toast(v ? `${s.label} enabled` : `${s.label} disabled`)} />
            </div>
          ))}
        </div>
      </section>

      {/* Notification Preferences */}
      <section className={sectionClass}>
        <div className={sectionHeaderClass}>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Notification Preferences</h3>
          </div>
          <Button variant="ghost" size="sm" className="font-body text-xs text-muted-foreground" onClick={() => toast.success("Preferences saved.")}>
            <Save className="h-3 w-3 mr-1" /> Save
          </Button>
        </div>
        <div className="divide-y divide-border">
          {[
            { label: "Email Digests", desc: "Daily performance summary via email", enabled: true },
            { label: "SMS Alerts", desc: "Critical queue alerts via SMS", enabled: true },
            { label: "Slack Integration", desc: "Real-time alerts in your Slack workspace", enabled: false },
            { label: "Weekly Reports", desc: "Automated analytics report every Monday", enabled: true },
          ].map((n) => (
            <div key={n.label} className="p-4 flex items-center justify-between hover:bg-secondary/20 transition-colors">
              <div>
                <p className="text-sm font-body font-semibold text-foreground">{n.label}</p>
                <p className="text-xs text-muted-foreground font-body mt-0.5">{n.desc}</p>
              </div>
              <Switch defaultChecked={n.enabled} onCheckedChange={(v) => toast(v ? `${n.label} enabled` : `${n.label} disabled`)} />
            </div>
          ))}
        </div>
      </section>

      {/* Danger Zone */}
      <section className="bg-destructive/5 border border-destructive/20 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-destructive/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <h3 className="font-heading text-lg text-destructive">Danger Zone</h3>
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-sm font-body font-semibold text-foreground">Reset All Queue Data</p>
              <p className="text-xs text-muted-foreground font-body mt-0.5">Clears all active queue entries. Cannot be undone.</p>
            </div>
            <Button variant="ghost" size="sm" className="w-full sm:w-auto font-body text-xs text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0 bg-destructive/5 sm:bg-transparent px-3 h-9 sm:h-8" onClick={() => toast.error("Queue data cleared (simulation)", { description: "All active entries have been removed." })}>
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Clear Queue
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-t border-destructive/20 pt-4">
            <div>
              <p className="text-sm font-body font-semibold text-foreground">Delete Account</p>
              <p className="text-xs text-muted-foreground font-body mt-0.5">Permanently delete your organization and all data.</p>
            </div>
            <Button variant="ghost" size="sm" className="w-full sm:w-auto font-body text-xs text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0 bg-destructive/5 sm:bg-transparent px-3 h-9 sm:h-8" onClick={() => toast.error("Contact support to delete your account.")}>
              Delete Account
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
