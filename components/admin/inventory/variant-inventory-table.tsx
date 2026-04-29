"use client"

import { Eye, MinusCircle, PencilRuler, PlusCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { InventoryVariant } from "@/components/admin/inventory/types"

interface VariantInventoryTableProps {
  variants: InventoryVariant[]
  onAddStock: (variant: InventoryVariant) => void
  onRemoveStock: (variant: InventoryVariant) => void
  onSetStock: (variant: InventoryVariant) => void
  onViewMovements: (variant: InventoryVariant) => void
}

const LOW_STOCK_THRESHOLD = 5

const formatCurrency = (value: string | number) => `$${Number(value).toFixed(2)}`

const getInventoryState = (availableQuantity: number) => {
  if (availableQuantity <= 0) {
    return {
      label: "Out of Stock",
      className: "bg-red-100 text-red-700",
      textClassName: "text-red-600",
    }
  }

  if (availableQuantity <= LOW_STOCK_THRESHOLD) {
    return {
      label: "Low Stock",
      className: "bg-amber-100 text-amber-700",
      textClassName: "text-amber-600",
    }
  }

  return {
    label: "In Stock",
    className: "bg-emerald-100 text-emerald-700",
    textClassName: "text-emerald-600",
  }
}

export function VariantInventoryTable({
  variants,
  onAddStock,
  onRemoveStock,
  onSetStock,
  onViewMovements,
}: VariantInventoryTableProps) {
  return (
    <>
      <div className="space-y-4 xl:hidden">
        {variants.map((variant) => {
          const stockState = getInventoryState(variant.available_quantity)

          return (
            <div key={variant.id} className="rounded-3xl border border-border bg-cream/35 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-charcoal">
                    {variant.product?.name || `Product #${variant.product_id}`}
                  </p>
                  <p className="mt-1 text-sm text-stone">SKU: {variant.sku}</p>
                  <p className="mt-1 text-sm text-stone">
                    {variant.color_name} / {variant.size_name} / {variant.age_label}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", stockState.className)}>
                    {stockState.label}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold",
                      variant.is_active ? "bg-sky-100 text-sky-700" : "bg-gray-100 text-gray-700"
                    )}
                  >
                    {variant.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Price</p>
                  <p className="mt-1 font-semibold text-charcoal">{formatCurrency(variant.price)}</p>
                </div>
                <div className="rounded-2xl bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-stone">On Hand</p>
                  <p className="mt-1 font-semibold text-charcoal">{variant.quantity_on_hand}</p>
                </div>
                <div className="rounded-2xl bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Reserved</p>
                  <p className="mt-1 font-semibold text-charcoal">{variant.quantity_reserved}</p>
                </div>
                <div className="rounded-2xl bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-stone">Available</p>
                  <p className={cn("mt-1 font-semibold", stockState.textClassName)}>{variant.available_quantity}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => onAddStock(variant)}>
                  <PlusCircle className="h-4 w-4" />
                  Add Stock
                </Button>
                <Button variant="outline" size="sm" onClick={() => onRemoveStock(variant)}>
                  <MinusCircle className="h-4 w-4" />
                  Remove Stock
                </Button>
                <Button variant="outline" size="sm" onClick={() => onSetStock(variant)}>
                  <PencilRuler className="h-4 w-4" />
                  Set Exact
                </Button>
                <Button variant="outline" size="sm" onClick={() => onViewMovements(variant)}>
                  <Eye className="h-4 w-4" />
                  Movements
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full min-w-[1200px]">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Product</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">SKU</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Color</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Size</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Age</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Price</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">On Hand</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Reserved</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Available</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Stock</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-stone">Actions</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => {
              const stockState = getInventoryState(variant.available_quantity)

              return (
                <tr key={variant.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-charcoal">
                        {variant.product?.name || `Product #${variant.product_id}`}
                      </p>
                      <p className="mt-1 text-xs text-stone">ID: {variant.id}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-charcoal">{variant.sku}</td>
                  <td className="px-4 py-4 text-sm text-charcoal">{variant.color_name}</td>
                  <td className="px-4 py-4 text-sm text-charcoal">{variant.size_name}</td>
                  <td className="px-4 py-4 text-sm text-charcoal">{variant.age_label}</td>
                  <td className="px-4 py-4 text-sm text-charcoal">{formatCurrency(variant.price)}</td>
                  <td className="px-4 py-4 text-sm text-charcoal">{variant.quantity_on_hand}</td>
                  <td className="px-4 py-4 text-sm text-charcoal">{variant.quantity_reserved}</td>
                  <td className={cn("px-4 py-4 text-sm font-semibold", stockState.textClassName)}>
                    {variant.available_quantity}
                  </td>
                  <td className="px-4 py-4">
                    <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", stockState.className)}>
                      {stockState.label}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                        variant.is_active ? "bg-sky-100 text-sky-700" : "bg-gray-100 text-gray-700"
                      )}
                    >
                      {variant.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => onAddStock(variant)}>
                        <PlusCircle className="h-4 w-4" />
                        Add
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => onRemoveStock(variant)}>
                        <MinusCircle className="h-4 w-4" />
                        Remove
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => onSetStock(variant)}>
                        <PencilRuler className="h-4 w-4" />
                        Set
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => onViewMovements(variant)}>
                        <Eye className="h-4 w-4" />
                        Movements
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
