"use client";

import { useState, useCallback } from "react";
import { CommandPalette } from "./command-palette";
import { KeyboardShortcutsDialog } from "./keyboard-shortcuts-dialog";
import { EmailVerificationBanner } from "./email-verification-banner";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

interface DashboardClientFeaturesProps {
  emailConfirmedAt: string | null;
  userEmail: string;
}

export function DashboardClientFeatures({
  emailConfirmedAt,
  userEmail,
}: DashboardClientFeaturesProps) {
  const [showShortcuts, setShowShortcuts] = useState(false);

  const handleShowShortcuts = useCallback(() => setShowShortcuts(true), []);
  useKeyboardShortcuts(handleShowShortcuts);

  return (
    <>
      <EmailVerificationBanner emailConfirmedAt={emailConfirmedAt} email={userEmail} />
      <CommandPalette />
      <KeyboardShortcutsDialog open={showShortcuts} onOpenChange={setShowShortcuts} />
    </>
  );
}
