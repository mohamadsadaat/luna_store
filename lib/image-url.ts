import { API_BASE_URL } from "@/config/api"

const LOCAL_BACKEND_HOSTS = new Set(["127.0.0.1", "localhost", "0.0.0.0", "::1"])

export function normalizeImageUrl(imageUrl?: string | null) {
  if (!imageUrl) {
    return null
  }

  const trimmedImageUrl = imageUrl.trim()
  if (!trimmedImageUrl) {
    return null
  }

  if (trimmedImageUrl.startsWith("data:") || trimmedImageUrl.startsWith("blob:")) {
    return trimmedImageUrl
  }

  try {
    const parsedUrl = new URL(trimmedImageUrl)

    if (LOCAL_BACKEND_HOSTS.has(parsedUrl.hostname)) {
      return new URL(
        `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`,
        API_BASE_URL
      ).toString()
    }

    return parsedUrl.toString()
  } catch {
    try {
      return new URL(trimmedImageUrl, API_BASE_URL).toString()
    } catch {
      return trimmedImageUrl
    }
  }
}
