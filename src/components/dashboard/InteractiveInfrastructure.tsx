import React, { useState, useEffect } from "react";
import {
    Network,
    Cpu,
    Database,
    Globe,
    Activity,
    Zap,
    ShieldCheck,
    AlertCircle,
    Settings2,
    Maximize2,
    RefreshCw,
    Gauge
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface InteractiveInfrastructureProps {
    isStressTest: boolean;
    onStressTestChange: (checked: boolean) => void;
}

const InteractiveInfrastructure = ({ isStressTest, onStressTestChange }: InteractiveInfrastructureProps) => {
    const [nodeCount, setNodeCount] = useState([8]);
    const [activeNodes, setActiveNodes] = useState<number[]>([]);
    const [load, setLoad] = useState(45);

    // Simulate active nodes blinking
    useEffect(() => {
        const interval = setInterval(() => {
            const newActive = Array.from({ length: 3 }, () => Math.floor(Math.random() * nodeCount[0]));
            setActiveNodes(newActive);

            if (isStressTest) {
                setLoad(prev => Math.min(98, prev + (Math.random() * 5 - 1)));
            } else {
                setLoad(prev => {
                    const target = 30 + (nodeCount[0] * 2);
                    if (prev > target) return prev - 1;
                    if (prev < target) return prev + 1;
                    return prev;
                });
            }
        }, 2000);
        return () => clearInterval(interval);
    }, [nodeCount, isStressTest]);

    const handleStressTest = (checked: boolean) => {
        onStressTestChange(checked);
        if (checked) {
            toast.warning("Stress Test Initiated", {
                description: "Simulating high traffic load across all clusters.",
            });
        } else {
            toast.success("Stress Test Terminated", {
                description: "System returning to normal operating parameters.",
            });
        }
    };

    const handleScaling = (val: number[]) => {
        setNodeCount(val);
        toast.info(`Scaling Cluster`, {
            description: `Provisioning ${val[0]} compute nodes...`,
        });
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Topology Viewer */}
            <div className="xl:col-span-2 bg-card border border-border rounded-xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
                    <Network className="w-32 h-32 text-accent" />
                </div>

                <div className="flex items-center justify-between mb-8 relative z-10">
                    <div>
                        <h3 className="font-heading text-lg text-foreground flex items-center gap-2">
                            <Network className="w-5 h-5 text-accent" />
                            Compute Topology Map
                        </h3>
                        <p className="text-xs text-muted-foreground font-body">Real-time node distribution and traffic flow</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20 animate-pulse">
                            LIVE
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Maximize2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* SVG Topology Map */}
                <div className="relative h-[300px] w-full flex items-center justify-center bg-black/20 rounded-lg border border-border/50">
                    <svg className="w-full h-full p-8" viewBox="0 0 800 400">
                        {/* Connection Lines */}
                        <defs>
                            <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.2" />
                                <stop offset="50%" stopColor="hsl(var(--accent))" stopOpacity="0.6" />
                                <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0.2" />
                            </linearGradient>
                        </defs>

                        {/* Radar Pulse Effect */}
                        <circle cx="400" cy="200" r="140" className="fill-none stroke-accent/5 stroke-1" />

                        {/* Central Hub */}
                        <g className="filter drop-shadow-[0_0_8px_rgba(var(--accent),0.3)]">
                            <circle cx="400" cy="200" r="40" className="fill-card stroke-accent/40 stroke-2" />
                            <circle cx="400" cy="200" r="35" className="fill-accent/5 stroke-accent/20 stroke-1 animate-pulse" />
                            <foreignObject x="380" y="180" width="40" height="40">
                                <div className="w-full h-full flex items-center justify-center">
                                    <Database className="w-6 h-6 text-accent animate-pulse" />
                                </div>
                            </foreignObject>
                        </g>

                        {/* Nodes and Flow Lines */}
                        {Array.from({ length: nodeCount[0] }).map((_, i) => {
                            const angle = (i / nodeCount[0]) * Math.PI * 2;
                            const radius = 140;
                            const x = 400 + Math.cos(angle) * radius;
                            const y = 200 + Math.sin(angle) * radius;
                            const isActive = activeNodes.includes(i);
                            const isError = isStressTest && Math.random() > 0.8;

                            return (
                                <g key={i}>
                                    {/* Connection Line with Flow Particle */}
                                    <path
                                        d={`M 400 200 L ${x} ${y}`}
                                        className={`fill-none stroke-accent/10 stroke-1 ${isActive ? "stroke-accent/40" : ""}`}
                                    />
                                    {isActive && (
                                        <circle r="2" fill="currentColor" className="text-accent">
                                            <animateMotion
                                                path={`M 400 200 L ${x} ${y}`}
                                                dur={`${0.8 + Math.random()}s`}
                                                repeatCount="indefinite"
                                            />
                                        </circle>
                                    )}

                                    <g className="cursor-pointer" style={{ transition: "all 0.5s ease" }}>
                                        <circle
                                            cx={x} cy={y} r="14"
                                            className={`${isError ? "fill-destructive/20 stroke-destructive" : isActive ? "fill-accent/20 stroke-accent" : "fill-card stroke-border"} stroke-2`}
                                        />
                                        <circle
                                            cx={x} cy={y} r={isActive ? 6 : 4}
                                            className={`${isError ? "fill-destructive" : isActive ? "fill-accent" : "fill-muted-foreground/30"} transition-all duration-500`}
                                        />
                                        <text x={x + 18} y={y + 5} className="text-[9px] fill-muted-foreground font-mono font-medium tracking-tighter">NODE-{i + 1}</text>
                                    </g>
                                </g>
                            );
                        })}
                    </svg>

                    {/* Traffic Overlay */}
                    <div className="absolute inset-x-6 bottom-6 flex justify-between items-end">
                        <div className="space-y-1">
                            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Inbound Traffic</span>
                            <div className="flex gap-1 h-8 items-end">
                                {[4, 7, 2, 8, 5, 9, 3, 6].map((h, i) => (
                                    <div
                                        key={i}
                                        className="w-1 bg-accent/40 rounded-t"
                                        style={{ height: `${h * 10}%`, transition: 'height 0.3s ease' }}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest block">Active Connections</span>
                            <span className="text-2xl font-heading text-foreground">{nodeCount[0] * 124}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Control Panel */}
            <div className="space-y-6">
                {/* Cluster Management */}
                <div className="bg-card border border-border rounded-xl p-6 space-y-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Settings2 className="w-5 h-5 text-accent" />
                        <h3 className="font-heading text-lg text-foreground">Cluster Scaling</h3>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Label className="text-sm font-body text-muted-foreground">Worker Nodes</Label>
                            <span className="text-xl font-heading text-accent">{nodeCount[0]}</span>
                        </div>
                        <Slider
                            value={nodeCount}
                            onValueChange={handleScaling}
                            max={16}
                            min={4}
                            step={1}
                            className="py-4"
                        />
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-muted-foreground">
                            <div className="bg-secondary/30 p-2 rounded flex justify-between">
                                <span>CPU:</span>
                                <span className="text-foreground">{nodeCount[0] * 4} Cores</span>
                            </div>
                            <div className="bg-secondary/30 p-2 rounded flex justify-between">
                                <span>RAM:</span>
                                <span className="text-foreground">{nodeCount[0] * 8} GB</span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-border">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Zap className={`w-4 h-4 ${isStressTest ? "text-warning animate-pulse" : "text-muted-foreground"}`} />
                                <Label htmlFor="stress-test" className="text-sm font-body cursor-pointer">Stress Test Mode</Label>
                            </div>
                            <Switch
                                id="stress-test"
                                checked={isStressTest}
                                onCheckedChange={handleStressTest}
                            />
                        </div>
                        <p className="text-[11px] text-muted-foreground font-body leading-relaxed">
                            Enable manual saturation to test auto-scaling and failover mechanisms.
                        </p>
                    </div>
                </div>

                {/* Real-time Health Metrics */}
                <div className="bg-card border border-border rounded-xl p-6 relative overflow-hidden">
                    <div className={`absolute inset-0 bg-destructive/5 transition-opacity duration-1000 ${isStressTest ? "opacity-100" : "opacity-0"}`} />

                    <div className="flex items-center gap-2 mb-6">
                        <Activity className="w-5 h-5 text-success" />
                        <h3 className="font-heading text-lg text-foreground">Performance</h3>
                    </div>

                    <div className="space-y-6 relative z-10">
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-mono">
                                <span className="text-muted-foreground">SYSTEM LOAD</span>
                                <span className={load > 85 ? "text-destructive" : "text-foreground"}>{load.toFixed(1)}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-1000 ${load > 85 ? "bg-destructive" : load > 60 ? "bg-warning" : "bg-success"}`}
                                    style={{ width: `${load}%` }}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-[10px] text-muted-foreground font-mono">LATENCY (P99)</span>
                                <div className="flex items-center gap-1.5">
                                    <Gauge className="w-4 h-4 text-accent" />
                                    <span className="text-lg font-heading">{isStressTest ? "42" : "8"}ms</span>
                                </div>
                            </div>
                            <div className="space-y-1 text-right">
                                <span className="text-[10px] text-muted-foreground font-mono">STATUS</span>
                                <div className="flex justify-end items-center gap-1.5">
                                    <span className="text-lg font-heading uppercase">{isStressTest ? "Stressed" : "Optimal"}</span>
                                    {isStressTest ? (
                                        <AlertCircle className="w-4 h-4 text-warning" />
                                    ) : (
                                        <ShieldCheck className="w-4 h-4 text-success" />
                                    )}
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            className="w-full h-9 text-xs font-body group"
                            onClick={() => toast.info("Diagnostics report generated", { description: "Sending to ops-notifications-01 cluster." })}
                        >
                            <RefreshCw className="w-3 h-3 mr-2 group-hover:rotate-180 transition-transform duration-500" />
                            Run Full Diagnostics
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InteractiveInfrastructure;
