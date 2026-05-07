"use client";

import { useRouter } from "next/navigation";
import { useRealtime } from "@/hooks/use-realtime";

interface RealtimeRefreshProps {
  table: string;
  event?: "INSERT" | "UPDATE" | "DELETE" | "*";
}

export function RealtimeRefresh({ table, event = "*" }: RealtimeRefreshProps) {
  const router = useRouter();

  useRealtime({
    table,
    event,
    onInsert: () => router.refresh(),
    onUpdate: () => router.refresh(),
    onDelete: () => router.refresh(),
  });

  return null;
}
