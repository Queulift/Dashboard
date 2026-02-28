import { Bell, Search, Command as CommandIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CommandMenu } from "./CommandMenu";

const DashboardHeader = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleNotificationClick = () => {
    navigate("/dashboard/notifications");
  };

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-64 hidden sm:block">
          <button
            onClick={() => setOpen(true)}
            className="flex h-9 w-full items-center gap-2 rounded-md border border-border bg-secondary px-3 text-sm text-muted-foreground hover:bg-secondary/80 transition-colors"
          >
            <Search className="h-4 w-4" />
            <span>Search...</span>
            <kbd className="pointer-events-none ml-auto hidden h-5 select-none items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
              <span className="text-xs">⌘</span>K
            </kbd>
          </button>
        </div>
      </div>

      <CommandMenu open={open} setOpen={setOpen} />

      <div className="flex items-center gap-3">
        <button 
          onClick={handleNotificationClick}
          className="relative p-2 rounded-md hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
        </button>
        <div className="h-6 w-px bg-border" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse-gold" />
          <span className="text-xs text-muted-foreground font-body">Live</span>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
