import {
  Cpu, Clock, Gauge, Server, Zap, Shield, HardDrive, RefreshCw,
  Play, Square, AlertTriangle, Terminal, Download, Trash2, RotateCcw
} from "lucide-react";
import AIProcessingWidget from "@/components/dashboard/AIProcessingWidget";
import SystemHealthWidget from "@/components/dashboard/SystemHealthWidget";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import InteractiveInfrastructure from "@/components/dashboard/InteractiveInfrastructure";
import { useState } from "react";
import { toast } from "sonner";

const initialLogs = [
  { time: "14:23:01", event: "Model inference completed", latency: "8ms", status: "ok" },
  { time: "14:22:58", event: "Queue prediction updated", latency: "12ms", status: "ok" },
  { time: "14:22:45", event: "Data pipeline sync", latency: "45ms", status: "ok" },
  { time: "14:22:30", event: "GPU batch processing", latency: "15ms", status: "ok" },
  { time: "14:22:15", event: "Anomaly detection scan", latency: "22ms", status: "warning" },
  { time: "14:22:00", event: "Cache invalidation", latency: "3ms", status: "ok" },
  { time: "14:21:45", event: "Database checkpoint", latency: "18ms", status: "ok" },
  { time: "14:21:30", event: "SSL cert validation", latency: "5ms", status: "ok" },
];

const latencyHistory = [
  { time: "14:00", latency: 4 }, { time: "14:05", latency: 3 }, { time: "14:10", latency: 5 },
  { time: "14:15", latency: 3 }, { time: "14:20", latency: 8 }, { time: "14:25", latency: 3 },
  { time: "14:30", latency: 4 },
];

const gpuHistory = [
  { time: "14:00", usage: 55 }, { time: "14:05", usage: 62 }, { time: "14:10", usage: 58 },
  { time: "14:15", usage: 70 }, { time: "14:20", usage: 67 }, { time: "14:25", usage: 72 },
  { time: "14:30", usage: 65 },
];

const initialServices = [
  { id: 1, name: "AI Prediction Engine", status: "running", uptime: "99.99%", version: "v3.2.1", memory: "4.2 GB" },
  { id: 2, name: "Queue Processing Service", status: "running", uptime: "99.97%", version: "v2.8.0", memory: "1.8 GB" },
  { id: 3, name: "Notification Gateway", status: "running", uptime: "99.95%", version: "v1.5.4", memory: "0.6 GB" },
  { id: 4, name: "Data Pipeline", status: "running", uptime: "99.98%", version: "v2.1.0", memory: "2.4 GB" },
  { id: 5, name: "Analytics Aggregator", status: "degraded", uptime: "99.82%", version: "v1.9.3", memory: "3.1 GB" },
];

const resourceUsage = [
  { resource: "CPU Cores", used: 12, total: 16, pct: 75 },
  { resource: "Memory", used: 28, total: 64, pct: 44, unit: "GB" },
  { resource: "GPU VRAM", used: 18, total: 24, pct: 75, unit: "GB" },
  { resource: "Storage", used: 340, total: 500, pct: 68, unit: "GB" },
  { resource: "Network I/O", used: 420, total: 1000, pct: 42, unit: "Mbps" },
];

const getResourceColor = (pct: number) => {
  if (pct >= 85) return "text-destructive";
  if (pct >= 70) return "text-warning";
  return "text-success";
};

const Infrastructure = () => {
  const [services, setServices] = useState(initialServices);
  const [logs, setLogs] = useState(initialLogs);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [restartingId, setRestartingId] = useState<number | null>(null);
  const [isStressTest, setIsStressTest] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");


  const handleRefreshLogs = () => {
    setIsRefreshing(true);
    toast.loading("Fetching latest logs...", { id: "log-refresh" });
    setTimeout(() => {
      const newLog = {
        time: new Date().toTimeString().slice(0, 8),
        event: isStressTest ? "High load detected - Autoscaling triggered" : "Health check passed",
        latency: isStressTest ? `${Math.floor(Math.random() * 50 + 40)}ms` : `${Math.floor(Math.random() * 15 + 2)}ms`,
        status: isStressTest ? "warning" : "ok",
      };
      setLogs(prev => [newLog, ...prev.slice(0, 7)]);
      setIsRefreshing(false);
      toast.success("Logs refreshed", { id: "log-refresh" });
    }, 1500);
  };

  const handleExportLogs = () => {
    const csv = ["Time,Event,Latency,Status", ...logs.map(l => `${l.time},${l.event},${l.latency},${l.status}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "processing-logs.csv";
    a.click();
    toast.success("Logs exported as CSV");
  };

  const handleClearLogs = () => {
    setLogs([]);
    toast("Logs cleared from view");
  };

  const handleRestartService = (id: number, name: string) => {
    setRestartingId(id);
    setServices(prev => prev.map(s => s.id === id ? { ...s, status: "restarting" } : s));
    toast.loading(`Restarting ${name}...`, { id: `restart-${id}` });
    setTimeout(() => {
      setServices(prev => prev.map(s => s.id === id ? { ...s, status: "running" } : s));
      setRestartingId(null);
      toast.success(`${name} restarted successfully`, { id: `restart-${id}`, description: "All health checks passed." });
    }, 3000);
  };

  const handleStopService = (id: number, name: string) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, status: "stopped" } : s));
    toast.error(`${name} stopped`, { description: "Service is offline. Traffic rerouted." });
  };

  const handleStartService = (id: number, name: string) => {
    toast.promise(
      new Promise((res) => {
        setTimeout(() => {
          setServices(prev => prev.map(s => s.id === id ? { ...s, status: "running" } : s));
          res(true);
        }, 2000);
      }),
      {
        loading: `Starting ${name}...`,
        success: `${name} is now online.`,
        error: "Failed to start service.",
      }
    );
  };

  const statusColors: Record<string, string> = {
    running: "bg-success/20 text-success",
    degraded: "bg-warning/20 text-warning",
    stopped: "bg-destructive/20 text-destructive",
    restarting: "bg-info/20 text-info",
  };

  const dotColors: Record<string, string> = {
    running: "bg-success",
    degraded: "bg-warning",
    stopped: "bg-destructive",
    restarting: "bg-info",
  };

  const runningCount = services.filter(s => s.status === "running").length;
  const degradedCount = services.filter(s => s.status !== "running" && s.status !== "stopped").length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">Infrastructure Health</h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">GPU-accelerated AI engine monitoring</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-secondary/30 px-3 py-1.5 rounded-xl border border-border/50 shadow-sm">
            <div className={`w-2 h-2 rounded-full ${isStressTest ? "bg-warning animate-pulse" : "bg-success shadow-glow-gold"}`} />
            <span className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-widest ${isStressTest ? "text-warning" : "text-success"}`}>
              {isStressTest ? "System Under Load" : `${runningCount}/${services.length} Operational`}
            </span>
          </div>
          {(degradedCount > 0 || isStressTest) && (
            <div className="flex items-center gap-2 bg-warning/10 border border-warning/20 px-3 py-1.5 rounded-xl shadow-sm animate-pulse">
              <AlertTriangle className="h-3.5 w-3.5 text-warning" />
              <span className="text-[10px] sm:text-[11px] text-warning font-bold uppercase tracking-widest">
                {isStressTest ? "Stress critical" : `${degradedCount} Maintenance`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="GPU Usage"
          value={isStressTest ? "94%" : "67%"}
          icon={<Cpu className="h-5 w-5" />}
          glow={isStressTest}
          trend={isStressTest ? { value: "High Load", positive: false } : undefined}
        />
        <StatCard
          title="Processing"
          value={isStressTest ? "58ms" : "12ms"}
          icon={<Clock className="h-5 w-5" />}
          trend={isStressTest ? { value: "Delayed", positive: false } : { value: "3ms faster", positive: true }}
        />
        <StatCard
          title="Latency"
          value={isStressTest ? "45ms" : "3ms"}
          icon={<Gauge className="h-5 w-5" />}
          trend={isStressTest ? { value: "Spiking", positive: false } : { value: "Optimal", positive: true }}
        />
        <StatCard
          title="Uptime"
          value="99.97%"
          icon={<Zap className="h-5 w-5" />}
          subtitle="Last 30 days"
        />
      </div>

      {/* Interactive Infrastructure Map & Controls */}
      <InteractiveInfrastructure
        isStressTest={isStressTest}
        onStressTestChange={setIsStressTest}
      />

      {/* AI + System Health Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AIProcessingWidget />
        <SystemHealthWidget />
      </div>

      {/* Latency + GPU Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg text-foreground">Latency History</h3>
            <span className="text-xs text-success font-body bg-success/10 px-2 py-0.5 rounded-full">Avg 4ms — Healthy</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={latencyHistory}>
              <XAxis dataKey="time" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} unit="ms" />
              <Tooltip cursor={false} contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }} />
              <Line type="monotone" dataKey="latency" stroke="hsl(142, 60%, 40%)" strokeWidth={2} dot={{ fill: "hsl(142, 60%, 40%)", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-lg text-foreground">GPU Utilization</h3>
            <span className="text-xs text-accent font-body bg-accent/10 px-2 py-0.5 rounded-full">67% Avg — Normal</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={gpuHistory}>
              <defs>
                <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(38, 65%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(38, 65%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <Tooltip cursor={false} contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }} />
              <Area type="monotone" dataKey="usage" stroke="hsl(38, 65%, 55%)" fillOpacity={1} fill="url(#colorGpu)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Resource Allocation */}
      <div className="bg-card border border-border rounded-lg p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
              <HardDrive className="h-4 w-4 text-accent" />
            </div>
            <h3 className="font-heading text-base sm:text-lg text-foreground">Global Resource Allocation</h3>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-secondary/50 px-3 py-1 rounded-lg">Live Usage Snapshot</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          {resourceUsage.map((r) => (
            <div key={r.resource} className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-foreground/80 uppercase tracking-wider">{r.resource}</span>
                <span className={`text-[11px] font-mono font-bold ${getResourceColor(r.pct)}`}>
                  {r.used}{r.unit ? ` ${r.unit}` : ""} / {r.total}{r.unit ? ` ${r.unit}` : ""} ({r.pct}%)
                </span>
              </div>
              <div className="relative h-2 w-full bg-secondary/30 rounded-full overflow-hidden border border-border/20">
                <div
                  className={`h-full transition-all duration-1000 ease-out ${r.pct >= 85 ? "bg-destructive shadow-glow-red" : r.pct >= 70 ? "bg-warning shadow-glow-orange" : "bg-success shadow-glow-green"}`}
                  style={{ width: `${r.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Service Status */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
              <Shield className="h-4 w-4 text-accent" />
            </div>
            <h3 className="font-heading text-lg text-foreground">Service Status Monitor</h3>
          </div>
          <div className="flex items-center gap-1.5 bg-secondary/50 p-1.5 rounded-xl border border-border/50 overflow-x-auto no-scrollbar w-full sm:w-auto">
            {["all", "running", "degraded", "stopped"].map((status) => (
              <Button
                key={status}
                variant="ghost"
                size="sm"
                className={`flex-1 sm:flex-none h-8 px-4 text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap rounded-lg ${filterStatus === status
                  ? "bg-card text-accent shadow-md border border-border/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                  }`}
                onClick={() => setFilterStatus(status)}
              >
                {status}
              </Button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {services
            .filter(s => filterStatus === "all" || s.status === filterStatus)
            .map((s) => (
              <div key={s.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-5 hover:bg-secondary/30 transition-all group border-l-2 border-transparent hover:border-accent/40">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${dotColors[s.status]} shadow-sm ${s.status === "running" ? "animate-pulse" : ""}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-body font-bold text-foreground truncate group-hover:text-accent transition-colors">{s.name}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-md">{s.version}</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-accent/70 bg-accent/5 px-2 py-0.5 rounded-md">{s.memory} RAM</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border/50">
                  <div className="flex flex-col md:items-end gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{s.uptime} online</span>
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-xl border border-current opacity-70 ${statusColors[s.status]}`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(s.status === "stopped") ? (
                      <Button variant="gold" size="sm" className="h-9 px-5 shadow-glow-gold" onClick={() => handleStartService(s.id, s.name)}>
                        <Play className="h-4 w-4 mr-2 fill-current" /> <span className="text-[10px] font-bold uppercase tracking-widest">Start</span>
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button
                          variant="secondary" size="sm"
                          className="h-9 px-4 border border-border/50 md:opacity-0 md:group-hover:opacity-100 transition-all font-bold text-[10px] uppercase tracking-widest"
                          onClick={() => handleRestartService(s.id, s.name)}
                          disabled={restartingId === s.id}
                        >
                          <RotateCcw className={`h-3.5 w-3.5 mr-2 ${restartingId === s.id ? "animate-spin" : ""}`} />
                          Restart
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 md:opacity-0 md:group-hover:opacity-100 transition-all border border-border/20" onClick={() => handleStopService(s.id, s.name)}>
                          <Square className="h-4 w-4 fill-current" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Processing Logs */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Processing Logs</h3>
            <span className="text-[10px] bg-success/20 text-success px-2 py-0.5 rounded-full font-body animate-pulse-gold font-bold uppercase tracking-wider">Live</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            <Button variant="ghost" size="sm" className="h-8 text-[10px] font-body text-muted-foreground bg-secondary/20 sm:bg-transparent px-3" onClick={handleClearLogs}>
              <Trash2 className="h-3.5 w-3.5 mr-1" /> Clear
            </Button>
            <Button variant="ghost" size="sm" className="h-8 text-[10px] font-body text-muted-foreground bg-secondary/20 sm:bg-transparent px-3" onClick={handleExportLogs}>
              <Download className="h-3.5 w-3.5 mr-1" /> Export
            </Button>
            <Button variant="ghost" size="sm" className={`h-8 text-[10px] font-body text-muted-foreground bg-secondary/20 sm:bg-transparent px-3 ${isRefreshing ? "animate-spin text-accent" : ""}`} onClick={handleRefreshLogs} disabled={isRefreshing}>
              <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
            </Button>
          </div>
        </div>
        {logs.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground font-body text-sm">No logs to display.</div>
        ) : (
          <div className="divide-y divide-border font-mono text-[10px] sm:text-xs overflow-x-auto no-scrollbar">
            {logs.map((log, i) => (
              <div key={i} className="p-3 flex items-center gap-3 sm:gap-4 hover:bg-secondary/30 transition-colors min-w-[320px]">
                <span className="text-muted-foreground w-16 sm:w-20 flex-shrink-0">{log.time}</span>
                <span className="flex-1 text-foreground truncate">{log.event}</span>
                <span className={`font-semibold ${log.status === "ok" ? "text-success" : "text-warning"}`}>{log.latency}</span>
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${log.status === "ok" ? "bg-success" : "bg-warning"}`} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Infrastructure;
