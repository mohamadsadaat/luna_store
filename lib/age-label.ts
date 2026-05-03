export function formatAgeLabel(ageLabel?: string | null) {
  if (!ageLabel) return ""

  return ageLabel
    .replace(/\byears?\b/gi, "سنه")
    .replace(/\bmonths?\b/gi, "شهر")
}
