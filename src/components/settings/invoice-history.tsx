"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Download, FileText, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: string;
  invoice_url: string;
}

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function InvoiceHistory() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInvoices() {
      try {
        const res = await fetch("/api/billing/invoices");
        if (res.ok) {
          const data = await res.json();
          setInvoices(data.invoices ?? []);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchInvoices();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoice History</CardTitle>
        <CardDescription>Your past payments and invoices</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <FileText className="h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">No invoices yet</p>
          </div>
        ) : (
          <div className="space-y-0 divide-y">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      {format(new Date(inv.date), "MMMM d, yyyy")}
                    </p>
                    <p className="text-xs text-muted-foreground">{INR.format(inv.amount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={inv.status === "paid" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {inv.status}
                  </Badge>
                  {inv.invoice_url && (
                    <Button variant="ghost" size="icon" asChild>
                      <a href={inv.invoice_url} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
