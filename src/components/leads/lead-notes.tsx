import { formatDateTime } from "@/lib/utils";

interface LeadNotesProps {
  notes: string | null;
  updatedAt: string;
}

export function LeadNotes({ notes, updatedAt }: LeadNotesProps) {
  if (!notes) {
    return (
      <p className="text-sm text-muted-foreground">No notes added yet.</p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm whitespace-pre-wrap">{notes}</p>
      <p className="text-xs text-muted-foreground">
        Last updated {formatDateTime(updatedAt)}
      </p>
    </div>
  );
}
