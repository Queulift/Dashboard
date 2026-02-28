import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, ReferenceLine
} from "recharts";
import {
  BrainCircuit, Target, TrendingUp, AlertTriangle, Calendar,
  Clock, Layers, RefreshCw, Download, Sparkles, ChevronRight,
  CheckCircle2, Zap, Activity, Info
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

const weeklyForecast = [
  { day: "Mon", predicted: 320, actual: 310 },
  { day: "Tue", predicted: 280, actual: 295 },
  { day: "Wed", predicted: 350, actual: 340 },
  { day: "Thu", predicted: 400, actual: null },
  { day: "Fri", predicted: 380, actual: null },
  { day: "Sat", predicted: 200, actual: null },
  { day: "Sun", predicted: 120, actual: null },
];

const hourlyPeaks = [
  { hour: "8AM", crowd: 15, threshold: 80 },
  { hour: "9AM", crowd: 35, threshold: 80 },
  { hour: "10AM", crowd: 60, threshold: 80 },
  { hour: "11AM", crowd: 85, threshold: 80 },
  { hour: "12PM", crowd: 95, threshold: 80 },
  { hour: "1PM", crowd: 75, threshold: 80 },
  { hour: "2PM", crowd: 88, threshold: 80 },
  { hour: "3PM", crowd: 65, threshold: 80 },
  { hour: "4PM", crowd: 45, threshold: 80 },
  { hour: "5PM", crowd: 30, threshold: 80 },
];

const monthlyTrend = [
  { month: "Sep", visitors: 8200 },
  { month: "Oct", visitors: 9100 },
  { month: "Nov", visitors: 8800 },
  { month: "Dec", visitors: 7500 },
  { month: "Jan", visitors: 9400 },
  { month: "Feb", visitors: 9800 },
];

const dayOfWeekPattern = [
  { day: "Mon", value: 78, label: "Busy" },
  { day: "Tue", value: 65, label: "Moderate" },
  { day: "Wed", value: 82, label: "Busy" },
  { day: "Thu", value: 90, label: "Peak" },
  { day: "Fri", value: 85, label: "Busy" },
  { day: "Sat", value: 45, label: "Light" },
  { day: "Sun", value: 30, label: "Quiet" },
];

const modelMetrics = [
  { label: "MAE (Mean Absolute Error)", value: "4.2 visitors", status: "good", desc: "Average prediction deviation" },
  { label: "RMSE", value: "6.8", status: "good", desc: "Root Mean Square Error" },
  { label: "R² Score", value: "0.94", status: "excellent", desc: "Model explanatory power" },
  { label: "Training Data Points", value: "142,000", status: "info", desc: "Historical records used" },
  { label: "Last Retrained", value: "2h ago", status: "info", desc: "Automatic retraining cycle" },
];

const initialAnomalies = [
  { id: 1, date: "Feb 20", event: "Unexpected surge +45%", cause: "Nearby event", severity: "high", resolved: true },
  { id: 2, date: "Feb 17", event: "Below-average traffic −30%", cause: "Holiday", severity: "medium", resolved: true },
  { id: 3, date: "Feb 12", event: "Counter bottleneck detected", cause: "Staff shortage", severity: "medium", resolved: true },
];

const aiRecommendations = [
  { id: 1, title: "Open extra counter at 11 AM", impact: "Reduces wait by ~4 min", confidence: 96, adopted: false },
  { id: 2, title: "Pre-schedule 3 staff for Thursday", impact: "+45% predicted traffic", confidence: 91, adopted: false },
  { id: 3, title: "Enable appointment slots for 2-3 PM", impact: "Smooths peak crowd by 18%", confidence: 88, adopted: true },
];

const getDayColor = (label: string) => {
  if (label === "Peak") return "text-destructive";
  if (label === "Busy") return "text-warning";
  if (label === "Moderate") return "text-accent";
  return "text-success";
};

const tooltipStyle = {
  backgroundColor: "hsl(25, 45%, 13%)",
  border: "1px solid hsl(25, 30%, 20%)",
  borderRadius: "8px",
  color: "hsl(35, 52%, 78%)",
  fontFamily: "Titillium Web",
};

const Forecasting = () => {
  const [anomalies, setAnomalies] = useState(initialAnomalies);
  const [recommendations, setRecommendations] = useState(aiRecommendations);
  const [isRetraining, setIsRetraining] = useState(false);
  const [activeRange, setActiveRange] = useState<"week" | "month">("week");
  const [lastRetrained, setLastRetrained] = useState("2h ago");

  const handleRetrain = () => {
    setIsRetraining(true);
    toast.promise(
      new Promise((res) => setTimeout(res, 3000)),
      {
        loading: "AI model retraining in progress...",
        success: () => {
          setIsRetraining(false);
          setLastRetrained("just now");
          return "Model retrained successfully. Accuracy improved to 94.8%.";
        },
        error: "Retraining failed. Please try again.",
      }
    );
  };

  const handleExportForecast = () => {
    const csv = [
      "Day,Predicted,Actual",
      ...weeklyForecast.map(d => `${d.day},${d.predicted},${d.actual ?? "N/A"}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "weekly-forecast.csv";
    a.click();
    toast.success("Forecast exported as CSV");
  };

  const handleAdoptRecommendation = (id: number) => {
    setRecommendations(prev =>
      prev.map(r => r.id === id ? { ...r, adopted: true } : r)
    );
    const rec = recommendations.find(r => r.id === id);
    toast.success(`Strategy adopted: "${rec?.title}"`, {
      description: "AI will adjust scheduling parameters automatically.",
    });
  };

  const handleDismissAnomaly = (id: number) => {
    setAnomalies(prev => prev.filter(a => a.id !== id));
    toast("Anomaly log dismissed");
  };

  const severityStyles: Record<string, string> = {
    high: "bg-destructive/20 text-destructive",
    medium: "bg-warning/20 text-warning",
    low: "bg-info/20 text-info",
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">AI Demand Forecasting</h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Predictive analytics powered by machine learning</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="ghost" size="sm" className="flex-1 sm:flex-none font-body text-xs border border-border/50 bg-secondary/30 h-9" onClick={handleExportForecast}>
            <Download className="h-3.5 w-3.5 mr-2" /> Export
          </Button>
          <Button
            variant="gold"
            size="sm"
            className="flex-1 sm:flex-none font-body text-xs h-9 shadow-glow-gold"
            onClick={handleRetrain}
            disabled={isRetraining}
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-2 ${isRetraining ? "animate-spin" : ""}`} />
            {isRetraining ? "Retraining..." : "Retrain Model"}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Forecast Accuracy" value="94.2%" icon={<Target className="h-5 w-5" />} trend={{ value: "1.3% improvement", positive: true }} glow />
        <StatCard title="Next Peak" value="11:30 AM" icon={<TrendingUp className="h-5 w-5" />} subtitle="~85 visitors expected" />
        <StatCard title="Model Confidence" value="High" icon={<BrainCircuit className="h-5 w-5" />} subtitle={`Updated ${lastRetrained}`} />
        <StatCard title="Anomalies" value={anomalies.length} icon={<AlertTriangle className="h-5 w-5" />} subtitle="This month" />
      </div>

      {/* AI Insight Banner */}
      <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="h-5 w-5 text-accent" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-body font-semibold text-foreground">AI Insight — Today</p>
          <p className="text-xs text-muted-foreground font-body mt-0.5 leading-relaxed">
            Traffic is projected to be <span className="text-accent font-semibold">12% above average</span> today. Peak at 12 PM with ~95 visitors. Recommend opening Counter 5 at 11:45 AM.
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 hidden sm:block" />
      </div>

      {/* Weekly Forecast + Hourly Peaks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-accent" />
              <h3 className="font-heading text-base sm:text-lg text-foreground">Weekly Traffic Forecast</h3>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded shadow-sm bg-accent/30 inline-block border border-accent/20" /> Predicted</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded shadow-sm bg-accent inline-block" /> Actual</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyForecast}>
              <XAxis dataKey="day" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              <Bar dataKey="predicted" fill="hsl(38, 65%, 55%)" opacity={0.3} radius={[4, 4, 0, 0]} name="Predicted" />
              <Bar dataKey="actual" fill="hsl(38, 65%, 55%)" radius={[4, 4, 0, 0]} name="Actual" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-[10px] text-muted-foreground font-body mt-4 text-center italic opacity-70">Thu–Sun sessions are forecasted only · Confidence: 94%</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-heading text-lg text-foreground">Hourly Crowd Prediction</h3>
            <span className="text-xs bg-destructive/15 text-destructive px-2 py-0.5 rounded-full font-body">Peak &gt; 80%</span>
          </div>
          <p className="text-xs text-muted-foreground font-body mb-4">Dashed line shows critical threshold</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={hourlyPeaks}>
              <XAxis dataKey="hour" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              <ReferenceLine y={80} stroke="hsl(0, 62%, 45%)" strokeDasharray="4 3" strokeOpacity={0.6} />
              <Line type="monotone" dataKey="crowd" stroke="hsl(38, 65%, 55%)" strokeWidth={2.5} dot={{ fill: "hsl(38, 65%, 55%)", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 6-Month Trend + Day-of-Week Pattern */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">6-Month Traffic Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyTrend}>
              <defs>
                <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(38, 65%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(38, 65%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="visitors" stroke="hsl(38, 65%, 55%)" fillOpacity={1} fill="url(#colorMonthly)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-6">
            <Layers className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-base sm:text-lg text-foreground">Day-of-Week Pattern</h3>
          </div>
          <div className="space-y-5">
            {dayOfWeekPattern.map((d) => (
              <div key={d.day} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <div className="flex items-center justify-between sm:w-24 flex-shrink-0">
                  <span className="text-xs font-bold font-body text-foreground uppercase tracking-wider">{d.day}</span>
                  <span className={`sm:hidden text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-lg border border-current opacity-70 ${getDayColor(d.label)}`}>
                    {d.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-1">
                    <Progress value={d.value} className="h-1.5 shadow-sm bg-secondary/50" />
                  </div>
                  <span className="text-xs font-bold font-mono text-accent w-10 text-right">{d.value}%</span>
                  <span className={`hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest w-20 text-right border border-current px-2 py-0.5 rounded-lg opacity-70 ${getDayColor(d.label)}`}>
                    {d.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Zap className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">AI Strategy Recommendations</h3>
          <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full font-body ml-auto">
            {recommendations.filter(r => !r.adopted).length} pending
          </span>
        </div>
        <div className="divide-y divide-border">
          {recommendations.map((r) => (
            <div key={r.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-5 hover:bg-secondary/30 transition-all group">
              <div className="flex items-center gap-4 flex-1">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 border transition-transform group-hover:scale-110 shadow-sm ${r.adopted ? "bg-success/10 border-success/30" : "bg-accent/10 border-accent/20"}`}>
                  {r.adopted
                    ? <CheckCircle2 className="h-5 w-5 text-success" />
                    : <BrainCircuit className="h-5 w-5 text-accent" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-body font-bold text-foreground group-hover:text-accent transition-colors">{r.title}</p>
                  <p className="text-[11px] md:text-xs text-muted-foreground font-body mt-1 leading-relaxed">{r.impact}</p>
                </div>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-8 flex-shrink-0 border-t md:border-t-0 border-border/50 pt-4 md:pt-0 pl-14 md:pl-0">
                <div className="text-left md:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Confidence</p>
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1 rounded-full bg-secondary overflow-hidden hidden md:block">
                      <div className="h-full bg-accent" style={{ width: `${r.confidence}%` }} />
                    </div>
                    <p className="text-sm font-bold font-mono text-accent">{r.confidence}%</p>
                  </div>
                </div>
                {r.adopted ? (
                  <div className="flex items-center gap-2 bg-success/10 text-success px-4 py-1.5 rounded-xl border border-success/30">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Adopted</span>
                  </div>
                ) : (
                  <Button
                    variant="gold"
                    size="sm"
                    className="font-bold text-[10px] uppercase tracking-widest h-9 px-6 shadow-glow-gold"
                    onClick={() => handleAdoptRecommendation(r.id)}
                  >
                    Adopt Strategy
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Model Performance Metrics */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Model Performance Metrics</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="font-body text-xs text-muted-foreground"
            onClick={handleRetrain}
            disabled={isRetraining}
          >
            <RefreshCw className={`h-3 w-3 mr-1 ${isRetraining ? "animate-spin" : ""}`} />
            {isRetraining ? "Retraining..." : "Retrain Now"}
          </Button>
        </div>
        <div className="divide-y divide-border">
          {modelMetrics.map((m) => (
            <div key={m.label} className="p-4 flex items-center justify-between hover:bg-secondary/30 transition-colors">
              <div>
                <span className="text-sm font-body text-foreground">{m.label}</span>
                <p className="text-xs text-muted-foreground font-body mt-0.5">{m.desc}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-body font-semibold text-foreground">{m.label === "Last Retrained" ? lastRetrained : m.value}</span>
                <span className={`text-xs font-body px-2 py-0.5 rounded-full ${m.status === "excellent" ? "bg-success/20 text-success"
                  : m.status === "good" ? "bg-accent/20 text-accent"
                    : "bg-secondary text-muted-foreground"
                  }`}>{m.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Anomaly Detection Log */}
      <div className="bg-card border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-accent" />
          <h3 className="font-heading text-lg text-foreground">Anomaly Detection Log</h3>
          <span className="text-xs text-muted-foreground font-body ml-auto">{anomalies.length} events this month</span>
        </div>
        {anomalies.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="h-8 w-8 text-success mx-auto mb-2" />
            <p className="text-sm font-body text-muted-foreground">No anomalies detected recently.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            <div className="divide-y divide-border">
              {anomalies.map((a) => (
                <div key={a.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-start gap-4 hover:bg-secondary/30 transition-all border-l-2 border-transparent hover:border-accent group">
                  <div className="flex items-center gap-4 sm:pt-1">
                    <span className="text-[10px] font-bold text-muted-foreground w-12 flex-shrink-0 uppercase tracking-widest bg-secondary px-2 py-0.5 rounded text-center">{a.date}</span>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm ${severityStyles[a.severity]}`}>
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-body font-bold text-foreground group-hover:text-accent transition-colors">{a.event}</p>
                      <span className="text-[9px] font-bold uppercase tracking-tighter bg-success/15 text-success px-1.5 py-0.5 rounded">Resolved</span>
                    </div>
                    <p className="text-[11px] md:text-xs text-muted-foreground font-body leading-relaxed">
                      Root cause analyzed: <span className="text-foreground/70 font-semibold">{a.cause}</span>. Automated response was triggered to mitigate impact.
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-5 flex-shrink-0 pl-16 sm:pl-0 sm:pt-1">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-xl border border-current opacity-70 ${severityStyles[a.severity]}`}>
                      {a.severity}
                    </span>
                    <button
                      onClick={() => handleDismissAnomaly(a.id)}
                      className="md:opacity-0 group-hover:opacity-100 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-destructive transition-all px-4 py-1.5 bg-secondary/50 rounded-lg hover:bg-destructive/10"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Forecasting;
