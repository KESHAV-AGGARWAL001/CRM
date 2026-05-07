"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function useKeyboardShortcuts(onShowShortcuts: () => void) {
  const router = useRouter();
  const pendingPrefix = useRef<string | null>(null);
  const prefixTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      if (isInput) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (pendingPrefix.current === "g") {
        pendingPrefix.current = null;
        if (prefixTimer.current) clearTimeout(prefixTimer.current);

        switch (e.key.toLowerCase()) {
          case "d":
            e.preventDefault();
            router.push("/dashboard");
            return;
          case "l":
            e.preventDefault();
            router.push("/leads");
            return;
          case "p":
            e.preventDefault();
            router.push("/properties");
            return;
          case "a":
            e.preventDefault();
            router.push("/agents");
            return;
          case "s":
            e.preventDefault();
            router.push("/settings");
            return;
        }
        return;
      }

      switch (e.key.toLowerCase()) {
        case "g":
          e.preventDefault();
          pendingPrefix.current = "g";
          prefixTimer.current = setTimeout(() => {
            pendingPrefix.current = null;
          }, 500);
          return;
        case "n":
          e.preventDefault();
          router.push("/leads/new");
          return;
        case "?":
          e.preventDefault();
          onShowShortcuts();
          return;
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (prefixTimer.current) clearTimeout(prefixTimer.current);
    };
  }, [router, onShowShortcuts]);
}
