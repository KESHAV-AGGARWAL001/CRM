"use client";

import { useEffect, useState } from "react";

function getCsrfCookie(): string | null {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf-token="));
  return match ? match.split("=")[1] : null;
}

export function useCsrfToken(): string | null {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(getCsrfCookie());
  }, []);

  return token;
}

export function csrfHeaders(): Record<string, string> {
  const token = getCsrfCookie();
  return token ? { "x-csrf-token": token } : {};
}
