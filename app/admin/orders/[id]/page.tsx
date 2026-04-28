"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, Clock, AlertCircle, User, Phone, MapPin, CreditCard, Edit } from "lucide-react"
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
    sku: string
    color_name: string
    size_name: string
    age_label: string
  }
  product_id: number
  variant_id: number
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
  status: 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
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
  const router = useRouter()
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
        const token = localStorage.getItem('auth_token')
        if (!token) {
          setError('Authorization token required. Please login.')
          return
        }

        console.log(`🔍 Fetching order details for ID: ${orderId}`)

        const response = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        })

        if (!response.ok) {
          if (response.status === 401) {
            setError('Unauthorized. Please login again.')
          } else if (response.status === 403) {
            setError('Access denied. Admin privileges required.')
          } else if (response.status === 404) {
            setError('Order not found.')
          } else {
            const errorText = await response.text().catch(() => 'Unknown error')
            setError(`Failed to load order: ${response.status}`)
            console.error('❌ Error response:', errorText)
          }
          return
        }

        const data = await response.json()
        console.log('✅ Order details fetched successfully:', data)

        setOrder(data.data)

      } catch (error) {
        console.error('❌ Error fetching order:', error)
        setError('Failed to load order. Please try again.')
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
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'preparing':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200'
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />
      case 'preparing':
        return <Package className="h-4 w-4" />
      case 'shipped':
        return <Truck className="h-4 w-4" />
      case 'delivered':
        return <CheckCircle className="h-4 w-4" />
      case 'cancelled':
        return <XCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending'
      case 'confirmed':
        return 'Confirmed'
      case 'preparing':
        return 'Preparing'
      case 'shipped':
        return 'Shipped'
      case 'delivered':
        return 'Delivered'
      case 'cancelled':
        return 'Cancelled'
      default:
        return status
    }
  }

  const updateOrderStatus = async (newStatus: string) => {
    setUpdatingStatus(true)
    setStatusError("")
    setStatusSuccess("")

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setStatusError('Authorization token required. Please login.')
        return
      }

      // Prevent invalid status transitions
      if (order) {
        if (order.status === 'cancelled' && newStatus !== 'cancelled') {
          setStatusError('Cancelled orders cannot be reopened automatically.')
          setUpdatingStatus(false)
          return
        }
        if (order.status === 'delivered' && newStatus !== 'delivered') {
          setStatusError('Delivered orders cannot be changed.')
          setUpdatingStatus(false)
          return
        }
      }

      console.log(`🔄 Updating order ${orderId} status to: ${newStatus}`)

      const response = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: newStatus
        })
      })

      if (!response.ok) {
        if (response.status === 401) {
          setStatusError('Unauthorized. Please login again.')
        } else if (response.status === 403) {
          setStatusError('Access denied. Admin privileges required.')
        } else if (response.status === 404) {
          setStatusError('Order not found.')
        } else if (response.status === 500) {
          // Try to parse error response for more details
          try {
            const errorData = await response.json()
            if (errorData.message) {
              if (errorData.message.includes('Cancelled orders cannot be reopened')) {
                setStatusError('Cancelled orders cannot be reopened automatically.')
              } else if (errorData.message.includes('Invalid status transition')) {
                setStatusError('Invalid status transition. Please check the order workflow.')
              } else {
                setStatusError(errorData.message)
              }
            } else {
              setStatusError('Server error occurred while updating status.')
            }
          } catch {
            setStatusError('Server error occurred while updating status.')
          }
        } else {
          const errorText = await response.text().catch(() => 'Unknown error')
          setStatusError(`Failed to update status: ${response.status}`)
          console.error('❌ Error response:', errorText)
        }
        return
      }

      const data = await response.json()
      console.log('✅ Order status updated successfully:', data)

      // Update the order with the new data from response
      setOrder(data.data)
      setStatusSuccess('Order status updated successfully!')

      // Clear success message after 3 seconds
      setTimeout(() => {
        setStatusSuccess("")
      }, 3000)

    } catch (error) {
      console.error('❌ Error updating order status:', error)
      setStatusError('Failed to update status. Please try again.')
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-soft-beige mx-auto mb-4"></div>
            <p className="text-stone">Loading order details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-medium text-charcoal mb-2">Error</h3>
            <p className="text-stone mb-6">{error || 'Order not found'}</p>
            <div className="flex gap-4 justify-center">
              <Link href="/admin/orders">
                <Button variant="outline">
                  Back to Orders
                </Button>
              </Link>
              <Button onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <div className="bg-cream border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Mobile Header */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex flex-col gap-3">
              <Link href="/admin/orders">
                <Button variant="ghost" size="sm" className="w-fit">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Orders
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-light text-charcoal">Order Details</h1>
                <p className="text-stone mt-1 text-sm sm:text-base">Order #{order.order_number}</p>
              </div>
            </div>
            
            {/* Status Section */}
            <div className="flex flex-col gap-3">
              {/* Status Messages */}
              {statusError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
                  {statusError}
                </div>
              )}
              {statusSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm">
                  {statusSuccess}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs sm:text-sm font-medium border ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  {getStatusLabel(order.status)}
                </span>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(e.target.value)}
                    disabled={updatingStatus}
                    className="px-3 py-1 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-soft-beige disabled:opacity-50 w-full sm:w-auto"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="preparing">Preparing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  {updatingStatus && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-soft-beige flex-shrink-0"></div>
                  )}
                </div>
              </div>
              
              {/* Status Rules Info */}
              {order.status === 'cancelled' && (
                <span className="text-xs text-red-600">
                  ⚠️ Cannot be reopened
                </span>
              )}
              {order.status === 'delivered' && (
                <span className="text-xs text-green-600">
                  ✅ Final status
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Customer Information - Mobile First */}
          <div className="bg-warm-white rounded-2xl border border-border p-4 sm:p-6">
            <h3 className="font-medium text-charcoal mb-4 flex items-center gap-2 text-lg">
              <User className="h-5 w-5" />
              Customer Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-stone mb-1">Name</p>
                <p className="font-medium text-charcoal break-words">{order.customer_name}</p>
              </div>
              <div>
                <p className="text-sm text-stone mb-1">Phone</p>
                <p className="font-medium text-charcoal flex items-center gap-2">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <span className="break-all">{order.customer_phone}</span>
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-stone mb-1">Address</p>
                <p className="font-medium text-charcoal flex items-start gap-2">
                  <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span className="break-words">{order.customer_address}</span>
                </p>
                <p className="text-sm text-stone mt-1">{order.city}</p>
              </div>
              {order.notes && (
                <div className="sm:col-span-2">
                  <p className="text-sm text-stone mb-1">Notes</p>
                  <p className="text-stone italic break-words">{order.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary - Mobile Card */}
          <div className="bg-warm-white rounded-2xl border border-border p-4 sm:p-6">
            <h3 className="font-medium text-charcoal mb-4 flex items-center gap-2 text-lg">
              <CreditCard className="h-5 w-5" />
              Order Summary
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-stone text-sm sm:text-base">Subtotal ({order.items_count} items)</span>
                <span className="font-medium text-charcoal text-sm sm:text-base">${parseFloat(order.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone text-sm sm:text-base">Shipping Fee</span>
                <span className="font-medium text-charcoal text-sm sm:text-base">${parseFloat(order.shipping_fee).toFixed(2)}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-charcoal text-base sm:text-lg">Total</span>
                  <span className="font-bold text-charcoal text-lg sm:text-xl">${parseFloat(order.total).toFixed(2)}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-stone mb-1">Placed on</p>
              <div className="space-y-1">
                <p className="font-medium text-charcoal text-sm sm:text-base">
                  {new Date(order.placed_at).toLocaleDateString('en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
                <p className="text-sm text-stone">
                  {new Date(order.placed_at).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Order Items - Mobile Optimized */}
          <div className="bg-warm-white rounded-2xl border border-border p-4 sm:p-6">
            <h3 className="font-medium text-charcoal mb-6 text-lg">Order Items ({order.items_count})</h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="border border-border rounded-lg p-4">
                  <div className="flex flex-col gap-4">
                    {/* Product Info */}
                    <div>
                      <h4 className="font-medium text-charcoal mb-2 text-base sm:text-lg">{item.product_name_snapshot}</h4>
                      <p className="text-sm text-stone mb-1">{item.variant_snapshot}</p>
                      <p className="text-xs text-stone">SKU: {item.sku_snapshot}</p>
                    </div>
                    
                    {/* Price and Quantity - Vertical Layout */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-border/50">
                        <p className="text-xs text-stone">Quantity</p>
                        <p className="font-medium text-charcoal text-base">{item.quantity}</p>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-border/50">
                        <p className="text-xs text-stone">Unit Price</p>
                        <p className="font-medium text-charcoal text-base">${parseFloat(item.unit_price).toFixed(2)}</p>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <p className="text-sm font-medium text-stone">Total</p>
                        <p className="font-bold text-charcoal text-lg">${parseFloat(item.line_total).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
