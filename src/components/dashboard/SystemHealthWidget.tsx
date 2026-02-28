import { Cpu, Clock, Gauge, Activity } from "lucide-react";

const SystemHealthWidget = () => {
  const metrics = [
    { label: "GPU Usage", value: "67%", icon: <Cpu className="h-4 w-4" />, color: "text-accent" },
    { label: "Processing Time", value: "12ms", icon: <Clock className="h-4 w-4" />, color: "text-success" },
    { label: "Latency", value: "3ms", icon: <Gauge className="h-4 w-4" />, color: "text-success" },
    { label: "AI Status", value: "Active", icon: <Activity className="h-4 w-4" />, color: "text-accent" },
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg text-foreground">System Health</h3>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse-gold" />
          <span className="text-xs text-success font-body">All Systems Operational</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="bg-secondary/50 rounded-md p-3 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              {m.icon}
              <span className="text-xs font-body">{m.label}</span>
            </div>
            <p className={`text-lg font-semibold font-body ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-center text-muted-foreground font-body">
        Powered by GPU-Accelerated Engine
      </p>
    </div>
  );
};

export default SystemHealthWidget;
