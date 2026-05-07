"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LeadMetadataSectionProps {
  leadId: string;
  metadata: Record<string, string> | null;
}

export function LeadMetadataSection({ leadId, metadata: initialMetadata }: LeadMetadataSectionProps) {
  const [metadata, setMetadata] = useState<Record<string, string>>(initialMetadata ?? {});
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveMetadata(updated: Record<string, string>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metadata: updated }),
      });
      if (!res.ok) throw new Error();
      setMetadata(updated);
    } catch {
      toast.error("Failed to update metadata");
    } finally {
      setSaving(false);
    }
  }

  function handleAdd() {
    const key = newKey.trim();
    const value = newValue.trim();
    if (!key) return;
    const updated = { ...metadata, [key]: value };
    setNewKey("");
    setNewValue("");
    saveMetadata(updated);
  }

  function handleRemove(key: string) {
    const updated = { ...metadata };
    delete updated[key];
    saveMetadata(updated);
  }

  const entries = Object.entries(metadata);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Additional Information</CardTitle>
        {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </CardHeader>
      <CardContent className="space-y-3">
        {entries.length > 0 ? (
          <div className="space-y-2">
            {entries.map(([key, value]) => (
              <div key={key} className="flex items-center justify-between rounded-md border px-3 py-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">{key}</p>
                  <p className="text-sm truncate">{value || "—"}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 flex-shrink-0"
                  onClick={() => handleRemove(key)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No additional fields</p>
        )}

        <div className="flex gap-2">
          <Input
            placeholder="Field name"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Value"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="flex-1"
          />
          <Button variant="outline" size="icon" onClick={handleAdd} disabled={!newKey.trim()}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
