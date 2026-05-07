"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Loader2,
  MoreHorizontal,
  UserPlus,
  Shield,
  ShieldAlert,
  UserMinus,
  Crown,
  Mail,
  RefreshCw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { TeamInviteDialog } from "./team-invite-dialog";
import { useOrganization } from "@/providers/organization-provider";
import type {
  OrganizationMemberWithProfile,
  OrganizationInvitation,
} from "@/lib/types/organization";

interface TeamManagementProps {
  organizationId: string;
}

const roleBadgeVariant: Record<string, "default" | "secondary" | "outline"> = {
  owner: "default",
  admin: "secondary",
  agent: "outline",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function TeamManagement({ organizationId }: TeamManagementProps) {
  const { orgRole, isOwner, isOrgAdmin } = useOrganization();

  const [members, setMembers] = useState<OrganizationMemberWithProfile[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: "default" | "destructive";
    action: () => void;
  }>({
    open: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    variant: "default",
    action: () => {},
  });

  const fetchMembers = useCallback(async () => {
    try {
      const res = await fetch(`/api/organizations/${organizationId}/members`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch {
      toast.error("Failed to load team members");
    }
  }, [organizationId]);

  const fetchInvitations = useCallback(async () => {
    try {
      const res = await fetch("/api/invitations");
      if (res.ok) {
        const data = await res.json();
        setInvitations(data);
      }
    } catch {
      toast.error("Failed to load invitations");
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchMembers(), fetchInvitations()]);
    setLoading(false);
  }, [fetchMembers, fetchInvitations]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleChangeRole(
    memberId: string,
    newRole: "admin" | "agent"
  ) {
    try {
      const res = await fetch(`/api/organizations/${organizationId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, role: newRole }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to change role");
      }

      toast.success("Member role updated");
      fetchMembers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to change role"
      );
    }
  }

  async function handleRemoveMember(memberId: string, memberName: string) {
    setConfirmDialog({
      open: true,
      title: "Remove Team Member",
      description: `Are you sure you want to remove ${memberName} from the organization? They will lose access to all organization data.`,
      confirmLabel: "Remove Member",
      variant: "destructive",
      action: async () => {
        try {
          const res = await fetch(
            `/api/organizations/${organizationId}/members`,
            {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ memberId }),
            }
          );

          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Failed to remove member");
          }

          toast.success("Member removed");
          fetchMembers();
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Failed to remove member"
          );
        }
      },
    });
  }

  async function handleTransferOwnership(
    newOwnerId: string,
    memberName: string
  ) {
    setConfirmDialog({
      open: true,
      title: "Transfer Ownership",
      description: `Are you sure you want to transfer organization ownership to ${memberName}? You will be changed to an admin role. This action cannot be easily undone.`,
      confirmLabel: "Transfer Ownership",
      variant: "destructive",
      action: async () => {
        try {
          const res = await fetch(
            `/api/organizations/${organizationId}/transfer`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ newOwnerId }),
            }
          );

          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Failed to transfer ownership");
          }

          toast.success("Ownership transferred");
          // Force a full page refresh since the role context changed
          window.location.reload();
        } catch (err) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to transfer ownership"
          );
        }
      },
    });
  }

  async function handleCancelInvitation(invitationId: string) {
    try {
      const res = await fetch(`/api/invitations/${invitationId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        // Try using a custom route or just the DELETE method
        throw new Error("Failed to cancel invitation");
      }

      toast.success("Invitation cancelled");
      fetchInvitations();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to cancel invitation"
      );
    }
  }

  async function handleResendInvitation(invitationId: string) {
    try {
      const res = await fetch(`/api/invitations/${invitationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend" }),
      });

      if (!res.ok) {
        throw new Error("Failed to resend invitation");
      }

      toast.success("Invitation resent");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to resend invitation"
      );
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Members Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>
              {members.length} member{members.length !== 1 ? "s" : ""} in your
              organization
            </CardDescription>
          </div>
          {isOrgAdmin && (
            <Button onClick={() => setInviteDialogOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                {isOrgAdmin && <TableHead className="w-12" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage
                          src={member.profiles?.avatar_url ?? undefined}
                          alt={member.profiles?.full_name}
                        />
                        <AvatarFallback>
                          {getInitials(
                            member.profiles?.full_name || "?"
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium leading-none">
                          {member.profiles?.full_name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {member.profiles?.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={roleBadgeVariant[member.role] ?? "outline"}>
                      {member.role === "owner" && (
                        <Crown className="mr-1 h-3 w-3" />
                      )}
                      {member.role.charAt(0).toUpperCase() +
                        member.role.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(member.joined_at), "MMM d, yyyy")}
                  </TableCell>
                  {isOrgAdmin && (
                    <TableCell>
                      {member.role !== "owner" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {isOwner && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleChangeRole(
                                      member.id,
                                      member.role === "admin"
                                        ? "agent"
                                        : "admin"
                                    )
                                  }
                                >
                                  {member.role === "admin" ? (
                                    <>
                                      <Shield className="mr-2 h-4 w-4" />
                                      Change to Agent
                                    </>
                                  ) : (
                                    <>
                                      <ShieldAlert className="mr-2 h-4 w-4" />
                                      Change to Admin
                                    </>
                                  )}
                                </DropdownMenuItem>

                                {member.role === "admin" && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleTransferOwnership(
                                        member.profile_id,
                                        member.profiles?.full_name || "this member"
                                      )
                                    }
                                  >
                                    <Crown className="mr-2 h-4 w-4" />
                                    Transfer Ownership
                                  </DropdownMenuItem>
                                )}

                                <DropdownMenuSeparator />
                              </>
                            )}

                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() =>
                                handleRemoveMember(
                                  member.id,
                                  member.profiles?.full_name || "this member"
                                )
                              }
                            >
                              <UserMinus className="mr-2 h-4 w-4" />
                              Remove Member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pending Invitations */}
      {isOrgAdmin && invitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Pending Invitations
            </CardTitle>
            <CardDescription>
              {invitations.length} pending invitation
              {invitations.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.map((invitation) => {
                  const isExpired =
                    new Date(invitation.expires_at) < new Date();
                  return (
                    <TableRow key={invitation.id}>
                      <TableCell className="font-medium">
                        {invitation.email}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {invitation.role.charAt(0).toUpperCase() +
                            invitation.role.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {isExpired ? (
                          <Badge variant="destructive">Expired</Badge>
                        ) : (
                          format(
                            new Date(invitation.expires_at),
                            "MMM d, yyyy"
                          )
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Resend invitation"
                            onClick={() =>
                              handleResendInvitation(invitation.id)
                            }
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Cancel invitation"
                            onClick={() =>
                              handleCancelInvitation(invitation.id)
                            }
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Invite Dialog */}
      <TeamInviteDialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
        onInviteSent={() => fetchInvitations()}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) =>
          setConfirmDialog((prev) => ({ ...prev, open }))
        }
        title={confirmDialog.title}
        description={confirmDialog.description}
        confirmLabel={confirmDialog.confirmLabel}
        variant={confirmDialog.variant}
        onConfirm={confirmDialog.action}
      />
    </div>
  );
}
