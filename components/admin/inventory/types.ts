export interface InventoryProductSummary {
  id: number
  name: string
  slug: string
}

export interface InventoryVariant {
  id: number
  product?: InventoryProductSummary | null
  product_id: number
  sku: string
  color_name: string
  size_name: string
  age_label: string
  price: string | number
  compare_price?: string | number | null
  quantity_on_hand: number
  quantity_reserved: number
  available_quantity: number
  is_active: boolean
  created_at?: string | null
  updated_at?: string | null
}

export interface InventoryPaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface StockMovement {
  id: number
  variant_id: number
  type: string
  quantity: number
  reference_type?: string | null
  reference_id?: number | string | null
  notes?: string | null
  created_by?: number | string | null
  created_at?: string | null
}

export type InventoryAdjustMode = "add" | "remove"
