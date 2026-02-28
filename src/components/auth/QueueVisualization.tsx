const QueueVisualization = () => {
  return (
    <div className="space-y-12">
      <div className="relative py-8">
        {/* Connection paths */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
          <div className="absolute w-[120%] h-px rotate-[30deg] bg-gradient-to-r from-transparent via-accent to-transparent" />
          <div className="absolute w-[120%] h-px -rotate-[30deg] bg-gradient-to-r from-transparent via-accent to-transparent" />
        </div>

        {/* Animated queue nodes */}
        <div className="flex items-center justify-center gap-8 relative z-10">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-20 h-20 rounded-[2rem] border border-accent/20 bg-[#110c0a]/80 backdrop-blur-md flex flex-col items-center justify-center animate-float shadow-[0_0_40px_rgba(212,175,55,0.05)] hover:border-accent/60 transition-all duration-500 group cursor-default"
              style={{ animationDelay: `${i * 0.8}s` }}
            >
              <div className="text-accent font-heading text-3xl group-hover:scale-110 transition-transform">0{i + 1}</div>
              <div className="absolute -bottom-8 text-[10px] text-accent/40 font-body uppercase tracking-[0.3em] font-bold">Node {i + 1}</div>

              {/* Inner orbiting light */}
              <div className="absolute inset-0 rounded-[2rem] border border-accent/0 group-hover:border-accent/20 group-hover:scale-110 transition-all duration-700" />
            </div>
          ))}
        </div>
      </div>

      {/* System Status Grid */}
      <div className="grid grid-cols-2 gap-4 mt-8">
        {[
          { label: "Neural Flow", value: "OPTIMAL", color: "text-success" },
          { label: "Sync Status", value: "VERIFIED", color: "text-accent" }
        ].map((item, i) => (
          <div key={i} className="bg-white/[0.03] border border-white/5 rounded-2xl p-5 flex flex-col items-center gap-1 group overflow-hidden relative transition-all hover:bg-white/[0.05] hover:border-white/10">
            <div className="absolute top-0 left-0 w-full h-full bg-accent/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] relative z-10 font-bold">{item.label}</span>
            <span className={`text-xs font-bold relative z-10 tracking-widest ${item.color}`}>{item.value}</span>
            <div className="w-full h-1 bg-white/5 rounded-full mt-3 relative z-10 overflow-hidden">
              <div className="h-full bg-accent/30 animate-flow" style={{ animationDuration: '3s', animationDelay: `${i * 1.5}s` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Decorative pulse line */}
      <div className="flex items-center gap-4 opacity-20">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-accent" />
        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-gold shadow-[0_0_10px_hsl(var(--accent))]" />
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-accent" />
      </div>
    </div>
  );
};

export default QueueVisualization;
