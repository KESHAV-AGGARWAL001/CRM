"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { formatDate, formatDateTime } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus, Phone, MapPin, Mail, Calendar, Clock, CheckCircle, User, Trash2 } from "lucide-react";

const REMINDER_TYPES = [
  { value: "call", label: "Call", icon: Phone },
  { value: "visit", label: "Site Visit", icon: MapPin },
  { value: "email", label: "Email", icon: Mail },
  { value: "follow_up", label: "Follow Up", icon: Clock },
  { value: "meeting", label: "Meeting", icon: Calendar },
];

const REMINDER_COLORS: Record<string, string> = {
  call: "bg-blue-500",
  visit: "bg-orange-500",
  email: "bg-green-500",
  follow_up: "bg-purple-500",
  meeting: "bg-pink-500",
};

interface CalendarViewProps {
  initialReminders: Array<Record<string, unknown>>;
  leads: Array<Record<string, unknown>>;
}

export function CalendarView({ initialReminders, leads }: CalendarViewProps) {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [reminders, setReminders] = useState(initialReminders);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newLeadId, setNewLeadId] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newType, setNewType] = useState("follow_up");
  const [newMessage, setNewMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentDate.toLocaleString("en-IN", { month: "long", year: "numeric" });

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  function getRemindersForDay(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return reminders.filter((r) => {
      const rDate = new Date(r.reminder_date as string).toISOString().split("T")[0];
      return rDate === dateStr;
    });
  }

  async function fetchReminders() {
    const res = await fetch(`/api/reminders?month=${month + 1}&year=${year}`);
    if (res.ok) {
      const data = await res.json();
      setReminders(data);
    }
  }

  function prevMonth() {
    const d = new Date(year, month - 1, 1);
    setCurrentDate(d);
  }

  function nextMonth() {
    const d = new Date(year, month + 1, 1);
    setCurrentDate(d);
  }

  useEffect(() => {
    fetchReminders();
  }, [month, year]);

  async function handleAddReminder() {
    if (!newLeadId || !newDate || !newType) {
      toast.error("Please fill all required fields");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_id: newLeadId,
          reminder_date: new Date(newDate).toISOString(),
          reminder_type: newType,
          message: newMessage || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to create reminder");
      toast.success("Reminder created");
      setAddOpen(false);
      setNewLeadId("");
      setNewDate("");
      setNewType("follow_up");
      setNewMessage("");
      fetchReminders();
    } catch {
      toast.error("Failed to create reminder");
    } finally {
      setSaving(false);
    }
  }

  async function toggleComplete(id: string, currentState: boolean) {
    const res = await fetch(`/api/reminders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_completed: !currentState }),
    });
    if (res.ok) {
      setReminders((prev) =>
        prev.map((r) => r.id === id ? { ...r, is_completed: !currentState } : r)
      );
      toast.success(currentState ? "Marked as pending" : "Marked as completed");
    }
  }

  async function deleteReminder(id: string) {
    const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReminders((prev) => prev.filter((r) => r.id !== id));
      toast.success("Reminder deleted");
    }
  }

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const upcomingReminders = reminders
    .filter((r) => !r.is_completed && new Date(r.reminder_date as string) >= new Date(todayStr))
    .slice(0, 10);

  const selectedReminders = selectedDate
    ? reminders.filter((r) => {
        const rDate = new Date(r.reminder_date as string).toISOString().split("T")[0];
        return rDate === selectedDate;
      })
    : [];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={prevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <CardTitle className="text-lg">{monthName}</CardTitle>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" /> Add Reminder
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New Reminder</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Lead *</Label>
                    <Select value={newLeadId} onValueChange={setNewLeadId}>
                      <SelectTrigger><SelectValue placeholder="Select lead" /></SelectTrigger>
                      <SelectContent>
                        {leads.map((lead) => (
                          <SelectItem key={lead.id as string} value={lead.id as string}>
                            {lead.name as string} - {lead.phone as string}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date & Time *</Label>
                    <Input type="datetime-local" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Type *</Label>
                    <Select value={newType} onValueChange={setNewType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {REMINDER_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Message</Label>
                    <Textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Add a note..." />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddReminder} disabled={saving}>
                      {saving ? "Saving..." : "Create"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-px bg-muted rounded-lg overflow-hidden">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="bg-card p-2 text-center text-xs font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
              {days.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="bg-card p-2 min-h-[80px]" />;
                }

                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const dayReminders = getRemindersForDay(day);
                const isToday = dateStr === todayStr;
                const isSelected = dateStr === selectedDate;

                return (
                  <div
                    key={day}
                    className={cn(
                      "bg-card p-2 min-h-[80px] cursor-pointer transition-colors hover:bg-accent/50",
                      isSelected && "ring-2 ring-primary",
                      isToday && "bg-primary/5"
                    )}
                    onClick={() => setSelectedDate(dateStr)}
                  >
                    <div className={cn(
                      "text-sm mb-1",
                      isToday && "font-bold text-primary"
                    )}>
                      {day}
                    </div>
                    <div className="space-y-0.5">
                      {dayReminders.slice(0, 3).map((r) => (
                        <div
                          key={r.id as string}
                          className={cn(
                            "h-1.5 rounded-full",
                            r.is_completed ? "bg-gray-300" : REMINDER_COLORS[r.reminder_type as string] || "bg-blue-500"
                          )}
                        />
                      ))}
                      {dayReminders.length > 3 && (
                        <p className="text-[10px] text-muted-foreground">+{dayReminders.length - 3} more</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {REMINDER_TYPES.map((t) => (
                <div key={t.value} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className={cn("h-2.5 w-2.5 rounded-full", REMINDER_COLORS[t.value])} />
                  {t.label}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {selectedDate && selectedReminders.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Reminders for {formatDate(selectedDate)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {selectedReminders.map((r) => {
                const lead = r.leads as Record<string, unknown> | null;
                const typeConfig = REMINDER_TYPES.find((t) => t.value === r.reminder_type);
                const TypeIcon = typeConfig?.icon || Clock;

                return (
                  <div
                    key={r.id as string}
                    className={cn(
                      "flex items-start gap-3 rounded-md border p-3",
                      r.is_completed && "opacity-60"
                    )}
                  >
                    <Checkbox
                      checked={r.is_completed as boolean}
                      onCheckedChange={() => toggleComplete(r.id as string, r.is_completed as boolean)}
                    />
                    <TypeIcon className={cn("h-4 w-4 mt-0.5", REMINDER_COLORS[r.reminder_type as string]?.replace("bg-", "text-"))} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={cn("font-medium text-sm", r.is_completed && "line-through")}>
                          {typeConfig?.label}
                        </span>
                        <Badge variant="outline" className="text-xs">{lead?.name as string}</Badge>
                      </div>
                      {r.message && (
                        <p className="mt-1 text-sm text-muted-foreground">{r.message as string}</p>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(r.reminder_date as string)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => deleteReminder(r.id as string)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Reminders</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingReminders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming reminders</p>
            ) : (
              <div className="space-y-3">
                {upcomingReminders.map((r) => {
                  const lead = r.leads as Record<string, unknown> | null;
                  const typeConfig = REMINDER_TYPES.find((t) => t.value === r.reminder_type);
                  const TypeIcon = typeConfig?.icon || Clock;

                  return (
                    <div key={r.id as string} className="flex items-start gap-2">
                      <div className={cn("mt-1 h-2 w-2 rounded-full shrink-0", REMINDER_COLORS[r.reminder_type as string])} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{lead?.name as string}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <TypeIcon className="h-3 w-3" />
                          <span>{typeConfig?.label}</span>
                          <span>·</span>
                          <span>{formatDate(r.reminder_date as string)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total this month</span>
              <span className="font-medium">{reminders.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Completed</span>
              <span className="font-medium text-green-600">
                {reminders.filter((r) => r.is_completed).length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Pending</span>
              <span className="font-medium text-yellow-600">
                {reminders.filter((r) => !r.is_completed).length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overdue</span>
              <span className="font-medium text-red-600">
                {reminders.filter((r) => !r.is_completed && new Date(r.reminder_date as string) < new Date(todayStr)).length}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
