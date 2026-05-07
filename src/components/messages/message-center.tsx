"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MESSAGE_CHANNELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import { Send, MessageSquare, Phone, Mail, ArrowUpRight, ArrowDownLeft, Search, X, Plus, Loader2 } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

const CHANNEL_ICONS: Record<string, typeof MessageSquare> = {
  whatsapp: MessageSquare,
  sms: Phone,
  email: Mail,
};

const STATUS_COLORS: Record<string, string> = {
  pending: "text-yellow-600",
  sent: "text-blue-600",
  delivered: "text-green-600",
  read: "text-green-700",
  failed: "text-red-600",
};

interface MessageCenterProps {
  messages: Array<Record<string, unknown>>;
  templates: Array<Record<string, unknown>>;
  leads: Array<Record<string, unknown>>;
  isAdmin: boolean;
}

export function MessageCenter({ messages, templates, leads, isAdmin }: MessageCenterProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);

  const [selectedLead, setSelectedLead] = useState("");
  const [selectedChannel, setSelectedChannel] = useState<string>("whatsapp");
  const [messageContent, setMessageContent] = useState("");
  const [sending, setSending] = useState(false);

  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateChannel, setNewTemplateChannel] = useState("whatsapp");
  const [newTemplateContent, setNewTemplateContent] = useState("");
  const [savingTemplate, setSavingTemplate] = useState(false);

  const filtered = messages.filter((msg) => {
    const lead = msg.leads as Record<string, string> | null;
    const matchSearch = !search ||
      lead?.name?.toLowerCase().includes(search.toLowerCase()) ||
      (msg.content as string)?.toLowerCase().includes(search.toLowerCase());
    const matchChannel = channelFilter === "all" || msg.channel === channelFilter;
    return matchSearch && matchChannel;
  });

  async function handleSend() {
    if (!selectedLead || !selectedChannel || !messageContent.trim()) {
      toast.error("Please fill all required fields");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_id: selectedLead,
          channel: selectedChannel,
          content: messageContent,
        }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      toast.success("Message sent");
      setSelectedLead("");
      setMessageContent("");
      router.refresh();
    } catch {
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  }

  function applyTemplate(template: Record<string, unknown>) {
    setSelectedChannel(template.channel as string);
    setMessageContent(template.content as string);
  }

  async function handleCreateTemplate() {
    if (!newTemplateName || !newTemplateContent) {
      toast.error("Please fill all fields");
      return;
    }
    setSavingTemplate(true);
    try {
      const res = await fetch("/api/messages/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTemplateName,
          channel: newTemplateChannel,
          content: newTemplateContent,
        }),
      });
      if (!res.ok) throw new Error("Failed to create template");
      toast.success("Template created");
      setTemplateDialogOpen(false);
      setNewTemplateName("");
      setNewTemplateContent("");
      router.refresh();
    } catch {
      toast.error("Failed to create template");
    } finally {
      setSavingTemplate(false);
    }
  }

  return (
    <Tabs defaultValue="messages">
      <TabsList>
        <TabsTrigger value="messages">Message History</TabsTrigger>
        <TabsTrigger value="compose">Compose</TabsTrigger>
        <TabsTrigger value="templates">Templates</TabsTrigger>
      </TabsList>

      <TabsContent value="messages" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={channelFilter} onValueChange={setChannelFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Channels</SelectItem>
              {MESSAGE_CHANNELS.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(search || channelFilter !== "all") && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setChannelFilter("all"); }}>
              <X className="mr-1 h-4 w-4" /> Clear
            </Button>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No messages" description="Send your first message to a lead" />
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8"></TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Lead</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((msg) => {
                    const lead = msg.leads as Record<string, string> | null;
                    const ChannelIcon = CHANNEL_ICONS[msg.channel as string] || MessageSquare;
                    const isOutbound = msg.direction === "outbound";

                    return (
                      <TableRow key={msg.id as string}>
                        <TableCell>
                          {isOutbound ? (
                            <ArrowUpRight className="h-4 w-4 text-blue-500" />
                          ) : (
                            <ArrowDownLeft className="h-4 w-4 text-green-500" />
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <ChannelIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm capitalize">{msg.channel as string}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium text-sm">{lead?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{lead?.phone}</p>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-xs truncate text-sm">{msg.content as string}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={STATUS_COLORS[msg.status as string]}>
                            {msg.status as string}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDateTime(msg.created_at as string)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="compose" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Compose Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Lead *</Label>
                <Select value={selectedLead} onValueChange={setSelectedLead}>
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
                <Label>Channel *</Label>
                <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MESSAGE_CHANNELS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {templates.length > 0 && (
              <div className="space-y-2">
                <Label>Use Template (optional)</Label>
                <div className="flex flex-wrap gap-2">
                  {templates
                    .filter((t) => t.channel === selectedChannel)
                    .map((t) => (
                      <Button
                        key={t.id as string}
                        variant="outline"
                        size="sm"
                        onClick={() => applyTemplate(t)}
                      >
                        {t.name as string}
                      </Button>
                    ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Message *</Label>
              <Textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Type your message..."
                rows={5}
              />
            </div>

            <Button onClick={handleSend} disabled={sending || !selectedLead || !messageContent.trim()}>
              {sending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
              ) : (
                <><Send className="mr-2 h-4 w-4" /> Send Message</>
              )}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="templates" className="space-y-4">
        <div className="flex justify-end">
          {isAdmin && (
            <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" /> Create Template
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Template</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={newTemplateName} onChange={(e) => setNewTemplateName(e.target.value)} placeholder="e.g., Welcome Message" />
                  </div>
                  <div className="space-y-2">
                    <Label>Channel</Label>
                    <Select value={newTemplateChannel} onValueChange={setNewTemplateChannel}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {MESSAGE_CHANNELS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Content</Label>
                    <Textarea value={newTemplateContent} onChange={(e) => setNewTemplateContent(e.target.value)} placeholder="Hi {{name}}, ..." rows={4} />
                    <p className="text-xs text-muted-foreground">Use {"{{name}}"}, {"{{phone}}"} as placeholders</p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setTemplateDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateTemplate} disabled={savingTemplate}>
                      {savingTemplate ? "Saving..." : "Create"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {templates.length === 0 ? (
          <EmptyState title="No templates" description="Create message templates for quick messaging" />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {templates.map((t) => {
              const ChannelIcon = CHANNEL_ICONS[t.channel as string] || MessageSquare;
              return (
                <Card key={t.id as string}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">{t.name as string}</CardTitle>
                      <div className="flex items-center gap-1.5">
                        <ChannelIcon className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs capitalize text-muted-foreground">{t.channel as string}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{t.content as string}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
