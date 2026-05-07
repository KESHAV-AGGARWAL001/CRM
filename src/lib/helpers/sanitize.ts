export function sanitizeSearchInput(input: string): string {
  return input
    .replace(/[%_\\]/g, "\\$&")
    .replace(/[.,()"'`;]/g, "")
    .trim()
    .slice(0, 200);
}
