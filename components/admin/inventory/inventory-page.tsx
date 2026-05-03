"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Boxes,
  CheckCircle2,
  CircleOff,
  RefreshCw,
  Search,
  ShieldAlert,
  Warehouse,
} from "lucide-react"

import { AdjustStockModal } from "@/components/admin/inventory/adjust-stock-modal"
import { SetStockModal } from "@/components/admin/inventory/set-stock-modal"
import { StockMovementsDrawer } from "@/components/admin/inventory/stock-movements-drawer"
import { VariantInventoryTable } from "@/components/admin/inventory/variant-inventory-table"
import type {
  InventoryAdjustMode,
  InventoryPaginationMeta,
  InventoryVariant,
  StockMovement,
} from "@/components/admin/inventory/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { API_BASE_URL } from "@/config/api"

const DEFAULT_META: InventoryPaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: 20,
  total: 0,
}

type ToastState = {
  type: "success" | "error"
  message: string
} | null

const LOW_STOCK_THRESHOLD = 5

const getStockBucket = (availableQuantity: number) => {
  if (availableQuantity <= 0) {
    return "out"
  }

  if (availableQuantity <= LOW_STOCK_THRESHOLD) {
    return "low"
  }

  return "good"
}

async function extractApiMessage(response: Response) {
  const responseText = await response.text()

  try {
    const data = JSON.parse(responseText)

    if (typeof data.message === "string" && data.message.trim()) {
      return data.message
    }

    if (data.errors && typeof data.errors === "object") {
      const firstError = Object.values(data.errors)[0]
      if (Array.isArray(firstError) && firstError[0]) {
        return String(firstError[0])
      }
    }

    return responseText || `HTTP error! status: ${response.status}`
  } catch {
    return responseText || `HTTP error! status: ${response.status}`
  }
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("auth_token")

  if (!token) {
    throw new Error("Please login to continue")
  }

  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  }
}

export function InventoryPage() {
  const [variants, setVariants] = useState<InventoryVariant[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all")
  const [meta, setMeta] = useState<InventoryPaginationMeta>(DEFAULT_META)

  const [toast, setToast] = useState<ToastState>(null)

  const [adjustVariant, setAdjustVariant] = useState<InventoryVariant | null>(null)
  const [adjustMode, setAdjustMode] = useState<InventoryAdjustMode>("add")
  const [adjustLoading, setAdjustLoading] = useState(false)
  const [adjustError, setAdjustError] = useState("")

  const [setStockVariant, setSetStockVariant] = useState<InventoryVariant | null>(null)
  const [setStockLoading, setSetStockLoading] = useState(false)
  const [setStockError, setSetStockError] = useState("")

  const [movementsVariant, setMovementsVariant] = useState<InventoryVariant | null>(null)
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [movementsLoading, setMovementsLoading] = useState(false)
  const [movementsError, setMovementsError] = useState("")
  const [movementsMeta, setMovementsMeta] = useState<InventoryPaginationMeta>(DEFAULT_META)

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!toast) {
      return
    }

    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const updateVariantRow = useCallback((updatedVariant: InventoryVariant) => {
    setVariants((currentVariants) =>
      currentVariants.map((variant) =>
        variant.id === updatedVariant.id
          ? {
              ...variant,
              ...updatedVariant,
            }
          : variant
      )
    )

    if (movementsVariant?.id === updatedVariant.id) {
      setMovementsVariant((currentVariant) =>
        currentVariant
          ? {
              ...currentVariant,
              ...updatedVariant,
            }
          : currentVariant
      )
    }
  }, [movementsVariant])

  const fetchVariants = useCallback(
    async (page = 1, search = searchTerm, activeStatus = statusFilter) => {
      setLoading(true)
      setError("")

      try {
        const searchParams = new URLSearchParams({
          per_page: meta.per_page.toString(),
          page: page.toString(),
        })

        if (search.trim()) {
          searchParams.set("search", search.trim())
        }

        if (activeStatus !== "all") {
          searchParams.set("is_active", activeStatus === "active" ? "1" : "0")
        }

        const response = await fetch(`${API_BASE_URL}/api/admin/variants?${searchParams.toString()}`, {
          method: "GET",
          headers: getAuthHeaders(),
        })

        if (!response.ok) {
          throw new Error(await extractApiMessage(response))
        }

        const data = await response.json()
        setVariants(Array.isArray(data.data) ? data.data : [])
        setMeta({
          current_page: Number(data.meta?.current_page ?? 1),
          last_page: Number(data.meta?.last_page ?? 1),
          per_page: Number(data.meta?.per_page ?? DEFAULT_META.per_page),
          total: Number(data.meta?.total ?? 0),
        })
      } catch (fetchError) {
        const message = fetchError instanceof Error ? fetchError.message : "Failed to load inventory."
        setError(message)
      } finally {
        setLoading(false)
      }
    },
    [meta.per_page, searchTerm, statusFilter]
  )

  const fetchStockMovements = useCallback(async (variantId: number, page = 1) => {
    setMovementsLoading(true)
    setMovementsError("")

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/variants/${variantId}/stock-movements?per_page=20&page=${page}`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      )

      if (!response.ok) {
        throw new Error(await extractApiMessage(response))
      }

      const data = await response.json()
      setMovements(Array.isArray(data.data) ? data.data : [])
      setMovementsMeta({
        current_page: Number(data.meta?.current_page ?? 1),
        last_page: Number(data.meta?.last_page ?? 1),
        per_page: Number(data.meta?.per_page ?? 20),
        total: Number(data.meta?.total ?? 0),
      })
    } catch (fetchError) {
      const message = fetchError instanceof Error ? fetchError.message : "Failed to load stock movements."
      setMovementsError(message)
    } finally {
      setMovementsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVariants(1)
    }, 250)

    return () => clearTimeout(timer)
  }, [searchTerm, statusFilter, fetchVariants])

  const inventorySummary = useMemo(() => {
    const outOfStock = variants.filter((variant) => getStockBucket(variant.available_quantity) === "out").length
    const lowStock = variants.filter((variant) => getStockBucket(variant.available_quantity) === "low").length
    const inStock = variants.filter((variant) => getStockBucket(variant.available_quantity) === "good").length
    const activeCount = variants.filter((variant) => variant.is_active).length

    return {
      outOfStock,
      lowStock,
      inStock,
      activeCount,
    }
  }, [variants])

  const handleAdjustSubmit = useCallback(
    async ({ quantity, notes }: { quantity: number; notes: string }) => {
      if (!adjustVariant) {
        return
      }

      setAdjustLoading(true)
      setAdjustError("")

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/admin/variants/${adjustVariant.id}/inventory/adjust`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...getAuthHeaders(),
            },
            body: JSON.stringify({
              action: adjustMode,
              quantity,
              notes,
            }),
          }
        )

        if (!response.ok) {
          throw new Error(await extractApiMessage(response))
        }

        const data = await response.json()
        if (data.data) {
          updateVariantRow(data.data)
        }

        if (movementsVariant?.id === adjustVariant.id) {
          await fetchStockMovements(adjustVariant.id, 1)
        }

        showToast(data.message || "Inventory updated successfully.")
        setAdjustVariant(null)
      } catch (submitError) {
        const message = submitError instanceof Error ? submitError.message : "Failed to update inventory."
        setAdjustError(message)
      } finally {
        setAdjustLoading(false)
      }
    },
    [adjustMode, adjustVariant, fetchStockMovements, movementsVariant, showToast, updateVariantRow]
  )

  const handleSetStockSubmit = useCallback(
    async ({ quantity_on_hand, notes }: { quantity_on_hand: number; notes: string }) => {
      if (!setStockVariant) {
        return
      }

      setSetStockLoading(true)
      setSetStockError("")

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/admin/variants/${setStockVariant.id}/inventory/set`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...getAuthHeaders(),
            },
            body: JSON.stringify({
              quantity_on_hand,
              notes,
            }),
          }
        )

        if (!response.ok) {
          throw new Error(await extractApiMessage(response))
        }

        const data = await response.json()
        if (data.data) {
          updateVariantRow(data.data)
        }

        if (movementsVariant?.id === setStockVariant.id) {
          await fetchStockMovements(setStockVariant.id, 1)
        }

        showToast(data.message || "Inventory quantity set successfully.")
        setSetStockVariant(null)
      } catch (submitError) {
        const message = submitError instanceof Error ? submitError.message : "Failed to set inventory quantity."
        setSetStockError(message)
      } finally {
        setSetStockLoading(false)
      }
    },
    [fetchStockMovements, movementsVariant, setStockVariant, showToast, updateVariantRow]
  )

  const openMovementsDrawer = useCallback(
    async (variant: InventoryVariant) => {
      setMovementsVariant(variant)
      await fetchStockMovements(variant.id, 1)
    },
    [fetchStockMovements]
  )

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <section className="rounded-[32px] border border-border bg-gradient-to-br from-warm-white via-cream to-soft-beige/15 p-5 shadow-[0_24px_80px_rgba(61,61,61,0.08)] sm:p-8">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-4">
              <Link href="/admin" className="inline-flex">
                <Button variant="outline" size="sm" className="rounded-full border-soft-beige/50">
                  <ArrowLeft className="h-4 w-4" />
                  Back to admin
                </Button>
              </Link>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">Inventory</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
                  Variant-level inventory control
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-stone sm:text-base">
                  Inventory is managed per variant, not per product. All actions below use backend responses to refresh real stock values.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-3xl border border-white/60 bg-white/75 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone">Rows</span>
                  <Boxes className="h-4 w-4 text-charcoal" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-charcoal">{meta.total}</p>
              </div>
              <div className="rounded-3xl border border-white/60 bg-white/75 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone">In Stock</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-charcoal">{inventorySummary.inStock}</p>
              </div>
              <div className="rounded-3xl border border-white/60 bg-white/75 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone">Low Stock</span>
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-charcoal">{inventorySummary.lowStock}</p>
              </div>
              <div className="rounded-3xl border border-white/60 bg-white/75 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone">Out of Stock</span>
                  <CircleOff className="h-4 w-4 text-red-600" />
                </div>
                <p className="mt-4 text-3xl font-semibold text-charcoal">{inventorySummary.outOfStock}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-warm-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">Filters</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal">Inventory / Variants Table</h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-[260px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by product, SKU, color, size..."
                  className="pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as "all" | "active" | "inactive")}
                className="h-10 rounded-md border border-border bg-white px-3 text-sm text-charcoal"
              >
                <option value="all">All Variants</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
              <Button variant="outline" onClick={() => fetchVariants(meta.current_page)}>
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-border bg-cream/30 p-4 text-sm text-stone">
            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Page</p>
                <p className="mt-1 font-semibold text-charcoal">
                  {meta.current_page} / {meta.last_page}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Visible Rows</p>
                <p className="mt-1 font-semibold text-charcoal">{variants.length}</p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Per Page</p>
                <p className="mt-1 font-semibold text-charcoal">{meta.per_page}</p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Active Variants</p>
                <p className="mt-1 font-semibold text-charcoal">{inventorySummary.activeCount}</p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Available Focus</p>
                <p className="mt-1 font-semibold text-charcoal">Backend-driven only</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="py-16 text-center">
                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-b-2 border-soft-beige" />
                <p className="text-stone">Loading inventory variants...</p>
              </div>
            ) : error ? (
              <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
                <Warehouse className="mx-auto mb-4 h-12 w-12 text-red-400" />
                <h3 className="text-lg font-semibold text-charcoal">Inventory load failed</h3>
                <p className="mt-2 text-sm text-red-600">{error}</p>
                <Button onClick={() => fetchVariants(1)} variant="outline" className="mt-4 rounded-full border-red-200">
                  Try again
                </Button>
              </div>
            ) : variants.length === 0 ? (
              <div className="rounded-3xl border border-border bg-cream/40 px-6 py-14 text-center">
                <Boxes className="mx-auto mb-4 h-12 w-12 text-stone" />
                <h3 className="text-lg font-semibold text-charcoal">No variants found</h3>
                <p className="mt-2 text-sm text-stone">Adjust the search or filter to see matching inventory rows.</p>
              </div>
            ) : (
              <>
                <VariantInventoryTable
                  variants={variants}
                  onAddStock={(variant) => {
                    setAdjustMode("add")
                    setAdjustError("")
                    setAdjustVariant(variant)
                  }}
                  onRemoveStock={(variant) => {
                    setAdjustMode("remove")
                    setAdjustError("")
                    setAdjustVariant(variant)
                  }}
                  onSetStock={(variant) => {
                    setSetStockError("")
                    setSetStockVariant(variant)
                  }}
                  onViewMovements={openMovementsDrawer}
                />

                {meta.last_page > 1 && (
                  <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-stone">
                      Page {meta.current_page} of {meta.last_page}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={meta.current_page <= 1}
                        onClick={() => fetchVariants(meta.current_page - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={meta.current_page >= meta.last_page}
                        onClick={() => fetchVariants(meta.current_page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      {toast && (
        <div className="fixed right-4 top-20 z-[60] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-warm-white p-4 shadow-[0_24px_60px_rgba(61,61,61,0.18)]">
          <p className={`text-sm font-semibold ${toast.type === "success" ? "text-emerald-600" : "text-red-600"}`}>
            {toast.type === "success" ? "Success" : "Error"}
          </p>
          <p className="mt-1 text-sm text-charcoal">{toast.message}</p>
        </div>
      )}

      <AdjustStockModal
        isOpen={!!adjustVariant}
        variant={adjustVariant}
        mode={adjustMode}
        loading={adjustLoading}
        error={adjustError}
        onClose={() => {
          setAdjustError("")
          setAdjustVariant(null)
        }}
        onSubmit={handleAdjustSubmit}
      />

      <SetStockModal
        isOpen={!!setStockVariant}
        variant={setStockVariant}
        loading={setStockLoading}
        error={setStockError}
        onClose={() => {
          setSetStockError("")
          setSetStockVariant(null)
        }}
        onSubmit={handleSetStockSubmit}
      />

      <StockMovementsDrawer
        isOpen={!!movementsVariant}
        variant={movementsVariant}
        movements={movements}
        meta={movementsMeta}
        loading={movementsLoading}
        error={movementsError}
        onClose={() => {
          setMovements([])
          setMovementsError("")
          setMovementsVariant(null)
          setMovementsMeta(DEFAULT_META)
        }}
        onPageChange={(page) => {
          if (movementsVariant) {
            fetchStockMovements(movementsVariant.id, page)
          }
        }}
      />
    </div>
  )
}
