export function reportError(error: unknown, context?: Record<string, unknown>) {
  const err = error instanceof Error ? error : new Error(String(error));

  console.error("[BrokerHub Error]", {
    message: err.message,
    stack: err.stack,
    ...context,
  });

  if (typeof window !== "undefined" && (window as Record<string, unknown>).Sentry) {
    (window as Record<string, unknown> & { Sentry: { captureException: (e: Error, ctx?: unknown) => void } }).Sentry.captureException(err, { extra: context });
  }
}

export function reportApiError(
  error: unknown,
  route: string,
  method: string
) {
  reportError(error, { route, method, type: "api_error" });
}
