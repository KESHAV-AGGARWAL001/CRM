"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  createAgentSchema,
  updateAgentSchema,
  type CreateAgentFormData,
  type UpdateAgentFormData,
} from "@/lib/validations/agent";
import { PROPERTY_TYPES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

interface AgentFormProps {
  initialData?: Record<string, unknown>;
  agentId?: string;
}

export function AgentForm({ initialData, agentId }: AgentFormProps) {
  const router = useRouter();
  const isEditing = !!agentId;
  const profileData = initialData?.profiles as Record<string, unknown> | undefined;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateAgentFormData | UpdateAgentFormData>({
    resolver: zodResolver(isEditing ? updateAgentSchema : createAgentSchema),
    defaultValues: isEditing
      ? {
          full_name: (profileData?.full_name as string) ?? "",
          phone: (profileData?.phone as string) ?? "",
          areas_covered: (initialData?.areas_covered as string[]) ?? [],
          specializations: (initialData?.specializations as string[]) ?? [],
          max_active_leads: (initialData?.max_active_leads as number) ?? 50,
        }
      : {
          max_active_leads: 50,
          areas_covered: [],
          specializations: [],
        },
  });

  async function onSubmit(data: CreateAgentFormData | UpdateAgentFormData) {
    const url = isEditing ? `/api/agents/${agentId}` : "/api/agents";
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

    toast.success(isEditing ? "Agent updated" : "Agent created");
    router.push("/agents");
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input id="full_name" {...register("full_name")} />
              {errors.full_name && (
                <p className="text-sm text-destructive">
                  {errors.full_name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" {...register("phone")} />
              {errors.phone && (
                <p className="text-sm text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          {!isEditing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email" as any)}
                />
                {(errors as any).email && (
                  <p className="text-sm text-destructive">
                    {(errors as any).email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password" as any)}
                />
                {(errors as any).password && (
                  <p className="text-sm text-destructive">
                    {(errors as any).password.message}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="areas_covered">
              Areas Covered (comma-separated)
            </Label>
            <Input
              id="areas_covered"
              placeholder="e.g., Sector 50, DLF Phase 1, Sohna Road"
              defaultValue={
                (initialData?.areas_covered as string[])?.join(", ") ?? ""
              }
              onChange={(e) => {
                const areas = e.target.value
                  .split(",")
                  .map((a) => a.trim())
                  .filter(Boolean);
                (register("areas_covered") as any).onChange({
                  target: { name: "areas_covered", value: areas },
                });
              }}
            />
          </div>

          <div className="space-y-2">
            <Label>Specializations</Label>
            <div className="flex gap-4">
              {PROPERTY_TYPES.map((type) => (
                <label
                  key={type.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    value={type.value}
                    defaultChecked={
                      (initialData?.specializations as string[])?.includes(
                        type.value
                      ) ?? false
                    }
                    className="rounded border-input"
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="max_active_leads">Max Active Leads</Label>
            <Input
              id="max_active_leads"
              type="number"
              {...register("max_active_leads")}
            />
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Update Agent" : "Create Agent"}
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
  );
}
