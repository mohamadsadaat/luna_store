import { API_BASE_URL } from "@/config/api"

export interface OrderItem {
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

export interface Order {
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
  items?: OrderItem[]
  created_at: string
  updated_at: string
}

export interface OrdersResponse {
  data: Order[]
  links: {
    first: string
    last: string
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    total: number
    per_page: number
  }
}

export interface OrderFilters {
  search?: string
  status?: Order['status']
  per_page?: number
}

export async function getOrders(filters: OrderFilters = {}): Promise<OrdersResponse> {
  const token = localStorage.getItem('auth_token')
  
  if (!token) {
    throw new Error('Authentication required')
  }

  // Build query string
  const queryParams = new URLSearchParams()
  
  if (filters.search) {
    queryParams.append('search', filters.search)
  }
  
  if (filters.status) {
    queryParams.append('status', filters.status)
  }
  
  if (filters.per_page) {
    queryParams.append('per_page', filters.per_page.toString())
  }

  const queryString = queryParams.toString()
  const url = `${API_BASE_URL}/api/admin/orders${queryString ? `?${queryString}` : ''}`

  console.log('📦 Fetching orders:', url)

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `Failed to fetch orders: ${response.status}`)
    }

    const ordersResponse: OrdersResponse = await response.json()
    console.log('✅ Orders fetched successfully:', ordersResponse)
    
    return ordersResponse
  } catch (error) {
    console.error('❌ Failed to fetch orders:', error)
    throw error
  }
}

export async function getOrderDetails(orderId: number): Promise<Order> {
  const token = localStorage.getItem('auth_token')
  
  if (!token) {
    throw new Error('Authentication required')
  }

  console.log('📦 Fetching order details:', orderId)

  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `Failed to fetch order details: ${response.status}`)
    }

    const apiResponse = await response.json()
    const order: Order = apiResponse.data
    console.log('✅ Order details fetched successfully:', order)
    
    return order
  } catch (error) {
    console.error('❌ Failed to fetch order details:', error)
    throw error
  }
}

// Helper function to get status color
export function getOrderStatusColor(status: Order['status']): string {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'confirmed':
      return 'bg-blue-100 text-blue-800'
    case 'preparing':
      return 'bg-purple-100 text-purple-800'
    case 'shipped':
      return 'bg-indigo-100 text-indigo-800'
    case 'delivered':
      return 'bg-green-100 text-green-800'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

// Helper function to format date
export function formatOrderDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
