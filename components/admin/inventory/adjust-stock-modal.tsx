"use client"

import { type FormEvent, useEffect, useState } from "react"
import { X, PlusCircle, MinusCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { InventoryAdjustMode, InventoryVariant } from "@/components/admin/inventory/types"

interface AdjustStockModalProps {
  isOpen: boolean
  variant: InventoryVariant | null
  mode: InventoryAdjustMode
  loading: boolean
  error: string
  onClose: () => void
  onSubmit: (payload: { quantity: number; notes: string }) => Promise<void> | void
}

export function AdjustStockModal({
  isOpen,
  variant,
  mode,
  loading,
  error,
  onClose,
  onSubmit,
}: AdjustStockModalProps) {
  const [quantity, setQuantity] = useState("1")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!isOpen) {
      return
    }

    setQuantity("1")
    setNotes("")
  }, [isOpen, variant?.id, mode])

  if (!isOpen || !variant) {
    return null
  }

  const isAddMode = mode === "add"

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsedQuantity = Number(quantity)
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      return
    }

    await onSubmit({
      quantity: parsedQuantity,
      notes: notes.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-[28px] border border-border bg-warm-white shadow-[0_24px_60px_rgba(61,61,61,0.18)]">
        <div className="flex items-start justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">Inventory Action</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-charcoal">
              {isAddMode ? "Add Stock" : "Remove Stock"}
            </h3>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} disabled={loading}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-6">
          <div className="rounded-2xl border border-border bg-cream/50 px-4 py-3 text-sm text-stone">
            <p className="font-semibold text-charcoal">{variant.product?.name || `Product #${variant.product_id}`}</p>
            <p className="mt-1">SKU: {variant.sku}</p>
            <p className="mt-1">
              {variant.color_name} / {variant.size_name} / {variant.age_label}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-white px-3 py-2">
                <p className="uppercase tracking-[0.18em] text-stone">On Hand</p>
                <p className="mt-1 text-sm font-semibold text-charcoal">{variant.quantity_on_hand}</p>
              </div>
              <div className="rounded-2xl bg-white px-3 py-2">
                <p className="uppercase tracking-[0.18em] text-stone">Available</p>
                <p className="mt-1 text-sm font-semibold text-charcoal">{variant.available_quantity}</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="adjust-quantity">Quantity</Label>
            <Input
              id="adjust-quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="Enter quantity"
              disabled={loading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="adjust-notes">Notes</Label>
            <Textarea
              id="adjust-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={isAddMode ? "New shipment" : "Damaged items"}
              disabled={loading}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || Number(quantity) <= 0}>
              {isAddMode ? <PlusCircle className="h-4 w-4" /> : <MinusCircle className="h-4 w-4" />}
              {loading ? "Saving..." : isAddMode ? "Confirm Add" : "Confirm Remove"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
