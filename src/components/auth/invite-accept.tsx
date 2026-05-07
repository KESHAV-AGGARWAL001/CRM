"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Building2, Check } from "lucide-react";

interface InvitationDetails {
  id: string;
  email: string;
  role: "admin" | "agent";
  organization: {
    name: string;
    slug: string;
    logo_url: string | null;
  };
  expires_at: string;
}

interface InviteAcceptProps {
  invitation: InvitationDetails;
  token: string;
}

export function InviteAccept({ invitation, token }: InviteAcceptProps) {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      setChecking(false);
    }
    checkAuth();
  }, []);

  async function handleAccept() {
    setIsAccepting(true);
    setError(null);

    try {
      const res = await fetch(`/api/invitations/${token}`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to accept invitation");
        setIsAccepting(false);
        return;
      }

      setAccepted(true);
      toast.success(`Successfully joined ${invitation.organization.name}!`);

      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1500);
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsAccepting(false);
    }
  }

  if (checking) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (accepted) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="rounded-full bg-green-100 p-3">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-lg font-semibold">Welcome aboard!</h3>
            <p className="text-sm text-muted-foreground">
              You&apos;ve joined {invitation.organization.name}. Redirecting to dashboard...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 rounded-full bg-primary/10 p-3">
          <Building2 className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-xl">
          You&apos;ve been invited to join
        </CardTitle>
        <p className="text-2xl font-bold mt-1">{invitation.organization.name}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm text-muted-foreground">Role:</span>
          <Badge variant="secondary">
            {invitation.role === "admin" ? "Admin" : "Agent"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground text-center">
          Invited as <strong>{invitation.email}</strong>
        </p>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        {isLoggedIn ? (
          <Button
            className="w-full"
            onClick={handleAccept}
            disabled={isAccepting}
          >
            {isAccepting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Join {invitation.organization.name}
          </Button>
        ) : (
          <>
            <div className="w-full space-y-2">
              <Button className="w-full" asChild>
                <Link href={`/signup?invite=${token}`}>
                  Sign Up to Join
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/login?next=/invite/${token}`}>
                  Login to Join
                </Link>
              </Button>
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
