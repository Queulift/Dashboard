const AIProcessingWidget = () => {
  return (
    <div className="bg-card border border-border rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg text-foreground">AI Processing</h3>
        <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded font-body">Active</span>
      </div>

      {/* Waveform animation */}
      <div className="flex items-center justify-center gap-1 h-16">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="w-1.5 bg-accent/60 rounded-full animate-pulse-gold"
            style={{
              height: `${Math.sin(i * 0.5) * 30 + 35}%`,
              animationDelay: `${i * 0.1}s`,
              animationDuration: `${1 + Math.random()}s`,
            }}
          />
        ))}
      </div>

      {/* Processing nodes */}
      <div className="flex items-center justify-between">
        {["Ingest", "Analyze", "Predict", "Optimize"].map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse-gold" style={{ animationDelay: `${i * 0.5}s` }} />
            <span className="text-xs text-muted-foreground font-body">{step}</span>
            {i < 3 && <div className="w-6 h-px bg-border ml-1" />}
          </div>
        ))}
      </div>

      <p className="text-xs text-center text-muted-foreground font-body">
        Powered by GPU-Accelerated AI Engine
      </p>
    </div>
  );
};

export default AIProcessingWidget;
