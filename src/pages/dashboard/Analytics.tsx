import {
  BarChart3, Clock, Users, Smile, TrendingUp, MapPin, Download,
  ArrowUpRight, ArrowDownRight, RefreshCw, BrainCircuit, Trophy,
  Zap, Target, Star, Activity, ChevronRight, Building2, Landmark,
  PlaneTakeoff, TrendingDown, AlertCircle, Award, Medal, Crown
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, RadarChart,
  Radar, PolarGrid, PolarAngleAxis
} from "recharts";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

/* ─── Data ────────────────────────────────────────────────────── */
const trafficData = [
  { day: "Mon", visitors: 310, prev: 290 }, { day: "Tue", visitors: 295, prev: 278 },
  { day: "Wed", visitors: 340, prev: 320 }, { day: "Thu", visitors: 380, prev: 355 },
  { day: "Fri", visitors: 350, prev: 330 }, { day: "Sat", visitors: 190, prev: 185 },
  { day: "Sun", visitors: 120, prev: 115 },
];

const branches = [
  { name: "Main Branch", BranchIcon: Building2, avgWait: "7.2 min", traffic: 380, satisfaction: 92, trend: "+5%", status: "normal", efficiency: 88 },
  { name: "Downtown", BranchIcon: Landmark, avgWait: "10.5 min", traffic: 295, satisfaction: 87, trend: "-2%", status: "busy", efficiency: 72 },
  { name: "Airport Kiosk", BranchIcon: PlaneTakeoff, avgWait: "4.1 min", traffic: 520, satisfaction: 95, trend: "+8%", status: "normal", efficiency: 96 },
];

const waitTimeTrend = [
  { week: "W1", wait: 12.5, target: 8 }, { week: "W2", wait: 11.2, target: 8 },
  { week: "W3", wait: 10.1, target: 8 }, { week: "W4", wait: 9.3, target: 8 },
  { week: "W5", wait: 8.4, target: 8 }, { week: "W6", wait: 7.8, target: 8 },
];

const satisfactionBreakdown = [
  { name: "Very Satisfied", value: 45 },
  { name: "Satisfied", value: 32 },
  { name: "Neutral", value: 15 },
  { name: "Dissatisfied", value: 8 },
];
const SAT_COLORS = ["hsl(142, 60%, 40%)", "hsl(38, 65%, 55%)", "hsl(200, 60%, 50%)", "hsl(0, 62%, 45%)"];

const hourlyTraffic = [
  { hour: "8AM", main: 15, downtown: 10, airport: 25 },
  { hour: "9AM", main: 30, downtown: 22, airport: 40 },
  { hour: "10AM", main: 45, downtown: 38, airport: 55 },
  { hour: "11AM", main: 55, downtown: 50, airport: 65 },
  { hour: "12PM", main: 60, downtown: 55, airport: 70 },
  { hour: "1PM", main: 50, downtown: 45, airport: 60 },
  { hour: "2PM", main: 42, downtown: 35, airport: 52 },
  { hour: "3PM", main: 38, downtown: 30, airport: 45 },
  { hour: "4PM", main: 30, downtown: 25, airport: 38 },
  { hour: "5PM", main: 20, downtown: 15, airport: 28 },
];

const topServices = [
  { service: "General Consultation", count: 245, pct: 32, trend: "+4%" },
  { service: "Check-in / Registration", count: 198, pct: 26, trend: "+2%" },
  { service: "Payment Processing", count: 152, pct: 20, trend: "-1%" },
  { service: "Customer Support", count: 114, pct: 15, trend: "+6%" },
  { service: "Other", count: 53, pct: 7, trend: "—" },
];

const peakHours = [
  { location: "Main Branch", peak: "11:30 AM", visitors: 55, PeakIcon: Building2 },
  { location: "Downtown", peak: "12:00 PM", visitors: 55, PeakIcon: Landmark },
  { location: "Airport Kiosk", peak: "10:00 AM", visitors: 65, PeakIcon: PlaneTakeoff },
];

const operatorLeaderboard = [
  { rank: 1, name: "Sarah K.", served: 48, avgTime: "6.2 min", rating: 4.9, BadgeIcon: Crown, badgeColor: "text-warning" },
  { rank: 2, name: "James M.", served: 44, avgTime: "7.1 min", rating: 4.7, BadgeIcon: Medal, badgeColor: "text-muted-foreground" },
  { rank: 3, name: "Priya R.", served: 41, avgTime: "6.8 min", rating: 4.6, BadgeIcon: Award, badgeColor: "text-accent" },
  { rank: 4, name: "Carlos V.", served: 38, avgTime: "8.0 min", rating: 4.4, BadgeIcon: null, badgeColor: "" },
  { rank: 5, name: "Aisha N.", served: 35, avgTime: "8.5 min", rating: 4.3, BadgeIcon: null, badgeColor: "" },
];

const conversionFunnel = [
  { stage: "Visitors Entered", count: 1195, pct: 100, color: "hsl(38, 65%, 55%)" },
  { stage: "Joined Queue", count: 1020, pct: 85, color: "hsl(200, 60%, 50%)" },
  { stage: "Stayed in Queue", count: 918, pct: 77, color: "hsl(142, 60%, 40%)" },
  { stage: "Successfully Served", count: 872, pct: 73, color: "hsl(142, 60%, 52%)" },
  { stage: "Rated Experience", count: 524, pct: 44, color: "hsl(38, 65%, 70%)" },
];

const radarData = [
  { metric: "Efficiency", score: 88 }, { metric: "Speed", score: 82 },
  { metric: "Satisfaction", score: 91 }, { metric: "Capacity", score: 76 },
  { metric: "Staff Util.", score: 84 }, { metric: "AI Coverage", score: 94 },
];

const aiInsights = [
  { icon: TrendingUp, title: "Peak forecasted at 11:30 AM", desc: "Consider opening Counter 4 by 11:15 AM to prevent 15-min overrun.", confidence: 94, color: "text-accent" },
  { icon: AlertCircle, title: "Downtown wait elevated", desc: "Current 10.5 min avg is 31% above target. Recommend priority routing.", confidence: 88, color: "text-warning" },
  { icon: Target, title: "Airport Kiosk outperforming", desc: "95% satisfaction and 4.1 min wait. Share workflow as template.", confidence: 97, color: "text-success" },
];

const DATE_RANGES = ["Today", "This Week", "This Month", "Last 3 Months"] as const;

const tooltipStyle = {
  backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)",
  borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web",
};

/* ─── Component ────────────────────────────────────────────────── */
const Analytics = () => {
  const [dateRange, setDateRange] = useState<typeof DATE_RANGES[number]>("This Week");
  const [branchFilter, setBranchFilter] = useState<string>("All");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showPrev, setShowPrev] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    toast.promise(new Promise(res => setTimeout(res, 1500)), {
      loading: "Syncing latest data...",
      success: () => { setIsRefreshing(false); return "Analytics updated."; },
      error: "Refresh failed.",
    });
  };

  const handleExport = () => {
    const csv = ["Day,Visitors,Prev", ...trafficData.map(d => `${d.day},${d.visitors},${d.prev}`)].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `analytics-${dateRange.toLowerCase().replace(" ", "-")}.csv`;
    a.click();
    toast.success("Report downloaded as CSV");
  };

  const displayedBranches = branchFilter === "All" ? branches : branches.filter(b => b.name === branchFilter);

  return (
    <div className="space-y-6">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-heading text-foreground">Business Analytics</h1>
            <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Performance insights across all locations</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="gold-outline" size="sm" className="font-body text-xs h-9" onClick={handleExport}>
              <Download className="h-3.5 w-3.5 mr-1.5" /> Export Report
            </Button>
            <Button variant="secondary" size="icon" className={`h-9 w-9 ${isRefreshing ? "animate-spin text-accent" : ""}`} onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-secondary/30 rounded-xl p-1 w-full overflow-x-auto no-scrollbar border border-border/50">
          {DATE_RANGES.map(r => (
            <button key={r} onClick={() => { setDateRange(r); toast(`Showing data for: ${r}`); }}
              className={`text-xs font-body px-4 py-2 rounded-lg transition-all whitespace-nowrap flex-1 sm:flex-none ${dateRange === r ? "bg-card text-accent shadow-md border border-border/50" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avg Wait Time" value="7.8 min" icon={<Clock className="h-5 w-5" />} trend={{ value: "15% better", positive: true }} />
        <StatCard title="Daily Traffic" value="1,195" icon={<Users className="h-5 w-5" />} trend={{ value: "8% increase", positive: true }} />
        <StatCard title="Satisfaction" value="91%" icon={<Smile className="h-5 w-5" />} glow />
        <StatCard title="Total Served" value="7,620" icon={<BarChart3 className="h-5 w-5" />} subtitle="This week" />
      </div>

      {/* ── AI Insights ─────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-accent/10 via-card to-card border border-accent/20 rounded-lg p-5">
        <div className="flex items-center gap-2 mb-4">
          <BrainCircuit className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">AI-Generated Insights</h3>
          <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full font-body ml-auto">Live</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {aiInsights.map((ins, i) => {
            const InsIcon = ins.icon;
            return (
              <div key={i} className="bg-secondary/60 border border-border rounded-lg p-4 hover:border-accent/30 transition-colors cursor-pointer group"
                onClick={() => toast.info(ins.title, { description: ins.desc })}>
                <div className="flex items-start justify-between mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${ins.color.replace('text-', 'bg-')}/15`}>
                    <InsIcon className={`h-4 w-4 ${ins.color}`} />
                  </div>
                  <span className="text-xs font-body font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">{ins.confidence}%</span>
                </div>
                <p className="text-sm font-body font-semibold text-foreground group-hover:text-accent transition-colors">{ins.title}</p>
                <p className="text-xs text-muted-foreground font-body mt-1 leading-relaxed">{ins.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Traffic + Wait Time ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-heading text-lg text-foreground">Weekly Foot Traffic</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowPrev(!showPrev)}
                className={`text-xs font-body px-2 py-0.5 rounded-full border transition-colors ${showPrev ? "border-accent text-accent bg-accent/10" : "border-border text-muted-foreground"}`}>
                vs Last Week
              </button>
              <span className="text-xs text-success font-body bg-success/10 px-2 py-0.5 rounded-full">+8%</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground font-body mb-4">{dateRange}</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trafficData}>
              <XAxis dataKey="day" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              {showPrev && <Bar dataKey="prev" fill="hsl(38, 65%, 55%)" opacity={0.25} radius={[4, 4, 0, 0]} name="Last Week" />}
              <Bar dataKey="visitors" fill="hsl(38, 65%, 55%)" radius={[4, 4, 0, 0]} name="This Week" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-heading text-lg text-foreground">Wait Time Improvement</h3>
            <span className="text-xs text-success font-body bg-success/10 px-2 py-0.5 rounded-full">↓ 37.6% reduction</span>
          </div>
          <p className="text-xs text-muted-foreground font-body mb-4">6-week avg vs 8-min target</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={waitTimeTrend}>
              <defs>
                <linearGradient id="colorWait" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(142, 60%, 40%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(142, 60%, 40%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} unit=" min" />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="target" stroke="hsl(0, 62%, 45%)" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="Target" />
              <Area type="monotone" dataKey="wait" stroke="hsl(142, 60%, 40%)" fillOpacity={1} fill="url(#colorWait)" strokeWidth={2.5} name="Actual" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Satisfaction + Top Services ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Smile className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Customer Satisfaction</h3>
            <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full font-body ml-auto">91% overall</span>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="relative flex-shrink-0 w-[140px] h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={satisfactionBreakdown} cx="50%" cy="50%" innerRadius={42} outerRadius={65} paddingAngle={3} dataKey="value">
                    {satisfactionBreakdown.map((_, i) => <Cell key={i} fill={SAT_COLORS[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-xl font-heading text-accent shadow-glow">91%</p>
                  <p className="text-[10px] text-muted-foreground font-body uppercase tracking-tighter">Score</p>
                </div>
              </div>
            </div>
            <div className="space-y-4 flex-1 w-full">
              {satisfactionBreakdown.map((s, i) => (
                <div key={s.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-body">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: SAT_COLORS[i] }} />
                      <span className="text-foreground font-semibold">{s.name}</span>
                    </div>
                    <span className="text-muted-foreground font-bold">{s.value}%</span>
                  </div>
                  <Progress value={s.value} className="h-1.5" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Top Services</h3>
          </div>
          <div className="p-4 space-y-4">
            {topServices.map((s, i) => (
              <div key={s.service} className="space-y-1.5">
                <div className="flex justify-between text-xs font-body">
                  <span className="text-foreground font-semibold flex items-center gap-1.5">
                    <span className="text-muted-foreground w-4">#{i + 1}</span> {s.service}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-body ${s.trend.startsWith("+") ? "text-success" : s.trend === "—" ? "text-muted-foreground" : "text-destructive"}`}>{s.trend}</span>
                    <span className="text-muted-foreground">{s.count} · {s.pct}%</span>
                  </div>
                </div>
                <Progress value={s.pct * (100 / 32)} className="h-1.5" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Hourly Traffic by Location ──────────────────────────── */}
      <div className="bg-card border border-border rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-base sm:text-lg text-foreground">Hourly Traffic by Location</h3>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {[{ label: "Main", color: "hsl(38, 65%, 55%)" }, { label: "Downtown", color: "hsl(200, 60%, 50%)" }, { label: "Airport", color: "hsl(142, 60%, 40%)" }].map(l => (
              <div key={l.label} className="flex items-center gap-2">
                <div className="w-6 h-1 rounded" style={{ backgroundColor: l.color }} />
                <span className="text-[10px] sm:text-xs font-body text-muted-foreground font-bold uppercase tracking-wider">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={hourlyTraffic}>
            <XAxis dataKey="hour" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip cursor={false} contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="main" stroke="hsl(38, 65%, 55%)" strokeWidth={2.5} name="Main" dot={false} />
            <Line type="monotone" dataKey="downtown" stroke="hsl(200, 60%, 50%)" strokeWidth={2.5} name="Downtown" dot={false} />
            <Line type="monotone" dataKey="airport" stroke="hsl(142, 60%, 40%)" strokeWidth={2.5} name="Airport" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Conversion Funnel + Radar ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-5">
            <Target className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Visitor Conversion Funnel</h3>
          </div>
          <div className="space-y-3">
            {conversionFunnel.map((stage, i) => (
              <div key={stage.stage}>
                <div className="flex justify-between text-xs font-body mb-1.5">
                  <span className="text-foreground font-semibold">{stage.stage}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{stage.count.toLocaleString()}</span>
                    <span className="font-semibold" style={{ color: stage.color }}>{stage.pct}%</span>
                  </div>
                </div>
                <div className="relative h-6 bg-secondary rounded-md overflow-hidden">
                  <div
                    className="h-full rounded-md transition-all duration-700 flex items-center justify-end pr-2"
                    style={{ width: `${stage.pct}%`, backgroundColor: stage.color, opacity: 0.85 }}
                  />
                </div>
                {i < conversionFunnel.length - 1 && (
                  <p className="text-[10px] text-muted-foreground font-body mt-1 text-right">
                    {((conversionFunnel[i + 1].count / stage.count) * 100).toFixed(0)}% proceeded
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Performance Radar</h3>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke="hsl(30, 20%, 25%)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "hsl(30, 25%, 55%)", fontSize: 11, fontFamily: "Titillium Web" }} />
              <Radar name="Score" dataKey="score" stroke="hsl(38, 65%, 55%)" fill="hsl(38, 65%, 55%)" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Location Comparison ─────────────────────────────────── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <h3 className="font-heading text-lg text-foreground">Location Comparison</h3>
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1 w-full md:w-auto overflow-x-auto no-scrollbar">
            {["All", "Main Branch", "Downtown", "Airport Kiosk"].map(b => (
              <button key={b} onClick={() => setBranchFilter(b)}
                className={`text-[11px] font-body px-3 py-1.5 rounded-md transition-all whitespace-nowrap flex-1 md:flex-none ${branchFilter === b ? "bg-card text-accent shadow-sm border border-border/50" : "text-muted-foreground hover:text-foreground"}`}>
                {b === "All" ? "All Locations" : b}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {displayedBranches.map(b => {
            const BIcon = b.BranchIcon;
            return (
              <div key={b.name} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center gap-5 hover:bg-secondary/30 transition-colors cursor-pointer group" onClick={() => toast.info(`Drill-down: ${b.name}`)}>
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 border border-accent/20">
                    <BIcon className="h-5 w-5 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <p className="text-sm font-body font-bold text-foreground group-hover:text-accent transition-colors truncate">{b.name}</p>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${b.status === "busy" ? "bg-warning/20 text-warning" : "bg-success/20 text-success"}`}>{b.status}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-body text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Clock className="h-3 w-3 text-accent/70" /> {b.avgWait} avg</span>
                      <span className="flex items-center gap-1.5"><Users className="h-3 w-3 text-accent/70" /> {b.traffic} visitors</span>
                      <span className="flex items-center gap-1.5"><Smile className="h-3.5 w-3.5 text-accent/70" /> {b.satisfaction}% score</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 flex-shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-border/50">
                  <span className={`text-sm font-body font-bold flex items-center gap-1 ${b.trend.startsWith("+") ? "text-success" : "text-destructive"}`}>
                    {b.trend.startsWith("+") ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    {b.trend}
                  </span>
                  <div className="w-28">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter text-muted-foreground mb-1">
                      <span>Efficiency</span><span>{b.efficiency}%</span>
                    </div>
                    <Progress value={b.efficiency} className="h-1.5 shadow-sm" />
                  </div>
                </div>
                <ChevronRight className="hidden md:block h-5 w-5 text-muted-foreground opacity-30 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Operator Leaderboard ────────────────────────────────── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Trophy className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">Operator Leaderboard</h3>
          <span className="text-xs text-muted-foreground font-body ml-auto">Today's performance</span>
        </div>
        <div className="divide-y divide-border">
          {operatorLeaderboard.map(op => {
            const BdgIcon = op.BadgeIcon;
            return (
              <div key={op.rank} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-secondary/30 transition-colors group">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-8 flex items-center justify-center flex-shrink-0">
                    {BdgIcon
                      ? <BdgIcon className={`h-6 w-6 ${op.badgeColor} drop-shadow-glow-gold`} />
                      : <span className="text-sm font-body font-bold text-muted-foreground">#{op.rank}</span>}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center text-xs font-bold text-accent flex-shrink-0 group-hover:scale-105 transition-transform">
                    {op.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-body font-bold text-foreground">{op.name}</p>
                    <p className="text-[11px] text-muted-foreground font-body">Efficiency: <span className="text-accent font-semibold">{op.avgTime} per visitor</span></p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-8 flex-shrink-0 pl-12 sm:pl-0 border-t sm:border-t-0 border-border/10 pt-3 sm:pt-0">
                  <div className="text-center sm:text-right">
                    <p className="text-base font-bold font-body text-accent">{op.served}</p>
                    <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">served today</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-warning/10 px-2 py-1 rounded-lg border border-warning/20">
                    <Star className="h-3.5 w-3.5 text-warning fill-warning" />
                    <span className="text-sm font-bold font-body text-foreground">{op.rating}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Peak Hours ──────────────────────────────────────────── */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Zap className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">Peak Hours by Location</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {peakHours.map(p => {
            const PIcon = p.PeakIcon;
            return (
              <div key={p.location} className="p-6 text-center space-y-3 hover:bg-secondary/30 transition-colors group cursor-pointer" onClick={() => toast.info(`${p.location}: ${p.visitors} visitors at peak ${p.peak}`)}>
                <div className="w-12 h-12 rounded-full bg-accent/15 border border-accent/20 flex items-center justify-center mx-auto group-hover:bg-accent/25 transition-colors">
                  <PIcon className="h-6 w-6 text-accent" />
                </div>
                <p className="text-xs text-muted-foreground font-body">{p.location}</p>
                <p className="text-2xl font-semibold font-body text-accent group-hover:scale-105 transition-transform inline-block">{p.peak}</p>
                <div>
                  <div className="bg-accent/10 border border-accent/20 rounded-full px-3 py-1 inline-block">
                    <p className="text-xs font-body"><span className="text-accent font-semibold">{p.visitors}</span> <span className="text-muted-foreground">visitors at peak</span></p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
