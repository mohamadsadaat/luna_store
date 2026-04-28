"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Search, Filter, Eye, Package, Truck, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react"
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
  status: 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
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
  
  // Search and filters
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("")
  
  // Pagination
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    total: 0,
    per_page: 15
  })

  // Fetch orders
  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true)
    setError("")
    
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError('Authorization token required. Please login.')
        return
      }

      const searchParams = new URLSearchParams({
        per_page: pagination.per_page.toString(),
        page: page.toString()
      })
      
      if (searchTerm.trim()) {
        searchParams.append('search', searchTerm.trim())
      }
      
      if (selectedStatus) {
        searchParams.append('status', selectedStatus)
      }

      console.log('🔍 Fetching orders:', searchParams.toString())

      const response = await fetch(`${API_BASE_URL}/api/admin/orders?${searchParams}`, {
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
          setError('Orders endpoint not found.')
        } else {
          const errorText = await response.text().catch(() => 'Unknown error')
          setError(`Failed to load orders: ${response.status}`)
          console.error('❌ Error response:', errorText)
        }
        return
      }

      const data = await response.json()
      console.log('✅ Orders fetched successfully:', data)

      setOrders(data.data || [])
      setPagination({
        current_page: data.meta?.current_page || 1,
        total: data.meta?.total || 0,
        per_page: data.meta?.per_page || 15
      })

    } catch (error) {
      console.error('❌ Error fetching orders:', error)
      setError('Failed to load orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [searchTerm, selectedStatus, pagination.per_page])

  // Initial load
  useEffect(() => {
    fetchOrders(1)
  }, [fetchOrders])

  const handlePageChange = (page: number) => {
    fetchOrders(page)
  }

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

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-soft-beige mx-auto mb-4"></div>
            <p className="text-stone">Loading orders...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <div className="bg-cream border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-light text-charcoal">Orders</h1>
              <p className="text-stone mt-2">Manage and track customer orders</p>
            </div>
            <Link href="/admin">
              <Button variant="outline">
                Back to Admin
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-warm-white rounded-2xl border border-border p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone" />
                <input
                  type="text"
                  placeholder="Search by order number, customer name, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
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

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-8">
            {error}
          </div>
        )}

        {/* Orders Count */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-stone">
            {pagination.total} orders found
          </p>
        </div>

        {/* Orders Table */}
        {orders.length === 0 && !loading ? (
          <div className="text-center py-20">
            <div className="text-stone mb-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-charcoal mb-2">No orders found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          </div>
        ) : (
          <div className="bg-warm-white rounded-2xl border border-border overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-cream border-b border-border">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-stone uppercase tracking-wider">
                      Order
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-stone uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-stone uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-stone uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-stone uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-stone uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream/50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-charcoal">
                            {order.order_number}
                          </div>
                          <div className="text-xs text-stone">
                            {order.items_count} items
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-charcoal">
                            {order.customer_name}
                          </div>
                          <div className="text-xs text-stone">
                            {order.customer_phone}
                          </div>
                          <div className="text-xs text-stone">
                            {order.city}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          {getStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-charcoal">
                          ${parseFloat(order.total).toFixed(2)}
                        </div>
                        <div className="text-xs text-stone">
                          Subtotal: ${parseFloat(order.subtotal).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-stone">
                          {new Date(order.placed_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-xs text-stone">
                          {new Date(order.placed_at).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/orders/${order.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {pagination.total > pagination.per_page && (
          <div className="flex justify-center space-x-2">
            <Button
              variant="outline"
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
            >
              Previous
            </Button>
            
            <div className="flex items-center px-4 py-2 text-sm text-stone">
              Page {pagination.current_page} of {Math.ceil(pagination.total / pagination.per_page)}
            </div>
            
            <Button
              variant="outline"
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page >= Math.ceil(pagination.total / pagination.per_page)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
