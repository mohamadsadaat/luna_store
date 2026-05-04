export function formatAgeLabel(ageLabel?: string | null) {
  if (!ageLabel) return ""

  return ageLabel
    .replace(/\bnewborn\b/gi, "حديث الولادة")
    .replace(/\byears?\b/gi, "سنه")
    .replace(/\bmonths?\b/gi, "شهر")
}
