import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: string; positive: boolean };
  glow?: boolean;
}

const StatCard = ({ title, value, subtitle, icon, trend, glow }: StatCardProps) => {
  return (
    <div className={`bg-card border border-border rounded-lg p-5 space-y-3 transition-all hover:border-accent/30 ${glow ? "glow-gold-sm" : ""}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground font-body uppercase tracking-wider">{title}</p>
        <div className="text-accent">{icon}</div>
      </div>
      <div>
        <p className="text-2xl font-semibold font-body text-foreground">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground font-body mt-1">{subtitle}</p>}
      </div>
      {trend && (
        <p className={`text-xs font-body ${trend.positive ? "text-success" : "text-destructive"}`}>
          {trend.positive ? "↑" : "↓"} {trend.value}
        </p>
      )}
    </div>
  );
};

export default StatCard;
