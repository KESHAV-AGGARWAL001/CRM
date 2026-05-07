import { createClient } from "@/lib/supabase/server";
import { InviteAccept } from "@/components/auth/invite-accept";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: invitation } = await supabase
    .from("organization_invitations")
    .select("*, organizations(name, slug, logo_url)")
    .eq("token", token)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1)
    .maybeSingle();

  if (!invitation || !invitation.organizations) {
    return (
      <div className="mx-auto w-full max-w-md space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">Invalid or Expired Invitation</h2>
              <p className="text-sm text-muted-foreground">
                This invitation link is no longer valid. It may have expired or already been used.
              </p>
            </div>
            <Button asChild>
              <Link href="/login">Go to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const invitationDetails = {
    id: invitation.id,
    email: invitation.email,
    role: invitation.role as "admin" | "agent",
    organization: invitation.organizations as {
      name: string;
      slug: string;
      logo_url: string | null;
    },
    expires_at: invitation.expires_at,
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <InviteAccept invitation={invitationDetails} token={token} />
    </div>
  );
}
