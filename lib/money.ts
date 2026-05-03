export const CURRENCY_LABEL = "ل ج"

export function formatMoney(
  value: number | string | null | undefined,
  options?: { decimals?: number; fallback?: string }
) {
  const fallback = options?.fallback ?? "السعر غير متاح"
  const decimals = options?.decimals ?? 2

  if (value === null || value === undefined) return fallback

  const numericValue = typeof value === "string" ? Number(value) : value
  if (!Number.isFinite(numericValue)) return fallback

  const formattedNumber = numericValue.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return `${formattedNumber} ${CURRENCY_LABEL}`
}

