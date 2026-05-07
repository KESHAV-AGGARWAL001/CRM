"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { createCommissionSchema, type CreateCommissionInput } from "@/lib/validations/commission";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

interface CommissionFormProps {
  leads: Array<Record<string, unknown>>;
  agents: Array<Record<string, unknown>>;
}

export function CommissionForm({ leads, agents }: CommissionFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const form = useForm<CreateCommissionInput>({
    resolver: zodResolver(createCommissionSchema),
    defaultValues: {
      lead_id: "",
      agent_id: "",
      deal_value: 0,
      commission_rate: 2,
      commission_amount: 0,
      notes: "",
    },
  });

  const dealValue = form.watch("deal_value");
  const commissionRate = form.watch("commission_rate");

  function calculateCommission() {
    const amount = (Number(dealValue) * Number(commissionRate)) / 100;
    form.setValue("commission_amount", Math.round(amount));
  }

  async function onSubmit(data: CreateCommissionInput) {
    setSaving(true);
    try {
      const res = await fetch("/api/commissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create commission");
      }

      toast.success("Commission recorded");
      router.push("/commissions");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Commission Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField control={form.control} name="lead_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Lead (Converted/Booking) *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Select lead" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {leads.map((lead) => (
                      <SelectItem key={lead.id as string} value={lead.id as string}>
                        {lead.name as string} - {lead.phone as string}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="agent_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Agent *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Select agent" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {agents.map((agent) => {
                      const p = agent.profiles as Record<string, string> | null;
                      return (
                        <SelectItem key={agent.id as string} value={agent.id as string}>
                          {p?.full_name || "Unknown"}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField control={form.control} name="deal_value" render={({ field }) => (
                <FormItem>
                  <FormLabel>Deal Value (INR) *</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 5000000" {...field} onBlur={calculateCommission} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="commission_rate" render={({ field }) => (
                <FormItem>
                  <FormLabel>Commission Rate (%) *</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="e.g., 2" {...field} onBlur={calculateCommission} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="commission_amount" render={({ field }) => (
                <FormItem>
                  <FormLabel>Commission Amount (INR) *</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Auto-calculated" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea placeholder="Additional notes..." {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Record Commission
          </Button>
        </div>
      </form>
    </Form>
  );
}
