"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Search, Eye, Package, Truck, CheckCircle, XCircle, Clock, AlertCircle, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { API_BASE_URL } from "@/config/api"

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
  created_at: string
  updated_at: string
}

interface PaginationMeta {
  current_page: number
  total: number
  per_page: number
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("")
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    total: 0,
    per_page: 15,
  })

  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true)
    setError("")

    try {
      const token = localStorage.getItem("auth_token")
      if (!token) {
        setError("Authorization token required. Please login.")
        return
      }

      const searchParams = new URLSearchParams({
        per_page: pagination.per_page.toString(),
        page: page.toString(),
      })

      if (searchTerm.trim()) {
        searchParams.append("search", searchTerm.trim())
      }

      if (selectedStatus) {
        searchParams.append("status", selectedStatus)
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/orders?${searchParams}`, {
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
          setError("Orders endpoint not found.")
        } else {
          const errorText = await response.text().catch(() => "Unknown error")
          setError(`Failed to load orders: ${response.status}`)
          console.error("Error response:", errorText)
        }
        return
      }

      const data = await response.json()
      setOrders(data.data || [])
      setPagination({
        current_page: data.meta?.current_page || 1,
        total: data.meta?.total || 0,
        per_page: data.meta?.per_page || 15,
      })
    } catch (fetchError) {
      console.error("Error fetching orders:", fetchError)
      setError("Failed to load orders. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [searchTerm, selectedStatus, pagination.per_page])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      fetchOrders(1)
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [fetchOrders])

  const handlePageChange = (page: number) => {
    fetchOrders(page)
  }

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

  const formatCurrency = (value: string) => {
    const num = parseFloat(value)
    return num % 1 === 0 ? `$${num.toFixed(0)}` : `$${num.toFixed(2)}`
  }

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })

  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })

  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.per_page))
  const pendingCount = orders.filter((order) => order.status === "pending").length

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream/60 via-warm-white to-warm-white py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-warm-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-soft-beige/15">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-soft-beige/30 border-t-soft-beige"></div>
            </div>
            <h2 className="text-2xl font-light text-charcoal">Loading orders</h2>
            <p className="mt-2 text-stone">We are gathering the latest order activity for you.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream/70 via-warm-white to-warm-white">
      <div className="border-b border-border bg-warm-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="mb-5 w-fit rounded-full px-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Admin
            </Button>
          </Link>

          <div className="rounded-3xl border border-border bg-gradient-to-br from-cream via-warm-white to-warm-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="inline-flex items-center rounded-full bg-soft-beige/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-charcoal/70">
                  Orders Dashboard
                </div>
                <h1 className="mt-4 text-3xl font-light text-charcoal sm:text-4xl">Manage Orders</h1>
                <p className="mt-2 max-w-2xl text-sm text-stone sm:text-base">
                  Track order activity, review customer details, and jump into any order with a cleaner overview.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 xl:min-w-[480px]">
                <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                  <p className="text-sm text-stone">Total Orders</p>
                  <p className="mt-2 text-2xl font-semibold text-charcoal">{pagination.total}</p>
                </div>
                <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                  <p className="text-sm text-stone">Pending Now</p>
                  <p className="mt-2 text-2xl font-semibold text-charcoal">{pendingCount}</p>
                </div>
                <div className="rounded-2xl border border-border bg-warm-white p-4 shadow-sm">
                  <p className="text-sm text-stone">Current Page</p>
                  <p className="mt-2 text-2xl font-semibold text-charcoal">{pagination.current_page}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="rounded-3xl border border-border bg-warm-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-charcoal">Search orders</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                <input
                  type="text"
                  placeholder="Search by order number, customer name, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-border py-3 pl-11 pr-4 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-soft-beige"
                />
              </div>
            </div>

            <div className="w-full lg:w-64">
              <label className="mb-2 block text-sm font-medium text-charcoal">Filter by status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full rounded-xl border border-border px-4 py-3 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-soft-beige"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-stone">Results</p>
            <p className="mt-1 text-lg font-medium text-charcoal">{pagination.total} orders found</p>
          </div>
          <div className="rounded-full bg-soft-beige/15 px-4 py-2 text-sm text-charcoal">
            Page {pagination.current_page} of {totalPages}
          </div>
        </div>

        {orders.length === 0 && !loading ? (
          <div className="rounded-3xl border border-border bg-warm-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-cream">
              <Package className="h-8 w-8 text-stone" />
            </div>
            <h3 className="text-2xl font-light text-charcoal">No orders found</h3>
            <p className="mt-2 text-stone">Try adjusting your search or selected status.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 lg:hidden">
              {orders.map((order) => (
                <div key={order.id} className="rounded-3xl border border-border bg-warm-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-stone">Order</p>
                      <h3 className="text-lg font-medium text-charcoal">{order.order_number}</h3>
                      <p className="mt-1 text-sm text-stone">{order.items_count} items</p>
                    </div>
                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium border ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {getStatusLabel(order.status)}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-cream/70 p-4">
                      <p className="text-sm text-stone">Customer</p>
                      <p className="mt-2 font-medium text-charcoal">{order.customer_name}</p>
                      <p className="mt-1 text-sm text-stone">{order.customer_phone}</p>
                      <p className="mt-1 text-sm text-stone">{order.city}</p>
                    </div>
                    <div className="rounded-2xl bg-cream/70 p-4">
                      <p className="text-sm text-stone">Total</p>
                      <p className="mt-2 text-xl font-semibold text-charcoal">{formatCurrency(order.total)}</p>
                      <p className="mt-1 text-sm text-stone">Subtotal {formatCurrency(order.subtotal)}</p>
                      <p className="mt-1 text-sm text-stone">{formatDate(order.placed_at)} - {formatTime(order.placed_at)}</p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <Link href={`/admin/orders/${order.id}`}>
                      <Button className="w-full">
                        <Eye className="mr-2 h-4 w-4" />
                        View Order
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-hidden rounded-3xl border border-border bg-warm-white shadow-sm lg:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-border bg-cream/80">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-stone">Order</th>
                      <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-stone">Customer</th>
                      <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-stone">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-stone">Total</th>
                      <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-stone">Placed At</th>
                      <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-stone">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map((order) => (
                      <tr key={order.id} className="transition-colors hover:bg-cream/50">
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="font-medium text-charcoal">{order.order_number}</p>
                            <p className="text-xs text-stone">{order.items_count} items</p>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="font-medium text-charcoal">{order.customer_name}</p>
                            <p className="text-xs text-stone">{order.customer_phone}</p>
                            <p className="text-xs text-stone">{order.city}</p>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium border ${getStatusColor(order.status)}`}>
                            {getStatusIcon(order.status)}
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="font-medium text-charcoal">{formatCurrency(order.total)}</p>
                            <p className="text-xs text-stone">Subtotal {formatCurrency(order.subtotal)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="text-sm text-charcoal">{formatDate(order.placed_at)}</p>
                            <p className="text-xs text-stone">{formatTime(order.placed_at)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <Link href={`/admin/orders/${order.id}`}>
                            <Button variant="ghost" size="sm" className="rounded-full px-4">
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {pagination.total > pagination.per_page && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
              className="rounded-full px-5"
            >
              Previous
            </Button>

            <div className="rounded-full border border-border bg-warm-white px-5 py-2 text-sm text-stone shadow-sm">
              Page {pagination.current_page} of {totalPages}
            </div>

            <Button
              variant="outline"
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page >= totalPages}
              className="rounded-full px-5"
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
