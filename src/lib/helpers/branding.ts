export function generateBrandCSS(
  brandPrimary: string | null,
  brandSecondary: string | null
): React.CSSProperties {
  const style: Record<string, string> = {};

  if (brandPrimary) {
    style["--primary"] = brandPrimary;
    style["--ring"] = brandPrimary;
  }

  if (brandSecondary) {
    style["--secondary"] = brandSecondary;
  }

  return style as React.CSSProperties;
}
