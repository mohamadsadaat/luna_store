"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { API_BASE_URL } from "@/config/api"

interface OrderItem {
  id: number
  product: {
    id: number
    name: string
    slug: string
  }
  variant: {
    id: number
    age_label: string
    sku?: string | null
    color_name?: string | null
    size_name?: string | null
  }
  product_id: number
  variant_id?: number | null
  age_label?: string
  product_name_snapshot: string
  variant_snapshot: string
  sku_snapshot: string
  unit_price: string
  quantity: number
  line_total: string
  created_at: string
}

interface Order {
  id: number
  order_number: string
  customer_name: string
  customer_phone: string
  customer_address: string
  city: string
  notes: string | null
  status: "pending" | "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled"
  subtotal: string
  shipping_fee: string
  total: string
  placed_at: string
  items_count: number
  items: OrderItem[]
  created_at: string
  updated_at: string
}

export default function OrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState("")
  const [statusSuccess, setStatusSuccess] = useState("")

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true)
      setError("")

      try {
        const token = localStorage.getItem("auth_token")
        if (!token) {
          setError("Authorization token required. Please login.")
          return
        }

        const response = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        })

        if (!response.ok) {
          if (response.status === 401) {
            setError("Unauthorized. Please login again.")
          } else if (response.status === 403) {
            setError("Access denied. Admin privileges required.")
          } else if (response.status === 404) {
            setError("Order not found.")
          } else {
            const errorText = await response.text().catch(() => "Unknown error")
            setError(`Failed to load order: ${response.status}`)
            console.error("Error response:", errorText)
          }
          return
        }

        const data = await response.json()
        setOrder(data.data)
      } catch (fetchError) {
        console.error("Error fetching order:", fetchError)
        setError("Failed to load order. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    if (orderId) {
      fetchOrder()
    }
  }, [orderId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "preparing":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "shipped":
        return "bg-indigo-100 text-indigo-800 border-indigo-200"
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />
      case "preparing":
        return <Package className="h-4 w-4" />
      case "shipped":
        return <Truck className="h-4 w-4" />
      case "delivered":
        return <CheckCircle className="h-4 w-4" />
      case "cancelled":
        return <XCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending"
      case "confirmed":
        return "Confirmed"
      case "preparing":
        return "Preparing"
      case "shipped":
        return "Shipped"
      case "delivered":
        return "Delivered"
      case "cancelled":
        return "Cancelled"
      default:
        return status
    }
  }

  const updateOrderStatus = async (newStatus: string) => {
    setUpdatingStatus(true)
    setStatusError("")
    setStatusSuccess("")

    try {
      const token = localStorage.getItem("auth_token")
      if (!token) {
        setStatusError("Authorization token required. Please login.")
        return
      }

      if (order) {
        if (order.status === "cancelled" && newStatus !== "cancelled") {
          setStatusError("Cancelled orders cannot be reopened automatically.")
          setUpdatingStatus(false)
          return
        }

        if (order.status === "delivered" && newStatus !== "delivered") {
          setStatusError("Delivered orders cannot be changed.")
          setUpdatingStatus(false)
          return
        }
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      })

      if (!response.ok) {
        if (response.status === 401) {
          setStatusError("Unauthorized. Please login again.")
        } else if (response.status === 403) {
          setStatusError("Access denied. Admin privileges required.")
        } else if (response.status === 404) {
          setStatusError("Order not found.")
        } else if (response.status === 500) {
          try {
            const errorData = await response.json()
            if (errorData.message) {
              if (errorData.message.includes("Cancelled orders cannot be reopened")) {
                setStatusError("Cancelled orders cannot be reopened automatically.")
              } else if (errorData.message.includes("Invalid status transition")) {
                setStatusError("Invalid status transition. Please check the order workflow.")
              } else {
                setStatusError(errorData.message)
              }
            } else {
              setStatusError("Server error occurred while updating status.")
            }
          } catch {
            setStatusError("Server error occurred while updating status.")
          }
        } else {
          const errorText = await response.text().catch(() => "Unknown error")
          setStatusError(`Failed to update status: ${response.status}`)
          console.error("Error response:", errorText)
        }
        return
      }

      const data = await response.json()
      setOrder(data.data)
      setStatusSuccess("Order status updated successfully!")

      setTimeout(() => {
        setStatusSuccess("")
      }, 3000)
    } catch (updateError) {
      console.error("Error updating order status:", updateError)
      setStatusError("Failed to update status. Please try again.")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const formatCurrency = (value: string) => {
    const num = parseFloat(value)
    return num % 1 === 0 ? `$${num.toFixed(0)}` : `$${num.toFixed(2)}`
  }

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    })

  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream/60 via-warm-white to-warm-white py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-warm-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-soft-beige/15">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-soft-beige/30 border-t-soft-beige"></div>
            </div>
            <h2 className="text-2xl font-light text-charcoal">Loading order</h2>
            <p className="mt-2 text-stone">We’re preparing the latest order details for you.</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream/60 via-warm-white to-warm-white py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-red-100 bg-warm-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-light text-charcoal">Unable to load order</h3>
            <p className="mt-2 text-stone">{error || "Order not found"}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/admin/orders">
                <Button variant="outline">Back to Orders</Button>
              </Link>
              <Button onClick={() => window.location.reload()}>Try Again</Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream/70 via-warm-white to-warm-white">
      <div className="border-b border-border bg-warm-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/admin/orders">
            <Button variant="ghost" size="sm" className="mb-5 w-fit rounded-full px-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Orders
            </Button>
          </Link>

          <div className="rounded-3xl border border-border bg-gradient-to-br from-cream via-warm-white to-warm-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-4">
                <div className="inline-flex items-center rounded-full bg-soft-beige/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-charcoal/70">
                  Order #{order.order_number}
                </div>
                <div>
                  <h1 className="text-3xl font-light text-charcoal sm:text-4xl">Order Overview</h1>
                  <p className="mt-2 max-w-2xl text-sm text-stone sm:text-base">
                    Review customer information, order items, totals, and update the order status from one clean view.
                  </p>
                </div>
              </div>

              <div className="min-w-full space-y-3 xl:min-w-[320px] xl:max-w-[360px]">
                {statusError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {statusError}
                  </div>
                )}
                {statusSuccess && (
                  <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {statusSuccess}
                  </div>
                )}

                <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium border ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {getStatusLabel(order.status)}
                    </span>
                    {updatingStatus && (
                      <div className="flex items-center gap-2 text-sm text-stone">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-soft-beige/30 border-t-soft-beige"></div>
                        Updating...
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-medium text-charcoal">Update status</label>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(e.target.value)}
                      disabled={updatingStatus}
                      className="w-full rounded-xl border border-border bg-warm-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-soft-beige disabled:opacity-50"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="preparing">Preparing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {(order.status === "cancelled" || order.status === "delivered") && (
                    <div className="mt-4 rounded-xl bg-cream px-4 py-3 text-xs text-stone">
                      {order.status === "cancelled"
                        ? "Cancelled orders cannot be reopened automatically."
                        : "Delivered is a final status and can no longer be changed."}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                <p className="text-sm text-stone">Total amount</p>
                <p className="mt-2 text-2xl font-semibold text-charcoal">{formatCurrency(order.total)}</p>
              </div>
              <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                <p className="text-sm text-stone">Items</p>
                <p className="mt-2 text-2xl font-semibold text-charcoal">{order.items_count}</p>
              </div>
              <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                <p className="text-sm text-stone">Customer city</p>
                <p className="mt-2 text-lg font-medium text-charcoal">{order.city}</p>
              </div>
              <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                <p className="text-sm text-stone">Placed at</p>
                <p className="mt-2 text-sm font-medium text-charcoal">{formatDate(order.placed_at)}</p>
                <p className="mt-1 text-sm text-stone">{formatTime(order.placed_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.95fr)]">
          <div className="space-y-8">
            <div className="rounded-3xl border border-border bg-warm-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft-beige/15 text-charcoal">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-charcoal">Customer Information</h2>
                  <p className="text-sm text-stone">Contact and delivery destination</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-cream/70 p-4">
                  <p className="text-sm text-stone">Customer name</p>
                  <p className="mt-2 break-words text-base font-medium text-charcoal">{order.customer_name}</p>
                </div>
                <div className="rounded-2xl bg-cream/70 p-4">
                  <p className="text-sm text-stone">Phone number</p>
                  <div className="mt-2 flex items-center gap-2 text-base font-medium text-charcoal">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <span className="break-all">{order.customer_phone}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-cream/70 p-4 md:col-span-2">
                  <p className="text-sm text-stone">Delivery address</p>
                  <div className="mt-2 flex items-start gap-2 text-base font-medium text-charcoal">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <div>
                      <p className="break-words">{order.customer_address}</p>
                      <p className="mt-1 text-sm font-normal text-stone">{order.city}</p>
                    </div>
                  </div>
                </div>
                {order.notes && (
                  <div className="rounded-2xl border border-dashed border-border p-4 md:col-span-2">
                    <p className="text-sm text-stone">Customer notes</p>
                    <p className="mt-2 break-words italic text-charcoal">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-warm-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-medium text-charcoal">Order Items</h2>
                  <p className="text-sm text-stone">
                    {order.items_count} item{order.items_count === 1 ? "" : "s"} included in this order
                  </p>
                </div>
                <div className="rounded-full bg-soft-beige/15 px-3 py-1 text-sm font-medium text-charcoal">
                  {formatCurrency(order.total)} total
                </div>
              </div>

              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={item.id} className="rounded-2xl border border-border bg-cream/40 p-5 transition-colors hover:bg-cream/70">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft-beige/15 text-sm font-medium text-charcoal">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="text-lg font-medium text-charcoal">{item.product_name_snapshot}</h3>
                            <p className="text-sm text-stone">{item.variant_snapshot}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full border border-border bg-warm-white px-3 py-1 text-xs text-stone">
                            SKU: {item.sku_snapshot}
                          </span>
                          <span className="rounded-full border border-border bg-warm-white px-3 py-1 text-xs text-stone">
                            Qty: {item.quantity}
                          </span>
                          <span className="rounded-full border border-border bg-warm-white px-3 py-1 text-xs text-stone">
                            Unit: {formatCurrency(item.unit_price)}
                          </span>
                        </div>
                      </div>

                      <div className="grid min-w-full gap-3 sm:grid-cols-3 lg:min-w-[280px] lg:max-w-[320px]">
                        <div className="rounded-2xl bg-warm-white p-4 text-center">
                          <p className="text-xs uppercase tracking-wide text-stone">Quantity</p>
                          <p className="mt-2 text-lg font-semibold text-charcoal">{item.quantity}</p>
                        </div>
                        <div className="rounded-2xl bg-warm-white p-4 text-center">
                          <p className="text-xs uppercase tracking-wide text-stone">Unit Price</p>
                          <p className="mt-2 text-lg font-semibold text-charcoal">{formatCurrency(item.unit_price)}</p>
                        </div>
                        <div className="rounded-2xl bg-charcoal p-4 text-center text-warm-white">
                          <p className="text-xs uppercase tracking-wide text-warm-white/70">Line Total</p>
                          <p className="mt-2 text-lg font-semibold">{formatCurrency(item.line_total)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8 xl:sticky xl:top-24 xl:self-start">
            <div className="rounded-3xl border border-border bg-warm-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft-beige/15 text-charcoal">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-charcoal">Payment Summary</h2>
                  <p className="text-sm text-stone">A quick breakdown of the order charges</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-cream/70 px-4 py-3">
                  <span className="text-sm text-stone">Subtotal</span>
                  <span className="font-medium text-charcoal">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-cream/70 px-4 py-3">
                  <span className="text-sm text-stone">Shipping Fee</span>
                  <span className="font-medium text-charcoal">{formatCurrency(order.shipping_fee)}</span>
                </div>
                <div className="rounded-2xl bg-charcoal px-4 py-4 text-warm-white">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-warm-white/70">Grand Total</span>
                    <span className="text-2xl font-semibold">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-border bg-warm-white px-4 py-4">
                <p className="text-sm text-stone">Placed on</p>
                <p className="mt-2 font-medium text-charcoal">{formatDate(order.placed_at)}</p>
                <p className="mt-1 text-sm text-stone">{formatTime(order.placed_at)}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-warm-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft-beige/15 text-charcoal">
                  {getStatusIcon(order.status)}
                </div>
                <div>
                  <h2 className="text-xl font-medium text-charcoal">Order Status</h2>
                  <p className="text-sm text-stone">Current workflow and fulfillment state</p>
                </div>
              </div>

              <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border ${getStatusColor(order.status)}`}>
                {getStatusIcon(order.status)}
                {getStatusLabel(order.status)}
              </div>

              <div className="mt-5 space-y-3 text-sm text-stone">
                <div className="flex items-start gap-3 rounded-2xl bg-cream/60 p-4">
                  <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-charcoal" />
                  <p>Track the order lifecycle from confirmation through delivery from this panel.</p>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-cream/60 p-4">
                  <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-charcoal" />
                  <p>Shipping and delivery become locked once the order reaches its final status.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
