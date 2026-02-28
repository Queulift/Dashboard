import { Clock, User, CheckCircle2, AlertCircle, ArrowRight, Filter, RefreshCw, Monitor, MoreHorizontal, UserMinus, UserCheck, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const queueData = [
  { id: "Q-001", name: "Sarah Johnson", position: 1, waitTime: "2 min", status: "serving", service: "Consultation", counter: "C1" },
  { id: "Q-002", name: "Mike Chen", position: 2, waitTime: "5 min", status: "waiting", service: "Check-in", counter: "—" },
  { id: "Q-003", name: "Emma Wilson", position: 3, waitTime: "8 min", status: "waiting", service: "Payment", counter: "—" },
  { id: "Q-004", name: "James Brown", position: 4, waitTime: "12 min", status: "waiting", service: "Consultation", counter: "—" },
  { id: "Q-005", name: "Lisa Davis", position: 5, waitTime: "15 min", status: "waiting", service: "Support", counter: "—" },
  { id: "Q-006", name: "Tom Garcia", position: 6, waitTime: "18 min", status: "delayed", service: "Check-in", counter: "—" },
  { id: "Q-007", name: "Ana Martinez", position: 7, waitTime: "21 min", status: "waiting", service: "Payment", counter: "—" },
  { id: "Q-008", name: "David Kim", position: 8, waitTime: "24 min", status: "waiting", service: "Consultation", counter: "—" },
  { id: "Q-009", name: "Rachel Lee", position: 9, waitTime: "27 min", status: "waiting", service: "Support", counter: "—" },
];

const statusStyles: Record<string, string> = {
  serving: "bg-success/20 text-success",
  waiting: "bg-accent/20 text-accent",
  delayed: "bg-destructive/20 text-destructive",
};

const counters = [
  { id: "C1", staff: "Maria S.", serving: "Q-001", status: "active" },
  { id: "C2", staff: "John D.", serving: "—", status: "idle" },
  { id: "C3", staff: "Sara K.", serving: "—", status: "break" },
  { id: "C4", staff: "—", serving: "—", status: "closed" },
];

const counterStatusStyles: Record<string, string> = {
  active: "bg-success/20 text-success",
  idle: "bg-accent/20 text-accent",
  break: "bg-warning/20 text-warning",
  closed: "bg-secondary text-muted-foreground",
};

const waitDistribution = [
  { range: "0-5m", count: 12 },
  { range: "5-10m", count: 18 },
  { range: "10-15m", count: 8 },
  { range: "15-20m", count: 5 },
  { range: "20m+", count: 3 },
];

const servedToday = [
  { hour: "8AM", served: 8 }, { hour: "9AM", served: 15 }, { hour: "10AM", served: 22 },
  { hour: "11AM", served: 28 }, { hour: "12PM", served: 18 }, { hour: "1PM", served: 25 },
  { hour: "2PM", served: 12 },
];

const LiveQueue = () => {
  const [data, setData] = useState(queueData);
  const [activeCounters, setActiveCounters] = useState(counters);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    toast.loading("Refreshing queue data...", { id: "refresh-queue" });

    setTimeout(() => {
      // Simulate slight data shuffle
      const shuffled = [...data].sort(() => Math.random() - 0.5);
      setData(shuffled);
      setIsRefreshing(false);
      toast.success("Queue updated", { id: "refresh-queue" });
    }, 1500);
  };

  const handleFilter = () => {
    toast.info("Filter applied", {
      description: "Showing only 'Consultation' services for all counters.",
    });
    setData(queueData.filter(q => q.service === "Consultation"));
  };

  const resetFilter = () => {
    setData(queueData);
    toast("Filters cleared");
  };

  const handleServeNext = (counterId: string) => {
    // Find the first waiting customer
    const nextInLine = data.find(q => q.status === "waiting");

    if (!nextInLine) {
      toast.error("No visitors waiting in queue");
      return;
    }

    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 800)),
      {
        loading: `Calling ${nextInLine.id} to Counter ${counterId}...`,
        success: () => {
          // Update queue data
          setData(prev => prev.map(q =>
            q.id === nextInLine.id
              ? { ...q, status: "serving", counter: counterId, position: 0 }
              : q
          ));

          // Update counter data
          setActiveCounters(prev => prev.map(c =>
            c.id === counterId
              ? { ...c, status: "active", serving: nextInLine.id }
              : c
          ));

          return `${nextInLine.name} (${nextInLine.id}) is now being served.`;
        },
        error: "Voice dispatch failed. Please try again.",
      }
    );
  };

  const toggleCounterStatus = (id: string) => {
    setActiveCounters(prev => prev.map(c => {
      if (c.id === id) {
        const statuses: ("active" | "idle" | "break" | "closed")[] = ["active", "idle", "break", "closed"];
        const currentIndex = statuses.indexOf(c.status as any);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];

        toast(`Counter ${id} set to ${nextStatus.toUpperCase()}`, {
          description: nextStatus === "break" ? "Staff has stepped away." :
            nextStatus === "closed" ? "Counter is now offline." : "Counter is ready."
        });

        return { ...c, status: nextStatus, serving: nextStatus === "active" ? c.serving : "—" };
      }
      return c;
    }));
  };

  const handleRowAction = (id: string, action: string) => {
    const visitor = data.find(q => q.id === id);
    if (!visitor) return;

    if (action === "Prioritize") {
      setData(prev => {
        const item = prev.find(q => q.id === id);
        if (!item) return prev;
        const others = prev.filter(q => q.id !== id);
        toast.success(`${visitor.name} moved to front of queue`, {
          description: "Position manually adjusted by administrator."
        });
        return [{ ...item, position: 1 }, ...others.map(q => ({ ...q, position: q.position + 1 }))];
      });
    } else if (action === "Cancel") {
      setData(prev => prev.filter(q => q.id !== id));
      toast.error(`Visitor ${id} removed`, {
        description: "Queue entry has been voided."
      });
    } else if (action === "Transfer") {
      const targetCounter = activeCounters.find(c => c.status === "active" && c.serving === "—")?.id || "C2";
      setData(prev => prev.map(q => q.id === id ? { ...q, counter: targetCounter, status: "serving" } : q));
      toast.info(`Transferred ${id} to Counter ${targetCounter}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">Live Queue Monitor</h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Real-time position tracking and status updates</p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          <Button variant="ghost" size="sm" className="font-body text-xs text-muted-foreground bg-secondary/30 sm:bg-transparent px-3" onClick={handleFilter}>
            <Filter className="h-3.5 w-3.5 mr-1" /> Filter
          </Button>
          {(data.length !== queueData.length) && (
            <Button variant="ghost" size="sm" className="font-body text-xs text-accent bg-accent/5 sm:bg-transparent px-3" onClick={resetFilter}>Reset</Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className={`font-body text-xs text-muted-foreground bg-secondary/30 sm:bg-transparent px-3 ${isRefreshing ? "animate-spin text-accent" : ""}`}
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* Live stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "In Queue", value: "9", icon: <User className="h-4 w-4" /> },
          { label: "Being Served", value: "1", icon: <CheckCircle2 className="h-4 w-4" /> },
          { label: "Avg Wait", value: "14 min", icon: <Clock className="h-4 w-4" /> },
          { label: "Delayed", value: "1", icon: <AlertCircle className="h-4 w-4" /> },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-2.5 sm:p-3 flex items-center gap-3">
            <div className="text-accent flex-shrink-0">{s.icon}</div>
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-semibold font-body text-foreground truncate">{s.value}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-body truncate uppercase tracking-tighter sm:tracking-normal">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Counter Status */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Monitor className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">Counter Status</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4">
          {activeCounters.map((c) => (
            <div key={c.id} className="bg-secondary/50 rounded-lg p-3.5 space-y-2.5 border border-border/30 hover:border-accent/40 transition-all group">
              <div className="flex items-center justify-between">
                <span className="text-sm font-body font-bold text-foreground">{c.id}</span>
                <button onClick={() => toggleCounterStatus(c.id)}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full cursor-pointer hover:brightness-110 transition-all shadow-sm ${counterStatusStyles[c.status]}`}>
                    {c.status}
                  </span>
                </button>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-body flex items-center gap-2">
                  <span className="w-1 h-3 bg-accent/30 rounded-full" /> Staff: {c.staff}
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-muted-foreground font-body">Serving: <span className="text-accent font-bold">{c.serving}</span></p>
                  {c.status === "active" && c.serving === "—" && (
                    <button
                      onClick={() => handleServeNext(c.id)}
                      className="p-1 px-2 rounded bg-accent/20 text-accent hover:bg-accent/30 transition-colors flex items-center gap-1.5"
                      title="Call Next"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" />
                      <span className="text-[10px] font-bold uppercase">Next</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Queue timeline */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between bg-secondary/10">
          <h3 className="font-heading text-base sm:text-lg text-foreground">Queue Timeline</h3>
          <span className="text-xs text-muted-foreground font-body font-bold">{data.length} visitors</span>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-card">
                {["#", "Visitor", "Service", "Wait Time", "Counter", "Status"].map((h) => (
                  <th key={h} className="text-left p-4 text-[10px] sm:text-xs text-muted-foreground font-body font-bold uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((q) => (
                <tr key={q.id} className="border-b border-border last:border-0 hover:bg-secondary/40 transition-colors group">
                  <td className="p-4">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-body font-bold text-foreground border border-border/50">{q.position}</div>
                  </td>
                  <td className="p-4">
                    <p className="text-sm font-body font-bold text-foreground">{q.name}</p>
                    <p className="text-[10px] text-muted-foreground font-body font-mono uppercase">{q.id}</p>
                  </td>
                  <td className="p-4 text-xs font-body text-foreground">{q.service}</td>
                  <td className="p-4 text-sm font-body text-foreground font-semibold">{q.waitTime}</td>
                  <td className="p-4 text-sm font-body text-muted-foreground">{q.counter}</td>
                  <td className="p-4">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${statusStyles[q.status]}`}>{q.status}</span>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-card border-border font-body">
                          <DropdownMenuLabel className="text-xs">Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleRowAction(q.id, "Prioritize")} className="text-xs cursor-pointer">
                            <ArrowRight className="mr-2 h-3 w-3 text-accent" />
                            Prioritize
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRowAction(q.id, "Transfer")} className="text-xs cursor-pointer">
                            <Monitor className="mr-2 h-3 w-3 text-accent" />
                            Transfer Counter
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleRowAction(q.id, "Cancel")} className="text-xs text-destructive cursor-pointer font-semibold">
                            <UserMinus className="mr-2 h-3 w-3" />
                            Cancel Entry
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View - Card based */}
        <div className="md:hidden divide-y divide-border">
          {data.map((q) => (
            <div key={q.id} className="p-4 space-y-3 hover:bg-secondary/20 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-body font-bold text-foreground border border-border/50">{q.position}</div>
                  <div>
                    <p className="text-sm font-body font-bold text-foreground">{q.name}</p>
                    <p className="text-[10px] text-muted-foreground font-body font-mono uppercase">{q.id}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 bg-secondary/30">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-card border-border font-body">
                    <DropdownMenuItem onClick={() => handleRowAction(q.id, "Prioritize")} className="text-xs cursor-pointer">
                      <ArrowRight className="mr-2 h-3 w-3 text-accent" />
                      Prioritize
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleRowAction(q.id, "Transfer")} className="text-xs cursor-pointer">
                      <Monitor className="mr-2 h-3 w-3 text-accent" />
                      Transfer Counter
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleRowAction(q.id, "Cancel")} className="text-xs text-destructive cursor-pointer font-semibold">
                      <UserMinus className="mr-2 h-3 w-3" />
                      Cancel Entry
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex items-center justify-between text-[11px] font-body">
                <div className="space-y-1">
                  <p className="text-muted-foreground uppercase tracking-widest text-[9px]">Service</p>
                  <p className="text-foreground font-semibold">{q.service}</p>
                </div>
                <div className="space-y-1 text-center">
                  <p className="text-muted-foreground uppercase tracking-widest text-[9px]">Wait</p>
                  <p className="text-foreground font-semibold">{q.waitTime}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-muted-foreground uppercase tracking-widest text-[9px]">Status</p>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${statusStyles[q.status]}`}>{q.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Wait Time Distribution */}
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="font-heading text-lg text-foreground mb-4">Wait Time Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={waitDistribution}>
              <XAxis dataKey="range" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={false}
                contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }}
              />
              <Bar dataKey="count" fill="hsl(38, 65%, 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Served Today */}
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="font-heading text-lg text-foreground mb-4">Visitors Served Today</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={servedToday}>
              <XAxis dataKey="hour" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={false}
                contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }}
              />
              <Bar dataKey="served" fill="hsl(142, 60%, 40%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Queue Progress / SLA */}
      <div className="bg-card border border-border rounded-lg p-5 space-y-4">
        <h3 className="font-heading text-lg text-foreground">SLA Compliance</h3>
        <div className="space-y-3">
          {[
            { label: "Under 5 min target", value: 72, target: "80%" },
            { label: "Under 10 min target", value: 88, target: "95%" },
            { label: "Under 15 min target", value: 95, target: "99%" },
          ].map((sla) => (
            <div key={sla.label} className="space-y-1">
              <div className="flex justify-between text-xs font-body">
                <span className="text-foreground">{sla.label}</span>
                <span className={sla.value >= parseInt(sla.target) ? "text-success" : "text-destructive"}>{sla.value}% (target: {sla.target})</span>
              </div>
              <Progress value={sla.value} className="h-1.5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveQueue;
