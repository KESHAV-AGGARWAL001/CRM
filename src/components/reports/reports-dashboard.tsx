"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PIPELINE_STAGES, LEAD_SOURCES, PROPERTY_TYPES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { Download, BarChart3, FileSpreadsheet, TrendingUp, Users, Target, DollarSign, Loader2 } from "lucide-react";

interface ReportsDashboardProps {
  isAdmin: boolean;
}

interface SummaryData {
  period: number;
  totalLeads: number;
  converted: number;
  conversionRate: number;
  avgBudget: number;
  byStage: Record<string, number>;
  bySource: Record<string, number>;
  byAgent: Array<{ name: string; total: number; converted: number }>;
  activeLeads: number;
}

export function ReportsDashboard({ isAdmin }: ReportsDashboardProps) {
  const [period, setPeriod] = useState("30");
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);

  const [exportStage, setExportStage] = useState("all");
  const [exportSource, setExportSource] = useState("all");
  const [exportType, setExportType] = useState("all");
  const [exportDateFrom, setExportDateFrom] = useState("");
  const [exportDateTo, setExportDateTo] = useState("");
  const [exporting, setExporting] = useState(false);

  async function fetchSummary() {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports/summary?period=${period}`);
      if (res.ok) {
        const data = await res.json();
        setSummary(data);
      }
    } catch {
      toast.error("Failed to fetch report data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) fetchSummary();
  }, [period, isAdmin]);

  async function handleExport() {
    setExporting(true);
    try {
      const params = new URLSearchParams({ format: "csv" });
      if (exportStage !== "all") params.set("stage", exportStage);
      if (exportSource !== "all") params.set("source", exportSource);
      if (exportType !== "all") params.set("property_type", exportType);
      if (exportDateFrom) params.set("date_from", exportDateFrom);
      if (exportDateTo) params.set("date_to", exportDateTo);

      const res = await fetch(`/api/reports/export?${params.toString()}`);
      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leads-export-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Export downloaded");
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  }

  return (
    <Tabs defaultValue={isAdmin ? "reports" : "export"}>
      <TabsList>
        {isAdmin && <TabsTrigger value="reports"><BarChart3 className="mr-2 h-4 w-4" />Reports</TabsTrigger>}
        <TabsTrigger value="export"><FileSpreadsheet className="mr-2 h-4 w-4" />Export</TabsTrigger>
      </TabsList>

      {isAdmin && (
        <TabsContent value="reports" className="space-y-6">
          <div className="flex items-center gap-2">
            <Label>Period:</Label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={fetchSummary} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
            </Button>
          </div>

          {summary && (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Leads</CardTitle>
                    <Users className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{summary.totalLeads}</p>
                    <p className="text-xs text-muted-foreground">{summary.activeLeads} active</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Converted</CardTitle>
                    <Target className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{summary.converted}</p>
                    <p className="text-xs text-muted-foreground">{summary.conversionRate}% conversion rate</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Rate</CardTitle>
                    <TrendingUp className="h-4 w-4 text-purple-600" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{summary.conversionRate}%</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Avg Budget</CardTitle>
                    <DollarSign className="h-4 w-4 text-yellow-600" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{formatCurrency(summary.avgBudget)}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Leads by Stage</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Stage</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                          <TableHead className="text-right">%</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {PIPELINE_STAGES.map((stage) => {
                          const count = summary.byStage[stage.value] || 0;
                          const pct = summary.totalLeads > 0 ? ((count / summary.totalLeads) * 100).toFixed(1) : "0";
                          return (
                            <TableRow key={stage.value}>
                              <TableCell>
                                <Badge variant="secondary" className={stage.textColor}>{stage.label}</Badge>
                              </TableCell>
                              <TableCell className="text-right font-medium">{count}</TableCell>
                              <TableCell className="text-right text-muted-foreground">{pct}%</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Leads by Source</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Source</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                          <TableHead className="text-right">%</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {LEAD_SOURCES.map((src) => {
                          const count = summary.bySource[src.value] || 0;
                          if (count === 0) return null;
                          const pct = summary.totalLeads > 0 ? ((count / summary.totalLeads) * 100).toFixed(1) : "0";
                          return (
                            <TableRow key={src.value}>
                              <TableCell>{src.label}</TableCell>
                              <TableCell className="text-right font-medium">{count}</TableCell>
                              <TableCell className="text-right text-muted-foreground">{pct}%</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {summary.byAgent.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Agent Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Agent</TableHead>
                          <TableHead className="text-right">Total Leads</TableHead>
                          <TableHead className="text-right">Converted</TableHead>
                          <TableHead className="text-right">Conversion Rate</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {summary.byAgent.map((agent, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{agent.name}</TableCell>
                            <TableCell className="text-right">{agent.total}</TableCell>
                            <TableCell className="text-right">{agent.converted}</TableCell>
                            <TableCell className="text-right">
                              {agent.total > 0 ? ((agent.converted / agent.total) * 100).toFixed(1) : "0"}%
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      )}

      <TabsContent value="export" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Export Leads</CardTitle>
            <CardDescription>Download leads data as a CSV file with optional filters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label>Stage</Label>
                <Select value={exportStage} onValueChange={setExportStage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stages</SelectItem>
                    {PIPELINE_STAGES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Source</Label>
                <Select value={exportSource} onValueChange={setExportSource}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    {LEAD_SOURCES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={exportType} onValueChange={setExportType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {PROPERTY_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>From Date</Label>
                <Input type="date" value={exportDateFrom} onChange={(e) => setExportDateFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>To Date</Label>
                <Input type="date" value={exportDateTo} onChange={(e) => setExportDateTo(e.target.value)} />
              </div>
            </div>

            <Separator />

            <Button onClick={handleExport} disabled={exporting}>
              {exporting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Exporting...</>
              ) : (
                <><Download className="mr-2 h-4 w-4" /> Export to CSV</>
              )}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
