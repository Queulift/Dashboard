import {
  Bell, MessageSquare, AlertTriangle, CheckCircle2, Mail, Smartphone,
  Send, Clock, BarChart3, Trash2, RefreshCw, Volume2, VolumeX,
  Plus, Edit3, X, BrainCircuit, Zap, Calendar, ChevronRight,
  ArrowUpRight, Users, Settings2, Save
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import StatCard from "@/components/dashboard/StatCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

/* ─── Data ─────────────────────────────────────────────────────── */
const initialNotifications = [
  { id: 1, type: "alert", title: "Overcrowding detected", desc: "Branch A exceeded 90% capacity at 12:15 PM", time: "12 min ago", read: false },
  { id: 2, type: "sms", title: "SMS batch sent", desc: "42 turn reminders delivered successfully", time: "25 min ago", read: false },
  { id: 3, type: "ai", title: "AI-triggered notification", desc: "Predicted surge at 2:30 PM — staff alert sent", time: "1h ago", read: true },
  { id: 4, type: "success", title: "Queue cleared", desc: "All visitors served before closing time", time: "Yesterday", read: true },
  { id: 5, type: "sms", title: "Turn reminder sent", desc: "Visitor Q-089 notified — 3 min until turn", time: "Yesterday", read: true },
  { id: 6, type: "alert", title: "Staff shortage alert", desc: "Counter C3 unattended for 15 min", time: "Yesterday", read: true },
];

const initialConfigs = [
  { id: 1, label: "SMS Turn Reminders", icon: "💬", desc: "Notify visitors 5 min before their turn", enabled: true },
  { id: 2, label: "Overcrowding Alerts", icon: "⚠️", desc: "Alert when capacity exceeds 85%", enabled: true },
  { id: 3, label: "AI Predictive Alerts", icon: "🤖", desc: "Notify staff before predicted surges", enabled: true },
  { id: 4, label: "Push Notifications", icon: "🔔", desc: "Browser push for real-time updates", enabled: false },
  { id: 5, label: "Email Digest", icon: "📧", desc: "Daily summary at end of business day", enabled: true },
  { id: 6, label: "Slack Alerts", icon: "🔗", desc: "Send critical alerts to Slack channel", enabled: false },
];

const deliveryStats = [
  { channel: "SMS", icon: <Smartphone className="h-4 w-4" />, sent: 342, delivered: 338, failed: 4, rate: 98.8 },
  { channel: "Email", icon: <Mail className="h-4 w-4" />, sent: 128, delivered: 125, failed: 3, rate: 97.7 },
  { channel: "Push", icon: <Bell className="h-4 w-4" />, sent: 89, delivered: 87, failed: 2, rate: 97.8 },
];

const hourlyNotifications = [
  { hour: "8AM", sms: 3, push: 2 }, { hour: "9AM", sms: 8, push: 4 },
  { hour: "10AM", sms: 12, push: 6 }, { hour: "11AM", sms: 18, push: 7 },
  { hour: "12PM", sms: 20, push: 10 }, { hour: "1PM", sms: 15, push: 7 },
  { hour: "2PM", sms: 10, push: 5 }, { hour: "3PM", sms: 7, push: 3 },
];

const weeklyTrend = [
  { day: "Mon", sent: 480 }, { day: "Tue", sent: 420 }, { day: "Wed", sent: 510 },
  { day: "Thu", sent: 590 }, { day: "Fri", sent: 559 }, { day: "Sat", sent: 280 },
];

const initialTemplates = [
  { id: 1, name: "Turn Reminder", emoji: "⏰", preview: "Hi {name}, your turn is in ~{time} min. Please be ready.", active: true, sent: 1248 },
  { id: 2, name: "Queue Joined", emoji: "✅", preview: "Welcome {name}! You are #{position} in queue. Est. wait: {time}.", active: true, sent: 892 },
  { id: 3, name: "Delayed Notice", emoji: "🕐", preview: "Sorry {name}, there's a slight delay. New est. wait: {time}.", active: true, sent: 314 },
  { id: 4, name: "Queue Complete", emoji: "🎉", preview: "Thank you {name}! Please rate your experience.", active: false, sent: 0 },
];

const scheduledNotifications = [
  { id: 1, title: "End-of-day reminder", time: "5:30 PM", channel: "SMS", target: "All visitors", status: "pending" },
  { id: 2, title: "Monday digest email", time: "Mon 8AM", channel: "Email", target: "Staff team", status: "pending" },
  { id: 3, title: "Surge pre-alert", time: "11:45 AM", channel: "Push", target: "Operators", status: "sent" },
];

const typeStyles: Record<string, { bg: string; text: string; icon: JSX.Element; label: string }> = {
  alert: { bg: "bg-destructive/15", text: "text-destructive", icon: <AlertTriangle className="h-4 w-4" />, label: "Alert" },
  sms: { bg: "bg-info/15", text: "text-info", icon: <MessageSquare className="h-4 w-4" />, label: "SMS" },
  ai: { bg: "bg-accent/15", text: "text-accent", icon: <BrainCircuit className="h-4 w-4" />, label: "AI" },
  success: { bg: "bg-success/15", text: "text-success", icon: <CheckCircle2 className="h-4 w-4" />, label: "Success" },
};

const FILTER_TABS = ["All", "Alert", "SMS", "AI", "Success"] as const;

const tooltipStyle = {
  backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)",
  borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web",
};

/* ─── Component ─────────────────────────────────────────────────── */
const Notifications = () => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [configs, setConfigs] = useState(initialConfigs);
  const [templates, setTemplates] = useState(initialTemplates);
  const [scheduled, setScheduled] = useState(scheduledNotifications);
  const [activeTab, setActiveTab] = useState<typeof FILTER_TABS[number]>("All");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [broadcastChannel, setBroadcastChannel] = useState<"SMS" | "Push" | "Both">("Both");
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [mutedAll, setMutedAll] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<typeof initialTemplates[0] | null>(null);
  const [editPreview, setEditPreview] = useState("");
  const [sendingTest, setSendingTest] = useState<number | null>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const displayed = notifications.filter(n =>
    activeTab === "All" ? true : typeStyles[n.type]?.label === activeTab
  );

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const handleDeleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast("Notification dismissed");
  };

  const handleMarkRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleToggleConfig = (id: number, val: boolean) => {
    setConfigs(prev => prev.map(c => c.id === id ? { ...c, enabled: val } : c));
    const c = configs.find(c => c.id === id);
    toast(val ? `"${c?.label}" enabled` : `"${c?.label}" disabled`);
  };

  const handleBroadcast = () => {
    if (!broadcastMsg.trim()) { toast.error("Message cannot be empty."); return; }
    setIsBroadcasting(true);
    toast.promise(new Promise(res => setTimeout(res, 2000)), {
      loading: `Broadcasting via ${broadcastChannel}...`,
      success: () => {
        setNotifications(prev => [{
          id: Date.now(), type: "sms", title: "Broadcast sent",
          desc: broadcastMsg, time: "Just now", read: false
        }, ...prev]);
        setBroadcastMsg(""); setShowBroadcastModal(false); setIsBroadcasting(false);
        return `Broadcast delivered to all visitors via ${broadcastChannel}.`;
      },
      error: "Broadcast failed.",
    });
  };

  const handleSendTest = (id: number, name: string) => {
    setSendingTest(id);
    setTimeout(() => {
      setSendingTest(null);
      toast.success(`Test sent for "${name}"`, { description: "Check your device for the preview." });
    }, 1800);
  };

  const handleOpenTemplateEdit = (t: typeof initialTemplates[0]) => {
    setEditingTemplate(t);
    setEditPreview(t.preview);
  };

  const handleSaveTemplate = () => {
    if (!editingTemplate) return;
    setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? { ...t, preview: editPreview } : t));
    toast.success(`Template "${editingTemplate.name}" saved.`);
    setEditingTemplate(null);
  };

  const handleDeleteScheduled = (id: number) => {
    setScheduled(prev => prev.filter(s => s.id !== id));
    toast("Scheduled notification removed");
  };

  const handleMuteToggle = () => {
    setMutedAll(!mutedAll);
    toast(mutedAll ? "Notifications unmuted" : "All notifications muted temporarily");
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">Notifications & Alerts</h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Manage channels, templates, and live alerts</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button variant="secondary" size="sm" className="flex-1 sm:flex-none font-body text-xs h-9 border border-border/50 shadow-sm" onClick={handleMuteToggle}>
            {mutedAll
              ? <><VolumeX className="h-4 w-4 mr-2 text-destructive" /> <span className="hidden xs:inline">Unmute All</span><span className="xs:hidden">Unmute</span></>
              : <><Volume2 className="h-4 w-4 mr-2" /> <span className="hidden xs:inline">Mute Notifications</span><span className="xs:hidden">Mute</span></>}
          </Button>
          <Button variant="gold" size="sm" className="flex-1 sm:flex-none font-body text-xs h-9 shadow-glow-gold" onClick={() => setShowBroadcastModal(true)}>
            <Send className="h-4 w-4 mr-2" /> Broadcast
          </Button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Sent Today" value={559} icon={<Send className="h-5 w-5" />} trend={{ value: "12% vs avg", positive: true }} />
        <StatCard title="Delivery Rate" value="98.2%" icon={<CheckCircle2 className="h-5 w-5" />} glow />
        <StatCard title="AI Triggers" value={8} icon={<BrainCircuit className="h-5 w-5" />} subtitle="Auto-generated today" />
        <StatCard title="Avg Response" value="2.4 min" icon={<Clock className="h-5 w-5" />} subtitle="Time to action" />
      </div>

      {/* ── Muted Banner ── */}
      {mutedAll && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3 flex items-center gap-3">
          <VolumeX className="h-4 w-4 text-destructive flex-shrink-0" />
          <p className="text-sm font-body text-foreground flex-1">All notifications are currently muted. Visitors will not receive alerts.</p>
          <Button variant="ghost" size="sm" className="font-body text-xs text-destructive hover:text-destructive" onClick={handleMuteToggle}>Unmute Now</Button>
        </div>
      )}

      {/* ── Activity Feed + Channel Config ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Activity Feed */}
        <div className="bg-card border border-border rounded-lg flex flex-col">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-lg text-foreground">Activity Feed</h3>
                {unreadCount > 0 && (
                  <span className="text-[10px] bg-accent/20 text-accent px-2.5 py-1 rounded-full font-bold uppercase tracking-wider animate-pulse-gold">{unreadCount} new</span>
                )}
              </div>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-accent transition-colors">
                  Mark all read
                </button>
              )}
            </div>
            {/* Type filter tabs */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {FILTER_TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-[11px] font-bold uppercase tracking-wider px-4 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === tab ? "bg-accent text-accent-foreground shadow-sm px-5" : "bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary"}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-border flex-1 overflow-auto max-h-80">
            {displayed.length === 0
              ? <div className="p-10 text-center text-sm text-muted-foreground font-body bg-secondary/10 flex flex-col items-center gap-2">
                <Bell className="h-8 w-8 opacity-20" />
                No {activeTab !== "All" ? activeTab : ""} notifications found.
              </div>
              : displayed.map(n => (
                <div
                  key={n.id}
                  className={`p-4 md:p-5 flex gap-4 hover:bg-secondary/30 transition-all group cursor-pointer border-l-2 ${!n.read ? "border-accent bg-accent/5" : "border-transparent"}`}
                  onClick={() => handleMarkRead(n.id)}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${typeStyles[n.type].bg} ${typeStyles[n.type].text} border border-current opacity-70`}>
                    {typeStyles[n.type].icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`text-sm font-body font-bold text-foreground transition-colors ${!n.read ? "group-hover:text-accent" : ""}`}>{n.title}</p>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-glow-gold flex-shrink-0" />}
                    </div>
                    <p className="text-[11px] md:text-xs text-muted-foreground font-body leading-relaxed">{n.desc}</p>
                  </div>
                  <div className="flex flex-col items-end gap-3 flex-shrink-0">
                    <span className="text-[10px] font-bold text-muted-foreground font-body uppercase tracking-tighter whitespace-nowrap bg-secondary/50 px-2 py-0.5 rounded">{n.time}</span>
                    <button
                      onClick={e => { e.stopPropagation(); handleDeleteNotification(n.id); }}
                      className="md:opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1.5 hover:bg-destructive/10 rounded-md"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Channel Config */}
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg text-foreground">Channel Configuration</h3>
              <p className="text-xs text-muted-foreground font-body mt-0.5">
                {configs.filter(c => c.enabled).length}/{configs.length} channels active
              </p>
            </div>
            <Settings2 className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="divide-y divide-border">
            {configs.map(c => (
              <div key={c.id} className="p-4 md:p-5 flex items-center justify-between gap-5 hover:bg-secondary/30 transition-colors border-l-2 border-transparent hover:border-accent/30">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center text-xl shadow-inner border border-border/20">
                    {c.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-body font-bold text-foreground">{c.label}</p>
                    <p className="text-[11px] text-muted-foreground font-body leading-tight truncate">{c.desc}</p>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Switch checked={c.enabled && !mutedAll} onCheckedChange={val => handleToggleConfig(c.id, val)} disabled={mutedAll} className="data-[state=checked]:bg-accent" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Delivery Performance ── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">Delivery Performance — Today</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border overflow-hidden">
          {deliveryStats.map(d => (
            <div key={d.channel} className="p-5 md:p-6 space-y-4 hover:bg-secondary/20 transition-all border-l-4 border-l-transparent hover:border-l-accent/30">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-3 text-accent bg-accent/10 px-3 py-1.5 rounded-xl border border-accent/20">
                  {d.icon}
                  <span className="text-[11px] font-bold uppercase tracking-widest text-foreground">{d.channel}</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-heading text-accent shadow-glow">{d.rate}%</span>
                  <p className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground">success rate</p>
                </div>
              </div>
              <Progress value={d.rate} className="h-1.5 shadow-sm" />
              <div className="flex justify-between items-center text-[10px] font-mono text-muted-foreground font-bold tracking-tight">
                <div className="flex gap-4">
                  <span><span className="text-success">{d.delivered}</span> <span className="opacity-50">OK</span></span>
                  <span><span className="text-destructive">{d.failed}</span> <span className="opacity-50">ERR</span></span>
                </div>
                <span className="bg-secondary/50 px-2 py-0.5 rounded">{d.sent} SENT</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Charts: Volume by Hour + Weekly Trend ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-heading text-lg text-foreground">Volume by Hour</h3>
            <div className="flex items-center gap-3 text-xs font-body text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-info inline-block" /> SMS</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-accent inline-block" /> Push</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground font-body mb-4">Breakdown by channel</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hourlyNotifications}>
              <XAxis dataKey="hour" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              <Bar dataKey="sms" fill="hsl(200, 60%, 50%)" radius={[4, 4, 0, 0]} stackId="a" name="SMS" />
              <Bar dataKey="push" fill="hsl(38, 65%, 55%)" radius={[4, 4, 0, 0]} stackId="a" name="Push" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-heading text-lg text-foreground">Weekly Send Trend</h3>
            <span className="text-xs text-success font-body bg-success/10 px-2 py-0.5 rounded-full">+8% vs last week</span>
          </div>
          <p className="text-xs text-muted-foreground font-body mb-4">Total notifications sent per day</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyTrend}>
              <XAxis dataKey="day" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="sent" stroke="hsl(38, 65%, 55%)" strokeWidth={2.5} dot={{ fill: "hsl(38, 65%, 55%)", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Scheduled Notifications ── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Scheduled Notifications</h3>
          </div>
          <Button variant="gold-outline" size="sm" className="font-body text-xs" onClick={() => toast.info("Scheduler coming soon.")}>
            <Plus className="h-3 w-3 mr-1" /> Schedule
          </Button>
        </div>
        <div className="divide-y divide-border">
          {scheduled.map(s => (
            <div key={s.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center gap-5 hover:bg-secondary/30 transition-all group">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-10 h-10 rounded-2xl bg-accent/5 border border-accent/20 flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110">
                  <Clock className="h-4 w-4 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-body font-bold text-foreground mb-1 group-hover:text-accent transition-colors">{s.title}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 bg-secondary px-2 py-0.5 rounded">
                      <Calendar className="h-3 w-3" /> {s.time}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 bg-secondary px-2 py-0.5 rounded">
                      <Smartphone className="h-3 w-3" /> {s.channel}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent/70 flex items-center gap-1.5 bg-accent/5 px-2 py-0.5 rounded">
                      <Users className="h-3 w-3" /> {s.target}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-5 flex-shrink-0 border-t sm:border-t-0 border-border/50 pt-3 sm:pt-0">
                <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-xl ${s.status === "sent" ? "bg-success/15 text-success border border-success/30" : "bg-warning/15 text-warning border border-warning/30"}`}>
                  {s.status}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    className="md:opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-accent transition-all p-2 hover:bg-accent/10 rounded-lg"
                    title="Edit schedule"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    className="md:opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-2 hover:bg-destructive/10 rounded-lg"
                    onClick={() => handleDeleteScheduled(s.id)}
                    title="Dismiss"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Message Templates ── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Message Templates</h3>
            <span className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-body">
              {templates.filter(t => t.active).length} active
            </span>
          </div>
          <Button variant="gold-outline" size="sm" className="font-body text-xs" onClick={() => toast.info("Template editor opening soon.")}>
            <Plus className="h-3 w-3 mr-1" /> New Template
          </Button>
        </div>
        <div className="divide-y divide-border">
          {templates.map(t => (
            <div key={t.id} className="p-4 hover:bg-secondary/30 transition-colors group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{t.emoji}</span>
                  <div>
                    <p className="text-sm font-body font-semibold text-foreground">{t.name}</p>
                    {t.sent > 0 && (
                      <p className="text-xs text-muted-foreground font-body flex items-center gap-1 mt-0.5">
                        <ArrowUpRight className="h-3 w-3 text-accent" /> {t.sent.toLocaleString()} sends
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost" size="sm"
                    className="h-7 text-xs font-body text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    disabled={sendingTest === t.id}
                    onClick={() => handleSendTest(t.id, t.name)}
                  >
                    {sendingTest === t.id ? <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> : <Send className="h-3 w-3 mr-1" />}
                    Test
                  </Button>
                  <button
                    onClick={() => handleOpenTemplateEdit(t)}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-accent transition-all p-1 rounded"
                    title="Edit template"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setTemplates(prev => prev.map(x => x.id === t.id ? { ...x, active: !x.active } : x));
                      toast(t.active ? `"${t.name}" deactivated` : `"${t.name}" activated`);
                    }}
                    className={`text-xs font-body px-2 py-0.5 rounded-full transition-colors ${t.active ? "bg-success/20 text-success hover:bg-success/30" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}
                  >
                    {t.active ? "Active" : "Inactive"}
                  </button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground font-body font-mono bg-secondary/50 rounded-md px-3 py-2 leading-relaxed">{t.preview}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Broadcast Modal ── */}
      <Dialog open={showBroadcastModal} onOpenChange={setShowBroadcastModal}>
        <DialogContent className="bg-card border-border text-foreground font-body">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent" /> Broadcast Message
            </DialogTitle>
            <DialogDescription className="text-muted-foreground font-body text-sm">
              Send an instant notification to all active visitors in the queue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-body text-foreground">Channel</Label>
              <div className="flex gap-2">
                {(["SMS", "Push", "Both"] as const).map(ch => (
                  <button
                    key={ch}
                    onClick={() => setBroadcastChannel(ch)}
                    className={`flex-1 py-2 text-xs font-body rounded-md border transition-colors ${broadcastChannel === ch ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground hover:border-accent/50"}`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-body text-foreground">Message</Label>
              <textarea
                value={broadcastMsg}
                onChange={e => setBroadcastMsg(e.target.value)}
                placeholder="e.g. Counter 2 is now open. Please proceed..."
                rows={4}
                className="w-full bg-secondary border border-border rounded-md p-3 text-sm font-body text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <div className="flex justify-between items-center">
                <span className={`text-xs font-body ${broadcastMsg.length > 140 ? "text-warning" : "text-muted-foreground"}`}>
                  {broadcastMsg.length}/160
                </span>
              </div>
            </div>
            <div className="bg-accent/10 border border-accent/20 rounded-md p-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-accent flex-shrink-0" />
              <p className="text-xs font-body text-muted-foreground">
                Estimated reach: <span className="text-accent font-semibold">~{notifications.length * 6} visitors</span> across all branches via {broadcastChannel}.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="gold" className="font-body flex-1" onClick={handleBroadcast} disabled={isBroadcasting}>
                <Send className="h-4 w-4 mr-2" /> {isBroadcasting ? "Sending..." : "Send Broadcast"}
              </Button>
              <Button variant="ghost" className="font-body" onClick={() => setShowBroadcastModal(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Template Editor Modal ── */}
      {editingTemplate && (
        <Dialog open={!!editingTemplate} onOpenChange={() => setEditingTemplate(null)}>
          <DialogContent className="bg-card border-border text-foreground font-body">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl flex items-center gap-2">
                <Edit3 className="h-5 w-5 text-accent" /> Edit: {editingTemplate.name}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground font-body text-sm">
                Use <code className="text-accent bg-accent/10 px-1 rounded">{"{name}"}</code>, <code className="text-accent bg-accent/10 px-1 rounded">{"{time}"}</code>, <code className="text-accent bg-accent/10 px-1 rounded">{"{position}"}</code> as placeholders.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-sm font-body text-foreground">Message Body</Label>
                <textarea
                  value={editPreview}
                  onChange={e => setEditPreview(e.target.value)}
                  rows={4}
                  className="w-full bg-secondary border border-border rounded-md p-3 text-sm font-body text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
              <div className="bg-secondary/60 border border-border rounded-md p-3">
                <p className="text-xs text-muted-foreground font-body mb-1">Preview with sample data:</p>
                <p className="text-sm font-body text-foreground font-mono">
                  {editPreview
                    .replace("{name}", "Ahmed")
                    .replace("{time}", "5")
                    .replace("{position}", "3")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="gold" className="font-body flex-1" onClick={handleSaveTemplate}>
                  <Save className="h-4 w-4 mr-2" /> Save Template
                </Button>
                <Button variant="ghost" className="font-body" onClick={() => setEditingTemplate(null)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Notifications;
