export const CURRENCY_LABEL = "ل ج"

export function formatMoney(
  value: number | string | null | undefined,
  options?: { decimals?: number; fallback?: string }
) {
  const fallback = options?.fallback ?? "السعر غير متاح"
  const decimals = options?.decimals ?? 0

  if (value === null || value === undefined) return fallback

  const numericValue = typeof value === "string" ? Number(value) : value
  if (!Number.isFinite(numericValue)) return fallback

  // If decimals is 0 or not specified, show no decimals for whole numbers
  const actualDecimals = decimals === 0 && numericValue % 1 === 0 ? 0 : decimals

  const formattedNumber = numericValue.toLocaleString("en-US", {
    minimumFractionDigits: actualDecimals,
    maximumFractionDigits: actualDecimals,
  })

  return `${formattedNumber} ${CURRENCY_LABEL}`
}
