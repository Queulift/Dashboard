import { Users, Clock, Activity, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight, MapPin, Zap, Upload, FileUp } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import AIProcessingWidget from "@/components/dashboard/AIProcessingWidget";
import SystemHealthWidget from "@/components/dashboard/SystemHealthWidget";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const hourlyData = [
  { time: "8AM", visitors: 12 }, { time: "9AM", visitors: 28 }, { time: "10AM", visitors: 45 },
  { time: "11AM", visitors: 62 }, { time: "12PM", visitors: 78 }, { time: "1PM", visitors: 65 },
  { time: "2PM", visitors: 52 }, { time: "3PM", visitors: 70 }, { time: "4PM", visitors: 58 },
  { time: "5PM", visitors: 35 }, { time: "6PM", visitors: 18 },
];

const serviceDistribution = [
  { name: "Check-in", value: 35 },
  { name: "Consultation", value: 28 },
  { name: "Payment", value: 20 },
  { name: "Support", value: 17 },
];
const PIE_COLORS = ["hsl(38, 65%, 55%)", "hsl(30, 50%, 40%)", "hsl(200, 60%, 50%)", "hsl(142, 60%, 40%)"];

const recentActivity = [
  { action: "Queue #Q-142 served", time: "Just now", icon: <ArrowUpRight className="h-3 w-3" /> },
  { action: "New visitor joined Queue A", time: "2 min ago", icon: <ArrowUpRight className="h-3 w-3" /> },
  { action: "Counter 3 opened by staff", time: "5 min ago", icon: <Zap className="h-3 w-3" /> },
  { action: "AI adjusted slot capacity", time: "8 min ago", icon: <TrendingUp className="h-3 w-3" /> },
  { action: "SMS reminder batch sent", time: "12 min ago", icon: <ArrowDownRight className="h-3 w-3" /> },
  { action: "Peak hour alert triggered", time: "15 min ago", icon: <AlertTriangle className="h-3 w-3" /> },
];

const branchStatus = [
  { name: "Main Branch", queue: 14, wait: "8 min", load: 72, status: "normal" },
  { name: "Downtown", queue: 22, wait: "14 min", load: 89, status: "busy" },
  { name: "Airport Kiosk", queue: 6, wait: "3 min", load: 35, status: "quiet" },
];

const Overview = () => {
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleAcknowledge = () => {
    setAlertDismissed(true);
    toast.success("Peak alert acknowledged", {
      description: "AI engine has been notified and counter management protocols are active.",
    });
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      toast.promise(
        new Promise((resolve) => setTimeout(resolve, 2000)),
        {
          loading: `Uploading ${file.name}...`,
          success: `${file.name} processed and integrated successfully.`,
          error: "Failed to process file.",
        }
      );
    }
  };

  const handleConnectStream = () => {
    setIsConnecting(true);
    toast.loading("Establishing connection...", { id: "stream-connect" });

    setTimeout(() => {
      setIsConnecting(false);
      toast.success("Live stream connected", {
        id: "stream-connect",
        description: "Branch A-12 sensors are now feeding real-time data.",
      });
    }, 2500);
  };

  const handleBranchClick = (branchName: string) => {
    navigate(`/dashboard/analytics?branch=${encodeURIComponent(branchName)}`);
    toast.info(`Switched context to ${branchName}`);
  };

  const handleActivityClick = (action: string) => {
    if (action.includes("Queue")) {
      navigate("/dashboard/live-queue");
    } else if (action.includes("AI") || action.includes("Forecast")) {
      navigate("/dashboard/forecasting");
    } else if (action.includes("alert")) {
      navigate("/dashboard/notifications");
    } else {
      toast(`Details for: ${action}`);
    }
  };

  const handleStatClick = (path: string) => {
    navigate(path);
  };

  return (
    <div className="space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".csv,.json"
        onChange={handleFileChange}
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">Command Center</h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Real-time queue intelligence overview</p>
        </div>
        <div className="flex items-center gap-2 bg-secondary/30 px-3 py-1.5 rounded-full border border-border/50 w-fit">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse-gold flex-shrink-0" />
          <span className="text-[10px] sm:text-xs text-muted-foreground font-body whitespace-nowrap">Last updated: just now</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cursor-pointer" onClick={() => handleStatClick("/dashboard/live-queue")}>
          <StatCard title="Active Visitors" value={142} icon={<Users className="h-5 w-5" />} trend={{ value: "12% vs yesterday", positive: true }} glow />
        </div>
        <div className="cursor-pointer" onClick={() => handleStatClick("/dashboard/analytics")}>
          <StatCard title="Avg Wait Time" value="8.4 min" icon={<Clock className="h-5 w-5" />} trend={{ value: "2.1 min improvement", positive: true }} />
        </div>
        <div className="cursor-pointer" onClick={() => handleStatClick("/dashboard/infrastructure")}>
          <StatCard title="Queue Throughput" value="94%" icon={<Activity className="h-5 w-5" />} subtitle="Last hour" />
        </div>
        <div className="cursor-pointer" onClick={() => handleStatClick("/dashboard/forecasting")}>
          <StatCard title="Peak Forecast" value="2:30 PM" icon={<TrendingUp className="h-5 w-5" />} subtitle="Predicted peak hour" />
        </div>
      </div>

      {/* Peak Alert */}
      {!alertDismissed && (
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3 flex-1">
            <AlertTriangle className="h-5 w-5 text-accent flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-body font-semibold text-foreground">Peak Hour Alert</p>
              <p className="text-xs text-muted-foreground font-body leading-relaxed">AI predicts a surge at 2:30 PM. Consider opening additional counters.</p>
            </div>
          </div>
          <Button
            variant="gold"
            size="sm"
            className="font-body text-xs w-full sm:w-auto h-9 sm:h-8"
            onClick={handleAcknowledge}
          >
            Acknowledge
          </Button>
        </div>
      )}

      {/* Chart + System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="font-heading text-lg text-foreground mb-4">Visitor Flow Today</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={hourlyData}>
              <defs>
                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(38, 65%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(38, 65%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={false}
                contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }}
              />
              <Area type="monotone" dataKey="visitors" stroke="hsl(38, 65%, 55%)" fillOpacity={1} fill="url(#colorVisitors)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-4">
          <SystemHealthWidget />
        </div>
      </div>

      {/* Service Distribution + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="font-heading text-lg text-foreground mb-4">Service Distribution</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-[140px] h-[140px] flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={serviceDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                    {serviceDistribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Services</span>
              </div>
            </div>
            <div className="space-y-2.5 flex-1 w-full">
              {serviceDistribution.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                    <span className="text-xs font-body text-foreground truncate">{s.name}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground font-bold">{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 border-b border-border">
            <h3 className="font-heading text-lg text-foreground">Recent Activity</h3>
          </div>
          <div className="divide-y divide-border">
            {recentActivity.map((a, i) => (
              <div
                key={i}
                className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/30 transition-colors cursor-pointer group"
                onClick={() => handleActivityClick(a.action)}
              >
                <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                  {a.icon}
                </div>
                <span className="text-sm font-body text-foreground flex-1">{a.action}</span>
                <span className="text-xs text-muted-foreground font-body">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Branch Status */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <MapPin className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">Branch Status</h3>
        </div>
        <div className="divide-y divide-border">
          {branchStatus.map((b) => (
            <div
              key={b.name}
              className="p-4 flex flex-col md:flex-row md:items-center gap-4 md:gap-8 hover:bg-secondary/30 transition-colors cursor-pointer group"
              onClick={() => handleBranchClick(b.name)}
            >
              <div className="flex items-center justify-between md:w-48 flex-shrink-0">
                <div className="min-w-0">
                  <p className="text-sm font-body font-semibold text-foreground group-hover:text-accent transition-colors truncate">{b.name}</p>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-1 inline-block ${b.status === "busy" ? "bg-destructive/20 text-destructive" :
                    b.status === "quiet" ? "bg-success/20 text-success" :
                      "bg-accent/20 text-accent"
                    }`}>{b.status}</span>
                </div>
                <div className="md:hidden text-right">
                  <p className="text-sm font-body text-foreground font-bold">{b.queue}</p>
                  <p className="text-[10px] text-muted-foreground font-body">WAIT: {b.wait}</p>
                </div>
              </div>

              <div className="flex-1 space-y-1.5 w-full">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">
                  <span>Capacity Load</span>
                  <span>{b.load}%</span>
                </div>
                <Progress value={b.load} className="h-2" />
              </div>

              <div className="hidden md:block text-right w-28 flex-shrink-0">
                <p className="text-sm font-body text-foreground font-semibold">{b.queue} in queue</p>
                <p className="text-xs text-muted-foreground font-body">Avg wait: {b.wait}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Input Widget + AI Processing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-accent" />
            <h3 className="font-heading text-base sm:text-lg text-foreground">Data Input</h3>
          </div>
          <p className="text-xs text-muted-foreground font-body leading-relaxed">Upload queue CSV or connect a live booking stream to feed the AI engine.</p>
          <div
            className="border-2 border-dashed border-border rounded-lg p-6 sm:p-8 text-center hover:border-accent/40 transition-colors cursor-pointer group bg-secondary/10"
            onClick={handleUploadClick}
          >
            <FileUp className="h-8 w-8 text-muted-foreground mx-auto mb-3 group-hover:text-accent transition-colors" />
            <p className="text-sm font-body text-foreground font-semibold">Drop your CSV file here</p>
            <p className="text-xs text-muted-foreground font-body mt-1">or click to browse · Max 10MB</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="gold"
              size="sm"
              className="font-body flex-1 h-9"
              onClick={handleUploadClick}
            >
              Upload CSV
            </Button>
            <Button
              variant="gold-outline"
              size="sm"
              className="font-body flex-1 h-9"
              onClick={handleConnectStream}
              disabled={isConnecting}
            >
              {isConnecting ? "Connecting..." : "Connect Stream"}
            </Button>
          </div>
        </div>

        <AIProcessingWidget />
      </div>
    </div>
  );
};

export default Overview;
