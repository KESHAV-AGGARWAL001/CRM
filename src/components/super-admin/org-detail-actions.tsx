"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Power, PowerOff, LogIn } from "lucide-react";

interface OrgDetailActionsProps {
  orgId: string;
  isActive: boolean;
}

export function OrgDetailActions({ orgId, isActive }: OrgDetailActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleToggleActive = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/super-admin/organizations/${orgId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !isActive }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImpersonate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/super-admin/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: orgId }),
      });
      if (res.ok) {
        router.push("/dashboard");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isActive ? (
          <Button
            variant="destructive"
            className="w-full"
            disabled={loading}
            onClick={handleToggleActive}
          >
            <PowerOff className="mr-2 h-4 w-4" />
            Deactivate Organization
          </Button>
        ) : (
          <Button
            variant="default"
            className="w-full"
            disabled={loading}
            onClick={handleToggleActive}
          >
            <Power className="mr-2 h-4 w-4" />
            Activate Organization
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full"
          disabled={loading}
          onClick={handleImpersonate}
        >
          <LogIn className="mr-2 h-4 w-4" />
          Impersonate
        </Button>
      </CardContent>
    </Card>
  );
}
