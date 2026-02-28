import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Radio, CalendarDays, BrainCircuit,
  Bell, BarChart3, Server, Settings, Menu, X, LogOut,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const navItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Live Queue", icon: Radio, path: "/dashboard/live-queue" },
  { label: "Appointments", icon: CalendarDays, path: "/dashboard/appointments" },
  { label: "AI Forecasting", icon: BrainCircuit, path: "/dashboard/forecasting" },
  { label: "Notifications", icon: Bell, path: "/dashboard/notifications" },
  { label: "Analytics", icon: BarChart3, path: "/dashboard/analytics" },
  { label: "Infrastructure", icon: Server, path: "/dashboard/infrastructure" },
  { label: "Settings", icon: Settings, path: "/dashboard/settings" },
];


const DashboardSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/signin");
  };

  const userInitials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'AD';

  const nav = (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b border-border overflow-hidden">
        <Link to="/dashboard" className="flex items-center justify-center" onClick={() => setMobileOpen(false)}>
          <img src="/logo.svg" alt="Logo" className="h-20 w-auto" />
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-body transition-all ${isActive(item.path)
              ? "bg-sidebar-accent text-accent glow-gold-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50"
              }`}
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-border space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-accent/20">
            <AvatarImage src={user?.avatarUrl} alt={user?.name} />
            <AvatarFallback className="bg-accent/20 text-accent text-xs font-semibold">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-body text-foreground truncate">{user?.name || "Admin User"}</p>
            <p className="text-xs text-muted-foreground font-body truncate">{user?.email || "admin@queulift.com"}</p>
            <p className="text-[10px] text-accent/70 font-body truncate uppercase tracking-tighter">{user?.company || "Demo Corp"}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sm font-body text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-card border border-border text-foreground"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 h-screen left-0 z-40 w-64 bg-background border-r border-border transform transition-transform duration-200 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}>
        {nav}
      </aside>
    </>
  );
};

export default DashboardSidebar;
