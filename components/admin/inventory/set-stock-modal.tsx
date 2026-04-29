"use client"

import { type FormEvent, useEffect, useState } from "react"
import { X, PencilRuler } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { InventoryVariant } from "@/components/admin/inventory/types"

interface SetStockModalProps {
  isOpen: boolean
  variant: InventoryVariant | null
  loading: boolean
  error: string
  onClose: () => void
  onSubmit: (payload: { quantity_on_hand: number; notes: string }) => Promise<void> | void
}

export function SetStockModal({
  isOpen,
  variant,
  loading,
  error,
  onClose,
  onSubmit,
}: SetStockModalProps) {
  const [quantityOnHand, setQuantityOnHand] = useState("0")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!isOpen || !variant) {
      return
    }

    setQuantityOnHand(String(variant.quantity_on_hand))
    setNotes("")
  }, [isOpen, variant])

  if (!isOpen || !variant) {
    return null
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsedQuantity = Number(quantityOnHand)
    if (!Number.isFinite(parsedQuantity) || parsedQuantity < 0) {
      return
    }

    await onSubmit({
      quantity_on_hand: parsedQuantity,
      notes: notes.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-[28px] border border-border bg-warm-white shadow-[0_24px_60px_rgba(61,61,61,0.18)]">
        <div className="flex items-start justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">Inventory Action</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-charcoal">Set Exact Quantity</h3>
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
              Reserved: {variant.quantity_reserved} / Available: {variant.available_quantity}
            </p>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="set-quantity">Quantity On Hand</Label>
            <Input
              id="set-quantity"
              type="number"
              min={0}
              value={quantityOnHand}
              onChange={(event) => setQuantityOnHand(event.target.value)}
              placeholder="Enter exact quantity"
              disabled={loading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="set-notes">Notes</Label>
            <Textarea
              id="set-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Physical inventory correction"
              disabled={loading}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || Number(quantityOnHand) < 0}>
              <PencilRuler className="h-4 w-4" />
              {loading ? "Saving..." : "Set Quantity"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
