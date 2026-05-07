"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { createLeadSchema, type CreateLeadFormData } from "@/lib/validations/lead";
import { LEAD_SOURCES, PROPERTY_TYPES, TIMELINE_OPTIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { AgentWithProfile } from "@/lib/types/agent";
import { DuplicateWarning } from "./duplicate-warning";

interface LeadFormProps {
  initialData?: Record<string, unknown>;
  leadId?: string;
}

export function LeadForm({ initialData, leadId }: LeadFormProps) {
  const router = useRouter();
  const [agents, setAgents] = useState<AgentWithProfile[]>([]);
  const [duplicates, setDuplicates] = useState<{ id: string; name: string; phone: string | null; stage: string }[]>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [pendingData, setPendingData] = useState<CreateLeadFormData | null>(null);
  const isEditing = !!leadId;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateLeadFormData>({
    resolver: zodResolver(createLeadSchema),
    defaultValues: initialData
      ? {
          name: (initialData.name as string) ?? "",
          phone: (initialData.phone as string) ?? "",
          email: (initialData.email as string) ?? "",
          property_interest: (initialData.property_interest as string) ?? "",
          budget_min: (initialData.budget_min as number) ?? "",
          budget_max: (initialData.budget_max as number) ?? "",
          source: (initialData.source as CreateLeadFormData["source"]) ?? "other",
          preferred_location: (initialData.preferred_location as string) ?? "",
          property_type: (initialData.property_type as CreateLeadFormData["property_type"]) ?? "buy",
          expected_timeline: (initialData.expected_timeline as string) ?? "",
          notes: (initialData.notes as string) ?? "",
          assigned_agent_id: (initialData.assigned_agent_id as string) ?? "",
        }
      : {
          source: "other",
          property_type: "buy",
        },
  });

  useEffect(() => {
    fetch("/api/agents")
      .then((res) => res.json())
      .then((data) => setAgents(data.agents ?? []))
      .catch(() => {});
  }, []);

  async function submitLead(data: CreateLeadFormData) {
    const url = isEditing ? `/api/leads/${leadId}` : "/api/leads";
    const method = isEditing ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error ?? "Something went wrong");
      return;
    }

    toast.success(isEditing ? "Lead updated" : "Lead created");
    router.push("/leads");
    router.refresh();
  }

  async function onSubmit(data: CreateLeadFormData) {
    if (!isEditing && (data.phone || data.email)) {
      try {
        const params = new URLSearchParams();
        if (data.phone) params.set("phone", data.phone);
        if (data.email) params.set("email", data.email);
        const res = await fetch(`/api/leads?check_duplicates=true&${params}`);
        if (res.ok) {
          const result = await res.json();
          if (result.duplicates && result.duplicates.length > 0) {
            setDuplicates(result.duplicates);
            setPendingData(data);
            setShowDuplicates(true);
            return;
          }
        }
      } catch {}
    }
    await submitLead(data);
  }

  return (
    <>
    <DuplicateWarning
      open={showDuplicates}
      matches={duplicates}
      onCreateAnyway={() => {
        setShowDuplicates(false);
        if (pendingData) submitLead(pendingData);
      }}
      onCancel={() => {
        setShowDuplicates(false);
        setPendingData(null);
      }}
    />
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" {...register("name")} />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" {...register("phone")} />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="property_interest">Property Interest</Label>
              <Input id="property_interest" {...register("property_interest")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="budget_min">Budget Min</Label>
              <Input
                id="budget_min"
                type="number"
                {...register("budget_min")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget_max">Budget Max</Label>
              <Input
                id="budget_max"
                type="number"
                {...register("budget_max")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Source *</Label>
              <Select
                value={watch("source")}
                onValueChange={(v) => setValue("source", v as CreateLeadFormData["source"])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_SOURCES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.source && (
                <p className="text-sm text-destructive">{errors.source.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Property Type *</Label>
              <Select
                value={watch("property_type")}
                onValueChange={(v) =>
                  setValue("property_type", v as CreateLeadFormData["property_type"])
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Timeline</Label>
              <Select
                value={watch("expected_timeline") ?? ""}
                onValueChange={(v) => setValue("expected_timeline", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select timeline" />
                </SelectTrigger>
                <SelectContent>
                  {TIMELINE_OPTIONS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferred_location">Preferred Location</Label>
            <Input
              id="preferred_location"
              {...register("preferred_location")}
            />
          </div>

          {agents.length > 0 && (
            <div className="space-y-2">
              <Label>Assign to Agent</Label>
              <Select
                value={watch("assigned_agent_id") ?? ""}
                onValueChange={(v) => setValue("assigned_agent_id", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Auto-assign (round robin)" />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      {agent.profiles.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" rows={4} {...register("notes")} />
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Update Lead" : "Create Lead"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
    </>
  );
}
