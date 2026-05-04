"use client"

import { X, ChevronLeft, ChevronRight, History, ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { InventoryPaginationMeta, InventoryVariant, StockMovement } from "@/components/admin/inventory/types"

interface StockMovementsDrawerProps {
  isOpen: boolean
  variant: InventoryVariant | null
  movements: StockMovement[]
  meta: InventoryPaginationMeta
  loading: boolean
  error: string
  onClose: () => void
  onPageChange: (page: number) => void
}

const formatMovementDate = (value?: string | null) => {
  if (!value) {
    return "—"
  }

  return new Date(value).toLocaleString()
}

export function StockMovementsDrawer({
  isOpen,
  variant,
  movements,
  meta,
  loading,
  error,
  onClose,
  onPageChange,
}: StockMovementsDrawerProps) {
  if (!isOpen || !variant) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
      <div className="h-full w-full max-w-3xl overflow-y-auto border-l border-border bg-warm-white shadow-[-24px_0_60px_rgba(61,61,61,0.18)]">
        <div className="sticky top-0 z-10 border-b border-border bg-warm-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">Inventory History</p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight text-charcoal">Stock movements</h3>
              <p className="mt-2 text-sm text-stone">
                {variant.product?.name || `Product #${variant.product_id}`} / {variant.age_label}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Back button under navbar */}
        <div className="px-5 pt-2 sm:px-6">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-soft-beige bg-white px-4 py-2 text-sm font-medium text-charcoal hover:bg-soft-beige/10 transition-colors shadow-sm"
          >
            <ArrowLeft className="h-4 w-4"/>
            Back to Inventory
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-border bg-cream/40 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">On Hand</p>
              <p className="mt-1 text-xl font-semibold text-charcoal">{variant.quantity_on_hand}</p>
            </div>
            <div className="rounded-2xl border border-border bg-cream/40 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">Reserved</p>
              <p className="mt-1 text-xl font-semibold text-charcoal">{variant.quantity_reserved || 0}</p>
            </div>
            <div className="rounded-2xl border border-border bg-cream/40 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">Available</p>
              <p className="mt-1 text-xl font-semibold text-charcoal">{variant.available_quantity}</p>
            </div>
            <div className="rounded-2xl border border-border bg-cream/40 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">Rows</p>
              <p className="mt-1 text-xl font-semibold text-charcoal">{meta.total}</p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-soft-beige" />
              <p className="text-stone">Loading stock movements...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          ) : movements.length === 0 ? (
            <div className="rounded-3xl border border-border bg-cream/40 px-6 py-12 text-center">
              <History className="mx-auto mb-4 h-12 w-12 text-stone" />
              <h4 className="text-lg font-semibold text-charcoal">No stock movements</h4>
              <p className="mt-2 text-sm text-stone">Adjustments and reservations for this variant will appear here.</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 lg:hidden">
                {movements.map((movement) => (
                  <div key={movement.id} className="rounded-2xl border border-border bg-cream/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-charcoal">{movement.type}</p>
                        <p className="mt-1 text-xs text-stone">{formatMovementDate(movement.created_at)}</p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-charcoal">
                        {movement.quantity}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-stone">
                      <div className="rounded-2xl bg-white px-3 py-2">
                        <p className="uppercase tracking-[0.16em]">Reference</p>
                        <p className="mt-1 text-charcoal">
                          {movement.reference_type || "—"} {movement.reference_id ? `#${movement.reference_id}` : ""}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white px-3 py-2">
                        <p className="uppercase tracking-[0.16em]">Created By</p>
                        <p className="mt-1 text-charcoal">{movement.created_by || "—"}</p>
                      </div>
                    </div>
                    <div className="mt-3 rounded-2xl bg-white px-3 py-2 text-xs text-stone">
                      <p className="uppercase tracking-[0.16em]">Notes</p>
                      <p className="mt-1 text-charcoal">{movement.notes || "—"}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-4 py-3 text-left text-sm font-medium text-stone">Date</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-stone">Type</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-stone">Quantity</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-stone">Notes</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-stone">Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.map((movement) => (
                      <tr key={movement.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-4 text-sm text-charcoal">{formatMovementDate(movement.created_at)}</td>
                        <td className="px-4 py-4 text-sm font-medium text-charcoal">{movement.type}</td>
                        <td className="px-4 py-4 text-sm text-charcoal">{movement.quantity}</td>
                        <td className="px-4 py-4 text-sm text-stone">{movement.notes || "—"}</td>
                        <td className="px-4 py-4 text-sm text-stone">
                          {movement.reference_type || "—"}
                          {movement.reference_id ? ` / ${movement.reference_id}` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {meta.last_page > 1 && (
                <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-stone">
                    Page {meta.current_page} of {meta.last_page}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={meta.current_page <= 1}
                      onClick={() => onPageChange(meta.current_page - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={meta.current_page >= meta.last_page}
                      onClick={() => onPageChange(meta.current_page + 1)}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
