"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import Link from "next/link";

interface Assignment {
  id: string;
  lead_id: string;
  assignment_type: string;
  assigned_at: string;
  unassigned_at: string | null;
  is_current: boolean;
  leads: { name: string } | null;
  agents: { profiles: { full_name: string } | null } | null;
}

interface AssignmentTableProps {
  assignments: Assignment[];
}

export function AssignmentTable({ assignments }: AssignmentTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Lead</TableHead>
            <TableHead>Agent</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assigned At</TableHead>
            <TableHead>Unassigned At</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assignments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center">
                No assignments found.
              </TableCell>
            </TableRow>
          ) : (
            assignments.map((assignment) => (
              <TableRow key={assignment.id}>
                <TableCell>
                  <Link
                    href={`/leads/${assignment.lead_id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {assignment.leads?.name ?? "Unknown"}
                  </Link>
                </TableCell>
                <TableCell>
                  {assignment.agents?.profiles?.full_name ?? "Unknown"}
                </TableCell>
                <TableCell>
                  <Badge variant={assignment.assignment_type === "auto" ? "secondary" : "outline"}>
                    {assignment.assignment_type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={assignment.is_current ? "default" : "secondary"}>
                    {assignment.is_current ? "Current" : "Past"}
                  </Badge>
                </TableCell>
                <TableCell>{formatDateTime(assignment.assigned_at)}</TableCell>
                <TableCell>
                  {assignment.unassigned_at
                    ? formatDateTime(assignment.unassigned_at)
                    : "-"}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
