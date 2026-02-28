import {
  CalendarDays, Plus, Clock, Users, BrainCircuit, CheckCircle2,
  XCircle, BarChart3, Phone, Mail, MessageSquare, Sparkles,
  ChevronRight, AlertCircle, RefreshCw, Trash2, Edit3, Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import StatCard from "@/components/dashboard/StatCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useState } from "react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialSlots = [
  { time: "9:00 AM", booked: 4, total: 6, status: "available" },
  { time: "10:00 AM", booked: 6, total: 6, status: "full" },
  { time: "11:00 AM", booked: 5, total: 6, status: "available" },
  { time: "12:00 PM", booked: 3, total: 6, status: "available" },
  { time: "1:00 PM", booked: 6, total: 6, status: "full" },
  { time: "2:00 PM", booked: 2, total: 6, status: "available" },
  { time: "3:00 PM", booked: 0, total: 6, status: "ai-adjusted" },
  { time: "4:00 PM", booked: 1, total: 8, status: "ai-adjusted" },
];

const bookingVolume = [
  { day: "Mon", bookings: 32 }, { day: "Tue", bookings: 28 }, { day: "Wed", bookings: 35 },
  { day: "Thu", bookings: 41 }, { day: "Fri", bookings: 38 }, { day: "Sat", bookings: 18 },
  { day: "Sun", bookings: 8 },
];

const noShowTrend = [
  { week: "W1", rate: 12 }, { week: "W2", rate: 10 }, { week: "W3", rate: 8 },
  { week: "W4", rate: 6 }, { week: "W5", rate: 5 },
];

const initialAppointments = [
  { id: 1, name: "Robert Hayes", time: "2:15 PM", service: "Consultation", confirmed: true, phone: "+1 555-0101", email: "r.hayes@email.com" },
  { id: 2, name: "Diana Prince", time: "2:30 PM", service: "Check-in", confirmed: true, phone: "+1 555-0202", email: "d.prince@email.com" },
  { id: 3, name: "Chris Evans", time: "2:45 PM", service: "Payment", confirmed: false, phone: "+1 555-0303", email: "c.evans@email.com" },
  { id: 4, name: "Natasha Roman", time: "3:00 PM", service: "Support", confirmed: true, phone: "+1 555-0404", email: "n.roman@email.com" },
  { id: 5, name: "Bruce Wayne", time: "3:15 PM", service: "Consultation", confirmed: false, phone: "+1 555-0505", email: "b.wayne@email.com" },
];

const serviceColors: Record<string, string> = {
  "Consultation": "bg-accent/20 text-accent",
  "Check-in": "bg-info/20 text-info",
  "Payment": "bg-warning/20 text-warning",
  "Support": "bg-success/20 text-success",
};

const Appointments = () => {
  const [slots, setSlots] = useState(initialSlots);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [showNewSlotModal, setShowNewSlotModal] = useState(false);
  const [newSlotTime, setNewSlotTime] = useState("");
  const [newSlotCapacity, setNewSlotCapacity] = useState("6");
  const [selectedAppt, setSelectedAppt] = useState<typeof initialAppointments[0] | null>(null);
  const [isSendingReminder, setIsSendingReminder] = useState<number | null>(null);

  const handleNewSlot = () => {
    if (!newSlotTime) {
      toast.error("Please select a time for the new slot.");
      return;
    }
    const cap = parseInt(newSlotCapacity) || 6;
    setSlots(prev => [...prev, { time: newSlotTime, booked: 0, total: cap, status: "available" }]);
    toast.success(`New slot added at ${newSlotTime}`, { description: `Capacity: ${cap} visitors` });
    setShowNewSlotModal(false);
    setNewSlotTime("");
    setNewSlotCapacity("6");
  };

  const handleBookSlot = (time: string) => {
    setSlots(prev => prev.map(s => {
      if (s.time === time && s.booked < s.total) {
        const newBooked = s.booked + 1;
        const newStatus = newBooked === s.total ? "full" : s.status;
        toast.success(`Slot booked at ${time}`, { description: `${newBooked}/${s.total} spots filled.` });
        return { ...s, booked: newBooked, status: newStatus };
      }
      return s;
    }));
  };

  const handleCancelSlot = (time: string) => {
    setSlots(prev => prev.map(s => {
      if (s.time === time && s.booked > 0) {
        const newBooked = s.booked - 1;
        toast(`Booking cancelled at ${time}`);
        return { ...s, booked: newBooked, status: "available" };
      }
      return s;
    }));
  };

  const handleConfirm = (id: number) => {
    setAppointments(prev => prev.map(a =>
      a.id === id ? { ...a, confirmed: true } : a
    ));
    const appt = appointments.find(a => a.id === id);
    toast.success(`${appt?.name} confirmed`, { description: "SMS confirmation sent automatically." });
  };

  const handleCancel = (id: number) => {
    const appt = appointments.find(a => a.id === id);
    setAppointments(prev => prev.filter(a => a.id !== id));
    toast.error(`Appointment for ${appt?.name} cancelled`, { description: "Slot freed and visitor notified." });
    setSelectedAppt(null);
  };

  const handleSendReminder = (id: number) => {
    const appt = appointments.find(a => a.id === id);
    setIsSendingReminder(id);
    setTimeout(() => {
      setIsSendingReminder(null);
      toast.success(`Reminder sent to ${appt?.name}`, { description: `SMS delivered to ${appt?.phone}` });
    }, 1500);
  };

  const handleAiReoptimize = () => {
    toast.promise(
      new Promise((res) => setTimeout(res, 2000)),
      {
        loading: "AI re-optimizing schedule...",
        success: "Schedule re-optimized. 2 slots adjusted for predicted demand.",
        error: "Optimization failed.",
      }
    );
  };

  const confirmedCount = appointments.filter(a => a.confirmed).length;
  const pendingCount = appointments.filter(a => !a.confirmed).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading text-foreground">Appointment Scheduling</h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Manage time slots with AI auto-adjustment</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Button variant="secondary" size="sm" className="flex-1 sm:flex-none font-body text-[10px] font-bold uppercase tracking-widest border border-border/50 bg-secondary/30 h-10 px-5 transition-all hover:bg-secondary/50" onClick={handleAiReoptimize}>
            <Sparkles className="h-3.5 w-3.5 mr-2 text-accent animate-pulse" /> <span className="hidden xs:inline">AI</span> Re-Optimize
          </Button>
          <Button variant="gold" size="sm" className="flex-1 sm:flex-none font-body text-[10px] font-bold uppercase tracking-widest h-10 px-5 shadow-glow-gold" onClick={() => setShowNewSlotModal(true)}>
            <Plus className="h-4 w-4 mr-1.5" /> <span className="hidden xs:inline">New Slot</span><span className="xs:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Bookings" value={27} icon={<CalendarDays className="h-5 w-5" />} trend={{ value: "8% more", positive: true }} />
        <StatCard title="Available Slots" value={slots.filter(s => s.status !== "full").length} icon={<Clock className="h-5 w-5" />} subtitle="Across all windows" />
        <StatCard title="AI-Adjusted" value={slots.filter(s => s.status === "ai-adjusted").length} icon={<BrainCircuit className="h-5 w-5" />} subtitle="Slots optimized by AI" />
        <StatCard title="No-Show Rate" value="5%" icon={<Users className="h-5 w-5" />} trend={{ value: "3% improved", positive: true }} />
      </div>

      {/* Confirmation Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-success/10 border border-success/20 rounded-xl p-5 flex items-center gap-4 transition-all hover:shadow-glow-green/10 cursor-default group">
          <div className="w-12 h-12 rounded-2xl bg-success/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
            <CheckCircle2 className="h-6 w-6 text-success" />
          </div>
          <div>
            <p className="text-sm font-body font-bold text-foreground">{confirmedCount} Confirmed Appointments</p>
            <p className="text-[10px] font-bold text-success/70 font-body uppercase tracking-widest mt-0.5">Ready for today's sessions</p>
          </div>
        </div>
        <div className="bg-warning/10 border border-warning/20 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-5 transition-all hover:shadow-glow-orange/10 group">
          <div className="flex items-center gap-4 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-warning/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
              <AlertCircle className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm font-body font-bold text-foreground">{pendingCount} Pending Confirmations</p>
              <p className="text-[10px] font-bold text-warning/70 font-body uppercase tracking-widest mt-0.5">Requires manual verification</p>
            </div>
          </div>
          <Button
            variant="gold"
            size="sm"
            className="w-full sm:w-auto font-body text-[10px] font-bold uppercase tracking-widest h-10 px-6 shadow-glow-gold"
            onClick={() => { appointments.filter(a => !a.confirmed).forEach(a => handleSendReminder(a.id)); }}
          >
            <Send className="h-3.5 w-3.5 mr-2" /> Remind All
          </Button>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="bg-card border border-border rounded-xl shadow-lg border-t-accent/30 overflow-hidden">
        <div className="p-5 border-b border-border bg-accent/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
              <CalendarDays className="h-4 w-4 text-accent" />
            </div>
            <h3 className="font-heading text-lg text-foreground tracking-tight">Daily Performance Windows</h3>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-secondary/80 px-3 py-1 rounded-full">{slots.length} Windows Defined</span>
        </div>
        <div className="divide-y divide-border/50">
          {slots.map((slot) => (
            <div key={slot.time} className="p-5 flex flex-col md:flex-row md:items-center gap-6 hover:bg-secondary/40 transition-all group relative border-l-2 border-transparent hover:border-accent">
              <div className="flex items-center justify-between md:w-32 flex-shrink-0">
                <span className="text-sm font-body font-bold text-foreground group-hover:text-accent transition-colors">{slot.time}</span>
                <span className={`md:hidden text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-xl border border-current opacity-70 ${slot.status === "full" ? "text-destructive"
                  : slot.status === "ai-adjusted" ? "text-info"
                    : "text-success"
                  }`}>
                  {slot.status === "ai-adjusted" ? "AI Adjusted" : slot.status}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-5 flex-1">
                <div className="flex gap-1.5 flex-wrap min-w-[120px]">
                  {Array.from({ length: slot.total }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-full transition-all duration-500 ${i < slot.booked ? "bg-accent shadow-glow-gold scale-110" : "bg-border/20 border border-border/10"}`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex-1 relative h-2.5 bg-secondary/40 rounded-full overflow-hidden border border-border/10">
                    <div
                      className={`absolute inset-0 transition-all duration-1000 ${slot.booked === slot.total ? "bg-destructive/60" : "bg-accent/60 shadow-glow-gold"}`}
                      style={{ width: `${(slot.booked / slot.total) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono font-bold text-muted-foreground tabular-nums w-12 text-right">
                    {slot.booked} / {slot.total}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-5 flex-shrink-0 md:pt-0 pt-4 border-t md:border-t-0 border-border/30">
                <span className={`hidden md:inline-block text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-xl border border-current opacity-60 ${slot.status === "full" ? "text-destructive"
                  : slot.status === "ai-adjusted" ? "text-info"
                    : "text-success"
                  }`}>
                  {slot.status === "ai-adjusted" ? "AI Optimized" : slot.status}
                </span>
                <div className="flex gap-2 w-full md:w-auto">
                  {slot.status !== "full" && (
                    <Button
                      variant="gold"
                      size="sm"
                      className="flex-1 md:flex-none md:opacity-0 md:group-hover:opacity-100 transition-all h-9 text-[10px] font-bold uppercase tracking-widest px-6 shadow-glow-gold"
                      onClick={() => handleBookSlot(slot.time)}
                    >
                      Book Slot
                    </Button>
                  )}
                  {slot.booked > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 md:flex-none md:opacity-0 md:group-hover:opacity-100 transition-all h-9 text-[10px] font-bold uppercase tracking-widest px-6 border border-border/40 hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleCancelSlot(slot.time)}
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="bg-card border border-border rounded-xl shadow-lg border-t-accent/30">
        <div className="p-5 border-b border-border bg-accent/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
              <Clock className="h-4 w-4 text-accent" />
            </div>
            <h3 className="font-heading text-lg text-foreground tracking-tight">VIP & Registered Visitors</h3>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-secondary/80 px-3 py-1 rounded-full">{appointments.length} Total Registered</p>
        </div>
        <div className="divide-y divide-border/50">
          {appointments.map((a) => (
            <div
              key={a.id}
              className="p-5 flex flex-col md:flex-row md:items-center gap-6 hover:bg-secondary/40 transition-all cursor-pointer group border-l-2 border-transparent hover:border-accent"
              onClick={() => setSelectedAppt(a)}
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/20 flex items-center justify-center text-base font-bold text-accent flex-shrink-0 group-hover:shadow-glow-gold/30 transition-all duration-500">
                  {a.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-body font-bold text-foreground group-hover:text-accent transition-colors truncate pr-3">{a.name}</p>
                    <span className="md:hidden text-[12px] font-mono font-bold text-accent bg-accent/10 px-3 py-1 rounded-lg border border-accent/20">{a.time}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-xl border border-current opacity-70 ${serviceColors[a.service] || "bg-secondary text-muted-foreground"}`}>
                      {a.service}
                    </span>
                    {a.confirmed && (
                      <span className="flex items-center gap-1.5 text-[9px] text-success font-bold uppercase tracking-widest bg-success/10 px-2.5 py-1 rounded-xl border border-success/20 animate-pulse-gold">
                        <CheckCircle2 className="h-3 w-3" /> Confirmed
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto border-t md:border-t-0 border-border/30 pt-5 md:pt-0">
                <span className="hidden md:inline-block text-[13px] font-mono font-bold text-foreground bg-secondary/50 px-4 py-1.5 rounded-xl border border-border/50">{a.time}</span>

                {!a.confirmed && (
                  <div className="flex items-center gap-2.5 w-full md:w-auto" onClick={e => e.stopPropagation()}>
                    <Button
                      variant="gold"
                      size="sm"
                      className="flex-1 md:flex-none h-10 text-[10px] font-bold uppercase tracking-widest px-6 shadow-glow-gold transition-all hover:scale-105"
                      onClick={() => handleConfirm(a.id)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" /> Confirm
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1 md:flex-none h-10 text-[10px] font-bold uppercase tracking-widest px-6 border border-border/50 transition-all hover:bg-secondary/70"
                      disabled={isSendingReminder === a.id}
                      onClick={() => handleSendReminder(a.id)}
                    >
                      {isSendingReminder === a.id ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <MessageSquare className="h-4 w-4 mr-2" />
                      )}
                      Remind
                    </Button>
                  </div>
                )}

                {a.confirmed && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 md:flex-none h-10 text-[10px] font-bold uppercase tracking-widest px-6 border border-border/30 md:opacity-0 md:group-hover:opacity-100 transition-all hover:bg-accent/10"
                    onClick={() => handleSendReminder(a.id)}
                  >
                    <Send className="h-4 w-4 mr-2" /> Update
                  </Button>
                )}

                <ChevronRight className="hidden md:block h-5 w-5 text-muted-foreground opacity-20 group-hover:opacity-100 transition-all group-hover:translate-x-1 group-hover:text-accent" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-accent" />
            <h3 className="font-heading text-lg text-foreground">Weekly Booking Volume</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bookingVolume}>
              <XAxis dataKey="day" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={false} contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }} />
              <Bar dataKey="bookings" fill="hsl(38, 65%, 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <div className="flex items-center gap-2 mb-1">
            <BrainCircuit className="h-4 w-4 text-success" />
            <h3 className="font-heading text-lg text-foreground">No-Show Rate Trend</h3>
          </div>
          <p className="text-xs text-muted-foreground font-body mb-4">5-week improvement tracked by AI model</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={noShowTrend}>
              <XAxis dataKey="week" stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(30, 25%, 50%)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <Tooltip cursor={false} contentStyle={{ backgroundColor: "hsl(25, 45%, 13%)", border: "1px solid hsl(25, 30%, 20%)", borderRadius: "8px", color: "hsl(35, 52%, 78%)", fontFamily: "Titillium Web" }} />
              <Line type="monotone" dataKey="rate" stroke="hsl(142, 60%, 40%)" strokeWidth={2} dot={{ fill: "hsl(142, 60%, 40%)", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Optimization Banner */}
      <div className="bg-gradient-to-r from-accent/10 to-accent/5 border border-accent/20 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6 shadow-inner">
        <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center flex-shrink-0 shadow-lg border border-accent/30 animate-pulse-gold">
          <BrainCircuit className="h-7 w-7 text-accent" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-accent">Active Neural Optimization</p>
            <div className="h-1 w-1 rounded-full bg-accent animate-ping" />
          </div>
          <p className="text-sm font-body font-bold text-foreground">Intelligent Schedule Adjustment</p>
          <p className="text-xs text-muted-foreground font-body leading-relaxed max-w-2xl">
            Optimized windows at <span className="text-accent font-bold">3:00 PM</span> and <span className="text-accent font-bold">4:00 PM</span>.
            Predicted no-show probability: <span className="text-success font-bold">4.2%</span>.
            Suggested operational strategy: Open <span className="text-foreground font-bold">Counter 4</span> at 11:00 AM to absorb peak density.
          </p>
        </div>
        <Button variant="gold-outline" size="sm" className="w-full md:w-auto font-bold text-[10px] uppercase tracking-widest h-10 px-8 border-accent/40 hover:bg-accent/10" onClick={handleAiReoptimize}>
          <RefreshCw className="h-3.5 w-3.5 mr-2" /> Re-Optimize
        </Button>
      </div>

      {/* New Slot Modal */}
      <Dialog open={showNewSlotModal} onOpenChange={setShowNewSlotModal}>
        <DialogContent className="bg-card border-border text-foreground font-body">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Add New Time Slot</DialogTitle>
            <DialogDescription className="text-muted-foreground font-body text-sm">
              Create a new appointment window for today's schedule.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-body text-foreground">Time</Label>
              <Input
                type="time"
                value={newSlotTime}
                onChange={e => setNewSlotTime(e.target.value)}
                className="bg-secondary border-border text-foreground font-body"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-body text-foreground">Max Capacity</Label>
              <Input
                type="number"
                min={1}
                max={20}
                value={newSlotCapacity}
                onChange={e => setNewSlotCapacity(e.target.value)}
                className="bg-secondary border-border text-foreground font-body"
                placeholder="6"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="gold" className="font-body flex-1" onClick={handleNewSlot}>
                <Plus className="h-4 w-4 mr-2" /> Create Slot
              </Button>
              <Button variant="ghost" className="font-body" onClick={() => setShowNewSlotModal(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Appointment Detail Modal */}
      {selectedAppt && (
        <Dialog open={!!selectedAppt} onOpenChange={() => setSelectedAppt(null)}>
          <DialogContent className="bg-card border-border text-foreground font-body">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-sm text-accent font-semibold">
                  {selectedAppt.name.split(" ").map(n => n[0]).join("")}
                </div>
                {selectedAppt.name}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground font-body">
                Appointment details and quick actions
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-secondary/50 rounded-lg p-3 space-y-1">
                  <p className="text-xs text-muted-foreground font-body">Time</p>
                  <p className="text-sm font-semibold text-foreground font-body">{selectedAppt.time}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-3 space-y-1">
                  <p className="text-xs text-muted-foreground font-body">Service</p>
                  <p className="text-sm font-semibold text-foreground font-body">{selectedAppt.service}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-sm font-body text-muted-foreground">
                  <Phone className="h-4 w-4 text-accent" />
                  <a href={`tel:${selectedAppt.phone}`} className="hover:text-foreground transition-colors">{selectedAppt.phone}</a>
                </div>
                <div className="flex items-center gap-3 text-sm font-body text-muted-foreground">
                  <Mail className="h-4 w-4 text-accent" />
                  <a href={`mailto:${selectedAppt.email}`} className="hover:text-foreground transition-colors">{selectedAppt.email}</a>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                {!selectedAppt.confirmed && (
                  <Button variant="gold" size="sm" className="font-body flex-1" onClick={() => { handleConfirm(selectedAppt.id); setSelectedAppt(null); }}>
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Confirm
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="font-body flex-1" onClick={() => { handleSendReminder(selectedAppt.id); setSelectedAppt(null); }}>
                  <MessageSquare className="h-4 w-4 mr-1" /> Send Reminder
                </Button>
                <Button variant="ghost" size="sm" className="font-body text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleCancel(selectedAppt.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Appointments;
