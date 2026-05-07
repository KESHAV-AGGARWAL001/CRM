"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface DuplicateMatch {
  id: string;
  name: string;
  phone: string | null;
  stage: string;
}

interface DuplicateWarningProps {
  open: boolean;
  matches: DuplicateMatch[];
  onCreateAnyway: () => void;
  onCancel: () => void;
}

export function DuplicateWarning({
  open,
  matches,
  onCreateAnyway,
  onCancel,
}: DuplicateWarningProps) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Potential Duplicate Found
          </AlertDialogTitle>
          <AlertDialogDescription>
            We found existing leads that may be duplicates. Review them before creating a new one.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2 my-2">
          {matches.map((match) => (
            <Link
              key={match.id}
              href={`/leads/${match.id}`}
              className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium">{match.name}</p>
                {match.phone && (
                  <p className="text-xs text-muted-foreground">{match.phone}</p>
                )}
              </div>
              <Badge variant="secondary" className="capitalize">
                {match.stage}
              </Badge>
            </Link>
          ))}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>View Existing</AlertDialogCancel>
          <AlertDialogAction onClick={onCreateAnyway}>Create Anyway</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
