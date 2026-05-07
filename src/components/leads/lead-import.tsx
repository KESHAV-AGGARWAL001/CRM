"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, Download, CheckCircle, AlertCircle, Loader2, ArrowRight, ArrowLeft } from "lucide-react";

const LEAD_FIELDS = [
  { value: "name", label: "Name *", required: true },
  { value: "phone", label: "Phone *", required: true },
  { value: "email", label: "Email" },
  { value: "source", label: "Source" },
  { value: "property_type", label: "Property Type" },
  { value: "budget_min", label: "Budget Min" },
  { value: "budget_max", label: "Budget Max" },
  { value: "preferred_location", label: "Preferred Location" },
  { value: "notes", label: "Notes" },
  { value: "__skip__", label: "-- Skip this column --" },
];

type Step = "upload" | "map" | "preview" | "result";

interface ImportResult {
  total: number;
  imported: number;
  failed: number;
  errors: Array<{ row: number; errors: string[] }>;
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(parseLine);
  return { headers, rows };
}

export function LeadImport() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<number, string>>({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file");
      return;
    }

    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const { headers: h, rows: r } = parseCSV(text);
      setHeaders(h);
      setRows(r);

      const autoMap: Record<number, string> = {};
      h.forEach((header, idx) => {
        const lower = header.toLowerCase().replace(/[^a-z]/g, "");
        if (lower.includes("name") && !lower.includes("owner")) autoMap[idx] = "name";
        else if (lower.includes("phone") || lower.includes("mobile") || lower.includes("contact")) autoMap[idx] = "phone";
        else if (lower.includes("email") || lower.includes("mail")) autoMap[idx] = "email";
        else if (lower.includes("source")) autoMap[idx] = "source";
        else if (lower.includes("property") || lower.includes("type")) autoMap[idx] = "property_type";
        else if (lower.includes("budgetmin") || lower.includes("minbudget")) autoMap[idx] = "budget_min";
        else if (lower.includes("budgetmax") || lower.includes("maxbudget") || lower.includes("budget")) autoMap[idx] = "budget_max";
        else if (lower.includes("location") || lower.includes("area") || lower.includes("city")) autoMap[idx] = "preferred_location";
        else if (lower.includes("note") || lower.includes("remark") || lower.includes("comment")) autoMap[idx] = "notes";
      });
      setMapping(autoMap);
      setStep("map");
    };
    reader.readAsText(selectedFile);
  }, []);

  function getMappedData(): Array<Record<string, string>> {
    return rows.map((row) => {
      const obj: Record<string, string> = {};
      Object.entries(mapping).forEach(([colIdx, field]) => {
        if (field !== "__skip__") {
          obj[field] = row[parseInt(colIdx)] || "";
        }
      });
      return obj;
    });
  }

  async function handleImport() {
    const mappedData = getMappedData();
    const hasName = Object.values(mapping).includes("name");
    const hasPhone = Object.values(mapping).includes("phone");

    if (!hasName || !hasPhone) {
      toast.error("Name and Phone columns must be mapped");
      return;
    }

    setImporting(true);
    try {
      const res = await fetch("/api/leads/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: mappedData }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      setResult(data);
      setStep("result");
      if (data.imported > 0) {
        toast.success(`${data.imported} leads imported successfully`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  }

  function downloadTemplate() {
    const csv = "Name,Phone,Email,Source,Property Type,Budget Min,Budget Max,Preferred Location,Notes\nJohn Doe,9876543210,john@example.com,referral,buy,5000000,10000000,Mumbai,Interested in 3BHK\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lead-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {step === "upload" && (
        <Card>
          <CardHeader>
            <CardTitle>Upload CSV File</CardTitle>
            <CardDescription>Upload a CSV file containing your leads. Maximum 500 leads per import.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </div>
            <div className="rounded-lg border-2 border-dashed p-8 text-center">
              <Upload className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <p className="mb-2 text-sm text-muted-foreground">Upload your CSV file</p>
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="mx-auto max-w-xs"
              />
            </div>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Required columns: <strong>Name</strong> and <strong>Phone</strong>.
                Optional: Email, Source (referral/website/walk-in/social_media/property_portal/newspaper/other),
                Property Type (rent/buy/commercial), Budget Min, Budget Max, Preferred Location, Notes.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}

      {step === "map" && (
        <Card>
          <CardHeader>
            <CardTitle>Map Columns</CardTitle>
            <CardDescription>Map your CSV columns to lead fields. We auto-detected some mappings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {headers.map((header, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="w-48">
                    <Badge variant="outline" className="font-mono">{header}</Badge>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={mapping[idx] || "__skip__"}
                    onValueChange={(val) => setMapping((prev) => ({ ...prev, [idx]: val }))}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LEAD_FIELDS.map((f) => (
                        <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep("upload")}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              <Button onClick={() => setStep("preview")}>
                Preview <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "preview" && (
        <Card>
          <CardHeader>
            <CardTitle>Preview Import</CardTitle>
            <CardDescription>
              Showing first {Math.min(rows.length, 10)} of {rows.length} rows. Review the data before importing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    {Object.entries(mapping)
                      .filter(([, field]) => field !== "__skip__")
                      .map(([colIdx, field]) => (
                        <TableHead key={colIdx}>
                          {LEAD_FIELDS.find((f) => f.value === field)?.label || field}
                        </TableHead>
                      ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 10).map((row, rowIdx) => (
                    <TableRow key={rowIdx}>
                      <TableCell className="text-muted-foreground">{rowIdx + 1}</TableCell>
                      {Object.entries(mapping)
                        .filter(([, field]) => field !== "__skip__")
                        .map(([colIdx]) => (
                          <TableCell key={colIdx}>{row[parseInt(colIdx)] || "-"}</TableCell>
                        ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep("map")}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              <Button onClick={handleImport} disabled={importing}>
                {importing ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing...</>
                ) : (
                  <><Upload className="mr-2 h-4 w-4" /> Import {rows.length} Leads</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "result" && result && (
        <Card>
          <CardHeader>
            <CardTitle>Import Complete</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg border p-4 text-center">
                <p className="text-2xl font-bold">{result.total}</p>
                <p className="text-sm text-muted-foreground">Total Rows</p>
              </div>
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center dark:border-green-800 dark:bg-green-950">
                <p className="text-2xl font-bold text-green-600">{result.imported}</p>
                <p className="text-sm text-muted-foreground">Imported</p>
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center dark:border-red-800 dark:bg-red-950">
                <p className="text-2xl font-bold text-red-600">{result.failed}</p>
                <p className="text-sm text-muted-foreground">Failed</p>
              </div>
            </div>

            {result.errors.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-destructive">Errors:</p>
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {result.errors.map((err, idx) => (
                    <div key={idx} className="flex gap-2 text-sm">
                      <Badge variant="destructive" className="shrink-0">Row {err.row}</Badge>
                      <span className="text-muted-foreground">{err.errors.join(", ")}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={() => router.push("/leads")}>View Leads</Button>
              <Button variant="outline" onClick={() => {
                setStep("upload");
                setFile(null);
                setHeaders([]);
                setRows([]);
                setMapping({});
                setResult(null);
              }}>
                Import More
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
