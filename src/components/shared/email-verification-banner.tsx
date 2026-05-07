"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmailVerificationBannerProps {
  emailConfirmedAt: string | null;
  email: string;
}

export function EmailVerificationBanner({
  emailConfirmedAt,
  email,
}: EmailVerificationBannerProps) {
  const [sending, setSending] = useState(false);

  if (emailConfirmedAt) return null;

  async function handleResend() {
    setSending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      });
      if (error) throw error;
      toast.success("Verification email sent");
    } catch {
      toast.error("Failed to send verification email");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex items-center justify-between border border-yellow-500/30 bg-yellow-500/10 px-4 py-2.5">
      <div className="flex items-center gap-2">
        <Mail className="h-4 w-4 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
        <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
          Please verify your email address to access all features.
        </span>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={handleResend}
        disabled={sending}
      >
        {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Resend Email
      </Button>
    </div>
  );
}
