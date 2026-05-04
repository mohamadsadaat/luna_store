"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { 
  ShoppingCart, 
  Package, 
  Users, 
  TrendingUp, 
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  BarChart3,
  DollarSign,
  Truck
} from "lucide-react"
import { AddProductModal } from "@/components/admin/add-product-modal"
import { CategoryModal } from "@/components/admin/category-modal"
import { EditProductModal } from "@/components/admin/edit-product-modal"
import { OrderModal } from "@/components/admin/order-modal"
import { getOrders, Order, formatOrderDate } from "@/lib/orders-api"
import { API_BASE_URL } from "@/config/api"
import { formatAgeLabel } from "@/lib/age-label"
import { formatMoney } from "@/lib/money"

interface DashboardStats {
  totalRevenue: number
  totalOrders: number
  totalProducts: number
  totalCustomers: number
  pendingOrders: number
  lowStockItems: number
}

// Order interface is now imported from lib/orders-api

interface OrderStatistics {
  pending: number
  shipped: number
  delivered: number
  confirmed: number
  preparing: number
  cancelled: number
  total: number
}

interface Product {
  id: number
  name: string
  slug: string
  description: string
  status: 'draft' | 'active' | 'archived'
  base_price: number | null
  brand: string | null
  gender: 'boy' | 'girl' | 'unisex'
  is_featured: boolean
  category_id: number
  primary_image_url?: string | null
  category?: {
    id: number
    name: string
    slug: string
  }
  variants?: {
    id: number
    product_id: number
    age_label: string
    sku?: string | null
    price?: number
    compare_price?: number | null
    cost?: number
    weight?: number
    quantity_on_hand: number
    quantity_reserved?: number
    available_quantity: number
    is_active: boolean
    image?: string
    images?: {
      id: number
      path: string
      url: string
      alt_text: string
      sort_order: number
      is_primary: boolean
    }[]
    created_at: string
    updated_at: string
  }[]
  images?: {
    id: number
    image_url: string
    alt_text: string
    sort_order: number
    is_primary: boolean
    is_general: boolean
    variant_id: number | null
  }[]
  created_at: string
  updated_at: string
}

interface OrderCountsSummary {
  active_orders_count: number
  delivered_orders_count: number
  cancelled_orders_count: number
  total_orders_count: number
}

interface ProductSalesVariant {
  id: number
  sku?: string | null
  age_label: string
  price?: string
  quantity_on_hand: number
  quantity_reserved?: number
  available_quantity: number
  total_sold: number
}

interface ProductSalesItem {
  id: number
  name: string
  slug: string
  base_price: string
  brand: string | null
  gender: string | null
  status: string
  total_sold: number
  total_remaining: number
  variants_count: number
  variants: ProductSalesVariant[]
}

interface ProductSalesSummary {
  total_products: number
  total_variants: number
  total_items_sold: number
  total_items_remaining: number
}

const mockStats: DashboardStats = {
  totalRevenue: 45678,
  totalOrders: 234,
  totalProducts: 89,
  totalCustomers: 156,
  pendingOrders: 12,
  lowStockItems: 5
}

const mockOrders: Order[] = [
  {
    id: 1,
    order_number: "LL-2024-001",
    customer_name: "Sarah Johnson",
    customer_phone: "+1234567890",
    customer_address: "123 Main St",
    city: "New York",
    notes: null,
    status: "pending",
    subtotal: "156.00",
    shipping_fee: "0.00",
    total: "156.00",
    placed_at: "2024-01-15",
    items_count: 3,
    items: [
      {
        id: 1,
        product: { id: 1, name: "Sample Product", slug: "sample-product" },
        variant: {
          id: 1,
          sku: "SAMPLE-M-BLUE",
          color_name: "Blue",
          size_name: "M",
          age_label: "Adult"
        },
        product_id: 1,
        variant_id: 1,
        product_name_snapshot: "Sample Product",
        variant_snapshot: "M Blue",
        sku_snapshot: "SAMPLE-M-BLUE",
        unit_price: "50.00",
        quantity: 3,
        line_total: "150.00",
        created_at: "2024-01-15"
      }
    ],
    created_at: "2024-01-15",
    updated_at: "2024-01-15"
  },
  {
    id: 2,
    order_number: "LL-2024-002",
    customer_name: "Michael Chen",
    customer_phone: "+1234567891",
    customer_address: "456 Oak Ave",
    city: "Los Angeles",
    notes: null,
    status: "confirmed",
    subtotal: "124.00",
    shipping_fee: "0.00",
    total: "124.00",
    placed_at: "2024-01-14",
    items_count: 2,
    items: [
      {
        id: 2,
        product: { id: 2, name: "Sample Product 2", slug: "sample-product-2" },
        variant: {
          id: 2,
          sku: "SAMPLE-L-RED",
          color_name: "Red",
          size_name: "L",
          age_label: "Adult"
        },
        product_id: 2,
        variant_id: 2,
        product_name_snapshot: "Sample Product 2",
        variant_snapshot: "L Red",
        sku_snapshot: "SAMPLE-L-RED",
        unit_price: "62.00",
        quantity: 2,
        line_total: "124.00",
        created_at: "2024-01-14"
      }
    ],
    created_at: "2024-01-14",
    updated_at: "2024-01-14"
  },
  {
    id: 3,
    order_number: "LL-2024-003",
    customer_name: "Emma Davis",
    customer_phone: "+1234567892",
    customer_address: "789 Pine Rd",
    city: "Chicago",
    notes: null,
    status: "shipped",
    subtotal: "289.00",
    shipping_fee: "0.00",
    total: "289.00",
    placed_at: "2024-01-13",
    items_count: 5,
    items: [
      {
        id: 3,
        product: { id: 3, name: "Sample Product 3", slug: "sample-product-3" },
        variant: {
          id: 3,
          sku: "SAMPLE-S-GREEN",
          color_name: "Green",
          size_name: "S",
          age_label: "Adult"
        },
        product_id: 3,
        variant_id: 3,
        product_name_snapshot: "Sample Product 3",
        variant_snapshot: "S Green",
        sku_snapshot: "SAMPLE-S-GREEN",
        unit_price: "57.80",
        quantity: 5,
        line_total: "289.00",
        created_at: "2024-01-13"
      }
    ],
    created_at: "2024-01-13",
    updated_at: "2024-01-13"
  },
  {
    id: 4,
    order_number: "LL-2024-004",
    customer_name: "James Wilson",
    customer_phone: "+1234567893",
    customer_address: "321 Elm St",
    city: "Houston",
    notes: null,
    status: "delivered",
    subtotal: "89.00",
    shipping_fee: "0.00",
    total: "89.00",
    placed_at: "2024-01-12",
    items_count: 1,
    items: [
      {
        id: 4,
        product: { id: 4, name: "Sample Product 4", slug: "sample-product-4" },
        variant: {
          id: 4,
          sku: "SAMPLE-XL-BLACK",
          color_name: "Black",
          size_name: "XL",
          age_label: "Adult"
        },
        product_id: 4,
        variant_id: 4,
        product_name_snapshot: "Sample Product 4",
        variant_snapshot: "XL Black",
        sku_snapshot: "SAMPLE-XL-BLACK",
        unit_price: "89.00",
        quantity: 1,
        line_total: "89.00",
        created_at: "2024-01-12"
      }
    ],
    created_at: "2024-01-12",
    updated_at: "2024-01-12"
  }
]

const fallbackOrderCounts: OrderCountsSummary = {
  active_orders_count: mockOrders.filter((order) => order.status !== "delivered" && order.status !== "cancelled").length,
  delivered_orders_count: mockOrders.filter((order) => order.status === "delivered").length,
  cancelled_orders_count: mockOrders.filter((order) => order.status === "cancelled").length,
  total_orders_count: mockOrders.length,
}

const fallbackSalesSummary: ProductSalesSummary = {
  total_products: 0,
  total_variants: 0,
  total_items_sold: 0,
  total_items_remaining: 0,
}

export default function AdminDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false)
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [categoriesError, setCategoriesError] = useState("")
  const [categorySearch, setCategorySearch] = useState("")
  const [categoriesPagination, setCategoriesPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  })

  // Products state
  const [products, setProducts] = useState<Product[]>([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState("")
  const [productSearch, setProductSearch] = useState("")
  const [productStatusFilter, setProductStatusFilter] = useState("")
  const [productCategoryFilter, setProductCategoryFilter] = useState("")
  const [productsPagination, setProductsPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  })

  // Delete product state
  const [deletingProduct, setDeletingProduct] = useState<any>(null)
  const [showDeleteProductConfirm, setShowDeleteProductConfirm] = useState(false)

  // Order modal state
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
  const [orderCounts, setOrderCounts] = useState<OrderCountsSummary>(fallbackOrderCounts)
  const [salesProducts, setSalesProducts] = useState<ProductSalesItem[]>([])
  const [salesSummary, setSalesSummary] = useState<ProductSalesSummary>(fallbackSalesSummary)
  const [salesLoading, setSalesLoading] = useState(false)
  const [salesError, setSalesError] = useState("")

  // Product details modal state
  const [isProductDetailsModalOpen, setIsProductDetailsModalOpen] = useState(false)
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<any>(null)

  // Order statistics state
  const [orderStatistics, setOrderStatistics] = useState<OrderStatistics>({
    pending: 0,
    shipped: 0,
    delivered: 0,
    confirmed: 0,
    preparing: 0,
    cancelled: 0,
    total: 0
  })
  const [orderStatsLoading, setOrderStatsLoading] = useState(false)
  const [orderStatsError, setOrderStatsError] = useState("")

  // Real orders state for overview section
  const [recentOrdersData, setRecentOrdersData] = useState<Order[]>([])
  const [recentOrdersLoading, setRecentOrdersLoading] = useState(false)
  const [recentOrdersError, setRecentOrdersError] = useState("")

  // Revenue state
  const [revenueData, setRevenueData] = useState<{
    last_week: string
    last_month: string
    total: string
  }>({
    last_week: "0.00 SAR",
    last_month: "0.00 SAR", 
    total: "0.00 SAR"
  })
  const [revenueLoading, setRevenueLoading] = useState(false)
  const [revenueError, setRevenueError] = useState("")

  const fetchCategories = useCallback(async (search = "", page = 1) => {
    setCategoriesLoading(true)
    setCategoriesError("")
    
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setCategoriesError("يرجى تسجيل الدخول للمتابعة")
        return
      }

      const searchParams = new URLSearchParams({
        per_page: '10',
        page: page.toString()
      })
      
      if (search.trim()) {
        searchParams.append('search', search.trim())
      }

      console.log('🔍 Fetching categories:', searchParams.toString())

      const response = await fetch(`${API_BASE_URL}/api/admin/categories?${searchParams}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('📋 Categories received:', data)

      setCategories(data.data || [])
      setCategoriesPagination({
        current_page: data.meta?.current_page || 1,
        last_page: data.meta?.last_page || 1,
        per_page: data.meta?.per_page || 10,
        total: data.meta?.total || 0
      })
    } catch (error) {
      console.error('Error fetching categories:', error)
      setCategoriesError("تعذر تحميل التصنيفات. حاول مرة أخرى.")
    } finally {
      setCategoriesLoading(false)
    }
  }, [])

  const deleteCategory = async (categoryId: number, categoryName: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${categoryName}"؟ لا يمكن التراجع عن هذه العملية.`)) {
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        alert('يرجى تسجيل الدخول للمتابعة')
        return
      }

      console.log('🗑️ Deleting category:', categoryName)

      const response = await fetch(`${API_BASE_URL}/api/admin/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Delete error response:', errorText)
        
        try {
          const errorData = JSON.parse(errorText)
          if (errorData.message) {
            alert(`تعذر حذف التصنيف: ${errorData.message}`)
          } else {
            alert(`تعذر حذف التصنيف: خطأ من الخادم ${response.status}`)
          }
        } catch {
          alert(`تعذر حذف التصنيف: خطأ من الخادم ${response.status}`)
        }
        return
      }

      const data = await response.json()
      console.log('✅ Category deleted successfully:', data)

      if (data.message) {
        alert('تم حذف التصنيف بنجاح!')
        // Refresh categories list
        fetchCategories(categorySearch, categoriesPagination.current_page)
        // Dispatch event for any other components listening
        window.dispatchEvent(new CustomEvent('categoryDeleted'))
      } else {
        alert('تم حذف التصنيف بنجاح!')
        fetchCategories(categorySearch, categoriesPagination.current_page)
      }
    } catch (error) {
      console.error('Delete category error:', error)
      alert('تعذر حذف التصنيف. تحقق من الاتصال وحاول مرة أخرى.')
    }
  }

  const fetchRecentOrders = useCallback(async () => {
    setRecentOrdersLoading(true)
    setRecentOrdersError("")
    
    try {
      // Fetch recent orders for overview section (limit to 4 most recent)
      const response = await getOrders({ per_page: 4 })
      const orders = response.data
      
      setRecentOrdersData(orders)
      console.log('✅ Recent orders fetched successfully:', orders)
    } catch (error) {
      console.error('❌ Error fetching recent orders:', error)
      setRecentOrdersError(error instanceof Error ? error.message : 'تعذر تحميل الطلبات الأخيرة')
    } finally {
      setRecentOrdersLoading(false)
    }
  }, [])

  const fetchOrderStatistics = useCallback(async () => {
    setOrderStatsLoading(true)
    setOrderStatsError("")
    
    try {
      // Fetch all orders without filters to get accurate statistics
      const response = await getOrders({ per_page: 1000 }) // Get all orders
      const orders = response.data
      
      // Calculate statistics
      const stats: OrderStatistics = {
        pending: 0,
        shipped: 0,
        delivered: 0,
        confirmed: 0,
        preparing: 0,
        cancelled: 0,
        total: orders.length
      }
      
      orders.forEach(order => {
        stats[order.status]++
      })
      
      setOrderStatistics(stats)
      console.log('✅ Order statistics calculated:', stats)
    } catch (error) {
      console.error('❌ Error fetching order statistics:', error)
      setOrderStatsError(error instanceof Error ? error.message : 'تعذر تحميل إحصائيات الطلبات')
    } finally {
      setOrderStatsLoading(false)
    }
  }, [])

  const fetchRevenue = useCallback(async () => {
    setRevenueLoading(true)
    setRevenueError("")
    
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('يرجى تسجيل الدخول للمتابعة')
      }

      console.log('💰 Fetching revenue from backend API...')
      console.log('🔑 Token exists:', !!token)
      console.log('🌐 API URL:', `${API_BASE_URL}/api/admin/sales/revenue`)
      
      const response = await fetch(`${API_BASE_URL}/api/admin/sales/revenue`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('📡 Response status:', response.status)
      console.log('📡 Response ok:', response.ok)

      if (!response.ok) {
        const errorText = await response.text()
        console.log('❌ Error response:', errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('💰 Revenue data received:', data)
      console.log('💰 Data structure:', {
        last_week: data.data?.last_week,
        last_month: data.data?.last_month,
        total: data.data?.total
      })
      
      // Helper function to remove .00 from formatted currency
      const cleanFormattedCurrency = (formatted: string) => {
        return formatted.replace(/\.00(?=\s)/g, '')
      }
      
      setRevenueData({
        last_week: cleanFormattedCurrency(data.data?.last_week?.formatted || "0 SAR"),
        last_month: cleanFormattedCurrency(data.data?.last_month?.formatted || "0 SAR"),
        total: cleanFormattedCurrency(data.data?.total?.formatted || "0 SAR")
      })

      console.log('✅ Revenue data set successfully')
    } catch (error) {
      console.error('❌ Error fetching revenue:', error)
      setRevenueError(error instanceof Error ? error.message : 'تعذر تحميل الإيرادات')
    } finally {
      setRevenueLoading(false)
      console.log('🏁 Revenue fetch completed, loading:', false)
    }
  }, [])

  const fetchProductVariants = async (productId: number) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) return []

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${productId}/variants?include_inactive=true`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        console.error(`❌ Failed to fetch variants for product ${productId}:`, response.status)
        return []
      }

      const data = await response.json()
      return data.data || []
    } catch (error) {
      console.error(`❌ Error fetching variants for product ${productId}:`, error)
      return []
    }
  }

  const fetchProducts = useCallback(async (search = "", status = "", categoryId = "", page = 1) => {
    setProductsLoading(true)
    setProductsError("")
    
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setProductsError("يرجى تسجيل الدخول للمتابعة")
        return
      }

      const searchParams = new URLSearchParams({
        per_page: productsPagination.per_page.toString(),
        page: page.toString(),
        status: status.trim(),
        include: 'images' // Include product images
      })
      
      if (search.trim()) {
        searchParams.append('search', search.trim())
      }
      
      if (status.trim()) {
        searchParams.append('status', status.trim())
      }
      
      if (categoryId.trim()) {
        searchParams.append('category_id', categoryId.trim())
      }

      console.log('🔍 Fetching products:', searchParams.toString())

      const response = await fetch(`${API_BASE_URL}/api/admin/products?${searchParams}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('✅ Products fetched successfully:', data)

      const products = data.data || []
      
      // Fetch variants for each product
      const productsWithVariants = await Promise.all(
        products.map(async (product: any) => {
          const variants = await fetchProductVariants(product.id)
          return { ...product, variants }
        })
      )

      setProducts(productsWithVariants)
      setProductsPagination({
        current_page: data.meta?.current_page || 1,
        last_page: data.meta?.last_page || 1,
        per_page: data.meta?.per_page || 10,
        total: data.meta?.total || 0
      })

    } catch (error) {
      console.error('❌ Error fetching products:', error)
      setProductsError('تعذر تحميل المنتجات. حاول مرة أخرى.')
    } finally {
      setProductsLoading(false)
    }
  }, [])

  const handleEditProduct = (product: any) => {
    console.log('📝 Editing product:', product)
    setEditingProduct(product)
    setIsEditProductModalOpen(true)
  }

  const handleViewProductDetails = async (product: any) => {
    console.log('Product details:', product)
    
    // Use the correct admin API endpoint that returns variants with images
    try {
      const token = localStorage.getItem('auth_token')
      if (token) {
        console.log('Fetching product with variants from admin API:', product.id)
        const productResponse = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/with-variants`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        })
        
        if (productResponse.ok) {
          const productData = await productResponse.json()
          console.log('Admin API with-variants data:', productData)
          
          // Update product with complete data from admin API
          const updatedProduct = {
            ...product,
            ...productData.product,
            variants: productData.product.variants || []
          }
          
          console.log('Updated product with variants and images:', updatedProduct)
          console.log('Variants from admin API:', updatedProduct.variants)
          
          if (updatedProduct.variants && updatedProduct.variants.length > 0) {
            console.log('First variant from admin API:', updatedProduct.variants[0])
            console.log('First variant image fields from admin API:', {
              image: updatedProduct.variants[0].image,
              images: updatedProduct.variants[0].images,
              image_url: updatedProduct.variants[0].image_url,
              primary_image: updatedProduct.variants[0].primary_image,
              primary_image_url: updatedProduct.variants[0].primary_image_url
            })
            
            // Test the image URL directly
            const variantImage = updatedProduct.variants[0].image || 
                              (updatedProduct.variants[0].images && updatedProduct.variants[0].images.length > 0 ? 
                                updatedProduct.variants[0].images[0].url : null)
            console.log('TEST: Variant image URL:', variantImage)
            
            if (variantImage) {
              console.log('TEST: Image URL exists, should display')
            } else {
              console.log('TEST: No image URL found, will use fallback')
            }
          }
          
          setSelectedProductForDetails(updatedProduct)
          setIsProductDetailsModalOpen(true)
        } else {
          console.log('Failed to fetch from admin with-variants API:', productResponse.status)
          // Fallback to original product data
          setSelectedProductForDetails(product)
          setIsProductDetailsModalOpen(true)
        }
      } else {
        console.log('No token found, using original product data')
        setSelectedProductForDetails(product)
        setIsProductDetailsModalOpen(true)
      }
    } catch (error) {
      console.log('Error fetching from admin with-variants API:', error)
      // Fallback to original product data
      setSelectedProductForDetails(product)
      setIsProductDetailsModalOpen(true)
    }
  }

  const handleProductUpdated = (updatedProduct: any) => {
    console.log('✅ Product updated:', updatedProduct)
    // Here you could update the products list if needed
    // For now, we'll just show a success message
    alert('تم تحديث المنتج بنجاح!')
  }

  const reactivateProduct = async (product: any) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('لم يتم العثور على رمز تسجيل الدخول')
      }

      console.log('🔄 Reactivating product:', product.id)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'active'
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to reactivate product:', response.status, errorText)
        throw new Error(`Failed to reactivate product: ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      console.log('✅ Product reactivated successfully:', result)
      
      // Refresh products list
      fetchProducts(productSearch, productStatusFilter, productCategoryFilter, productsPagination.current_page)
      
      // Show success message
      alert('تمت إعادة تفعيل المنتج بنجاح!')

    } catch (error) {
      console.error('Error reactivating product:', error)
      alert(`تعذر إعادة تفعيل المنتج: ${error}`)
    }
  }

  const startDeleteProduct = (product: any) => {
    setDeletingProduct(product)
    setShowDeleteProductConfirm(true)
  }

  const confirmDeleteProduct = async () => {
    if (!deletingProduct) return

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('لم يتم العثور على رمز تسجيل الدخول')
      }

      console.log('📦 Archiving product:', deletingProduct.id)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${deletingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'archived'
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to archive product:', response.status, errorText)
        throw new Error(`Failed to archive product: ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      console.log('✅ Product archived successfully:', result)
      
      // Close dialog
      setShowDeleteProductConfirm(false)
      setDeletingProduct(null)
      
      // Refresh products list
      fetchProducts(productSearch, productStatusFilter, productCategoryFilter, productsPagination.current_page)
      
      // Show success message
      alert('تمت أرشفة المنتج بنجاح!')

    } catch (error) {
      console.error('Error archiving product:', error)
      alert(`تعذر أرشفة المنتج: ${error}`)
    }
  }

  const cancelDeleteProduct = () => {
    setShowDeleteProductConfirm(false)
    setDeletingProduct(null)
  }

  const createProductVariant = async (productId: number, variantData: any) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('لم يتم العثور على رمز تسجيل الدخول')
      }

      console.log('📤 Creating variant for product:', productId, variantData)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${productId}/variants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(variantData)
      })

      console.log('📥 Response status:', response.status, response.statusText)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to create variant:', errorText)
        
        try {
          const errorData = JSON.parse(errorText)
          console.error('❌ Parsed Error:', errorData)
          
          // Handle validation errors
          if (errorData.errors) {
            const newErrors: Record<string, string> = {}
            Object.keys(errorData.errors).forEach(key => {
              newErrors[key] = errorData.errors[key][0]
            })
            throw new Error(JSON.stringify(newErrors))
          }
        } catch {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const createdVariant = await response.json()
      console.log('✅ Variant created successfully:', createdVariant)

      return createdVariant
    } catch (error) {
      console.error('Error creating variant:', error)
      throw error
    }
  }

  const fetchOrderCounts = useCallback(async () => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/orders/active-count`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      setOrderCounts({
        active_orders_count: Number(data.active_orders_count ?? 0),
        delivered_orders_count: Number(data.delivered_orders_count ?? 0),
        cancelled_orders_count: Number(data.cancelled_orders_count ?? 0),
        total_orders_count: Number(data.total_orders_count ?? 0),
      })
    } catch (error) {
      console.error('Error fetching order counts:', error)
    }
  }, [])

  const fetchProductSales = useCallback(async () => {
    setSalesLoading(true)
    setSalesError("")

    try {
      const token = localStorage.getItem('auth_token')
      const headers: Record<string, string> = {
        'Accept': 'application/json',
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const response = await fetch(`${API_BASE_URL}/api/products/sales`, {
        method: 'GET',
        headers,
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      setSalesProducts(Array.isArray(data.data) ? data.data : [])
      setSalesSummary({
        total_products: Number(data.summary?.total_products ?? 0),
        total_variants: Number(data.summary?.total_variants ?? 0),
        total_items_sold: Number(data.summary?.total_items_sold ?? 0),
        total_items_remaining: Number(data.summary?.total_items_remaining ?? 0),
      })
    } catch (error) {
      console.error('Error fetching product sales:', error)
      setSalesError("تعذر تحميل المنتجات المباعة. حاول مرة أخرى.")
    } finally {
      setSalesLoading(false)
    }
  }, [])

  // Fetch categories on component mount for product filter
  useEffect(() => {
    fetchCategories("", 1)
  }, [])

  useEffect(() => {
    if (activeTab === 'categories') {
      fetchCategories(categorySearch, 1)
    } else if (activeTab === 'products') {
      fetchProducts(productSearch, productStatusFilter, productCategoryFilter, 1)
    }
  }, [activeTab, categorySearch, fetchCategories, productSearch, productStatusFilter, productCategoryFilter, fetchProducts])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === 'categories') {
        fetchCategories(categorySearch, 1)
      } else if (activeTab === 'products') {
        fetchProducts(productSearch, productStatusFilter, productCategoryFilter, 1)
      }
    }, 500)
    
    return () => clearTimeout(timer)
  }, [categorySearch, productSearch, productStatusFilter, productCategoryFilter, activeTab, fetchCategories, fetchProducts])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrderCounts()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchOrderCounts])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProductSales()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchProductSales])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrderStatistics()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchOrderStatistics])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecentOrders()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchRecentOrders])

  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('🚀 Starting revenue fetch...')
      fetchRevenue()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchRevenue])

  // Debug: Log revenue state changes
  useEffect(() => {
    console.log('📊 Revenue state updated:', {
      loading: revenueLoading,
      error: revenueError,
      data: revenueData
    })
  }, [revenueLoading, revenueError, revenueData])

  // Listen for category creation and update events
  useEffect(() => {
    const handleCategoryCreated = () => {
      if (activeTab === 'categories') {
        fetchCategories(categorySearch, 1)
      }
    }

    const handleCategoryUpdated = () => {
      if (activeTab === 'categories') {
        fetchCategories(categorySearch, 1)
      }
    }

    window.addEventListener('categoryCreated', handleCategoryCreated)
    window.addEventListener('categoryUpdated', handleCategoryUpdated)
    
    return () => {
      window.removeEventListener('categoryCreated', handleCategoryCreated)
      window.removeEventListener('categoryUpdated', handleCategoryUpdated)
    }
  }, [activeTab, categorySearch, fetchCategories])

  const statusLabels: Record<string, string> = {
    pending: "قيد الانتظار",
    processing: "قيد المعالجة",
    confirmed: "مؤكد",
    preparing: "قيد التحضير",
    shipped: "تم الشحن",
    delivered: "تم التسليم",
    cancelled: "ملغي",
    active: "نشط",
    inactive: "غير نشط",
    draft: "مسودة",
    archived: "مؤرشف",
    "out-of-stock": "غير متوفر",
  }

  const genderLabels: Record<string, string> = {
    boy: "أولاد",
    girl: "بنات",
    unisex: "للجنسين",
  }

  const translateStatus = (status?: string | null) => {
    if (!status) return "غير محدد"
    return statusLabels[status] || status
  }

  const translateGender = (gender?: string | null) => {
    if (!gender) return "غير متوفر"
    return genderLabels[gender] || gender
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "processing":
      case "confirmed":
      case "preparing":
        return "bg-blue-100 text-blue-800"
      case "shipped":
        return "bg-purple-100 text-purple-800"
      case "delivered":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "active":
        return "bg-green-100 text-green-800"
      case "draft":
        return "bg-yellow-100 text-yellow-800"
      case "inactive":
      case "archived":
        return "bg-gray-100 text-gray-800"
      case "out-of-stock":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatCurrency = (value: string | number | null | undefined) => {
    return formatMoney(value, { decimals: 0, fallback: "غير متوفر" })
  }

  // Helper function to normalize order data between mock and API formats
  const normalizeOrder = (order: any) => {
    // Check if this is an API order (has order_number) or mock order (has orderNumber)
    if (order.order_number) {
      // API order format
      return {
        ...order,
        orderNumber: order.order_number,
        customerName: order.customer_name,
        customerEmail: order.customer_phone || 'لا يوجد رقم هاتف',
        date: order.placed_at || order.created_at
      }
    } else {
      // Mock order format - return as is
      return {
        ...order,
        date: order.date || order.created_at
      }
    }
  }

  // Helper function to safely get items count
  const getItemsCount = (order: any) => {
    if (order.items_count) return order.items_count
    if (typeof order.items === 'number') return order.items
    if (Array.isArray(order.items)) return order.items.length
    return 0
  }

  const filteredOrders = mockOrders.filter(order => {
    const normalizedOrder = normalizeOrder(order)
    const matchesSearch = normalizedOrder.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         normalizedOrder.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         normalizedOrder.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Use real orders data from API for recent orders, fallback to mock if API fails
  const recentOrders = recentOrdersData.length > 0 ? recentOrdersData : filteredOrders.slice(0, 4)
  const totalOrdersCount = orderCounts.total_orders_count
  const otherOrdersCount = orderCounts.active_orders_count
  const shippedOrders = mockOrders.filter((order) => order.status === "shipped").length
  const deliveredOrders = orderCounts.delivered_orders_count
  const cancelledOrders = orderCounts.cancelled_orders_count

  const dashboardTabs = [
    { id: "overview", name: "نظرة عامة", hint: "المؤشرات", icon: TrendingUp },
    { id: "orders", name: "الطلبات", hint: "المتابعة", icon: ShoppingCart },
    { id: "products", name: "المنتجات", hint: "الكتالوج", icon: Package },
    { id: "categories", name: "التصنيفات", hint: "التنظيم", icon: Package },
    { id: "collections", name: "المجموعات", hint: "العروض", icon: Package },
    { id: "inventory", name: "إدارة المخزون", hint: "الكمية", icon: Package },
  ] as const

  const overviewStats = [
    {
      label: "الإيرادات",
      value: revenueLoading ? "..." : (revenueError ? "0 SAR" : revenueData.total),
      change: revenueLoading ? "..." : (revenueError ? "0%" : `+${revenueData.last_week}`),
      detail: revenueLoading ? "جاري تحميل الإيرادات..." : (revenueError ? "تعذر تحميل الإيرادات" : `${revenueData.last_month} مقارنة بالشهر الماضي`),
      icon: DollarSign,
      iconClassName: "bg-emerald-100 text-emerald-700",
      changeClassName: "text-emerald-600",
    },
    {
      label: "الطلبات",
      value: `${totalOrdersCount}`,
      detail: "الإجمالي حسب جميع حالات الطلب",
      icon: ShoppingCart,
      iconClassName: "bg-sky-100 text-sky-700",
      breakdown: [
        { label: "أخرى", value: otherOrdersCount },
        { label: "مكتملة", value: deliveredOrders },
        { label: "ملغية", value: cancelledOrders },
      ],
    },
    {
      label: "المنتجات",
      value: `${mockStats.totalProducts}`,
      change: `${mockStats.lowStockItems} منخفضة`,
      detail: "حالة الكتالوج مستقرة",
      icon: Package,
      iconClassName: "bg-amber-100 text-amber-700",
      changeClassName: "text-amber-600",
    },
  ] as const

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <section className="rounded-[32px] border border-border bg-gradient-to-br from-warm-white via-cream to-soft-beige/20 p-5 shadow-[0_24px_80px_rgba(61,61,61,0.08)] sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={() => setIsAddProductModalOpen(true)}
              className="h-11 rounded-full bg-charcoal px-6 text-sm font-medium text-warm-white hover:bg-charcoal/90"
            >
              <Plus className="mr-2 h-4 w-4" />
              إضافة منتج
            </Button>
            <Link href="/admin/orders" className="sm:inline-flex">
              <Button
                variant="outline"
                className="h-11 w-full rounded-full border-soft-beige/50 bg-warm-white/80 px-6 text-sm font-medium text-charcoal hover:bg-soft-beige/10 sm:w-auto"
              >
                <Truck className="mr-2 h-4 w-4" />
                فتح لوحة الطلبات
              </Button>
            </Link>
          </div>
        </section>

        <div className="rounded-[28px] border border-border bg-warm-white/80 p-2 shadow-[0_18px_50px_rgba(61,61,61,0.06)] backdrop-blur-md">
          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:flex xl:flex-wrap">
            {dashboardTabs.map((tab) => {
              const Icon = tab.icon

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === 'inventory') {
                      router.push('/admin/inventory')
                    } else if (tab.id === 'collections') {
                      router.push('/admin/collections')
                    } else {
                      setActiveTab(tab.id)
                    }
                  }}
                  className={`flex min-w-0 items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all ${
                    activeTab === tab.id
                      ? "bg-charcoal text-warm-white shadow-[0_14px_30px_rgba(61,61,61,0.18)]"
                      : "bg-transparent text-stone hover:bg-soft-beige/12 hover:text-charcoal"
                  }`}
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                    activeTab === tab.id ? "bg-white/14 text-warm-white" : "bg-soft-beige/18 text-charcoal"
                  }`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{tab.name}</p>
                    <p className={`truncate text-xs ${activeTab === tab.id ? "text-warm-white/70" : "text-stone"}`}>
                      {tab.hint}
                    </p>
                  </div>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {overviewStats.map((stat) => {
                const Icon = stat.icon

                // Special layout for revenue card
                if (stat.label === "الإيرادات") {
                  return (
                    <div key={stat.label} className="rounded-3xl border border-border bg-warm-white p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-stone">{stat.label}</p>
                          <p className="mt-3 text-3xl font-semibold tracking-tight text-charcoal">{stat.value}</p>
                        </div>
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.iconClassName}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                      
                      {/* Revenue breakdown below total */}
                      <div className="mt-5 space-y-3">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-xs font-medium uppercase tracking-[0.16em] text-stone">الأسبوع الماضي</span>
                          <span className={`font-semibold ${stat.changeClassName}`}>{stat.change}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-xs font-medium uppercase tracking-[0.16em] text-stone">الشهر الماضي</span>
                          <span className="text-right text-xs text-stone">{stat.detail}</span>
                        </div>
                      </div>
                    </div>
                  )
                }

                // Regular layout for other cards
                return (
                  <div key={stat.label} className="rounded-3xl border border-border bg-warm-white p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-stone">{stat.label}</p>
                        <p className="mt-3 text-3xl font-semibold tracking-tight text-charcoal">{stat.value}</p>
                        {"breakdown" in stat && (
                          <p className="mt-1 text-xs text-stone">{stat.detail}</p>
                        )}
                      </div>
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.iconClassName}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    {"breakdown" in stat ? (
                      <div className="mt-5 grid grid-cols-3 gap-2">
                        {stat.breakdown.map((item) => (
                          <div key={item.label} className="rounded-2xl bg-cream/60 px-3 py-2">
                            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
                              {item.label}
                            </p>
                            <p className="mt-1 text-lg font-semibold text-charcoal">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
                        <span className={`font-semibold ${stat.changeClassName}`}>{stat.change}</span>
                        <span className="text-right text-xs text-stone">{stat.detail}</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-border bg-warm-white p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">العمليات</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal">الطلبات الأخيرة</h3>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => setIsOrderModalOpen(true)}
                      className="rounded-full bg-charcoal px-4 text-warm-white hover:bg-charcoal/90"
                    >
                      إنشاء طلب
                    </Button>
                    <Link href="/admin/orders" className="sm:inline-flex">
                      <Button variant="outline" size="sm" className="w-full rounded-full border-soft-beige/50 sm:w-auto">
                        عرض الكل
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="mt-6 space-y-3 md:hidden">
                  {recentOrdersLoading ? (
                    <div className="text-center py-8">
                      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-soft-beige" />
                      <p className="text-stone">جاري تحميل الطلبات الأخيرة...</p>
                    </div>
                  ) : recentOrdersError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
                      <p className="text-sm text-red-600">{recentOrdersError}</p>
                      <Button onClick={fetchRecentOrders} variant="outline" className="mt-3 rounded-full border-red-200 text-sm">
                        حاول مرة أخرى
                      </Button>
                    </div>
                  ) : recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-stone">لا توجد طلبات حديثة</p>
                    </div>
                  ) : (
                    recentOrders.map((order) => {
                      const normalizedOrder = normalizeOrder(order)
                      return (
                      <div key={order.id} className="rounded-2xl border border-border bg-cream/50 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-charcoal">{normalizedOrder.orderNumber}</p>
                            <p className="mt-1 text-sm text-stone">{normalizedOrder.customerName}</p>
                            <p className="text-xs text-stone">{normalizedOrder.customerEmail}</p>
                          </div>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(order.status)}`}>
                            {translateStatus(order.status)}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-sm font-medium text-charcoal">{formatCurrency(order.total)}</span>
                          <span className="text-xs text-stone">{formatOrderDate(normalizedOrder.date)}</span>
                        </div>
                      </div>
                      )
                    })
                  )}
                </div>

                <div className="mt-6 hidden overflow-x-auto md:block">
                  {recentOrdersLoading ? (
                    <div className="text-center py-8">
                      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-soft-beige" />
                      <p className="text-stone">جاري تحميل الطلبات الأخيرة...</p>
                    </div>
                  ) : recentOrdersError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
                      <p className="text-sm text-red-600">{recentOrdersError}</p>
                      <Button onClick={fetchRecentOrders} variant="outline" className="mt-3 rounded-full border-red-200 text-sm">
                        حاول مرة أخرى
                      </Button>
                    </div>
                  ) : recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-stone">لا توجد طلبات حديثة</p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="px-4 py-3 text-left text-sm font-medium text-stone">رقم الطلب</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-stone">العميل</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-stone">القطع</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-stone">الإجمالي</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-stone">الحالة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((order) => {
                          const normalizedOrder = normalizeOrder(order)
                          return (
                          <tr key={order.id} className="border-b border-border last:border-0">
                            <td className="px-4 py-4 text-sm font-medium text-charcoal">{normalizedOrder.orderNumber}</td>
                            <td className="px-4 py-4">
                              <div>
                                <p className="text-sm font-medium text-charcoal">{normalizedOrder.customerName}</p>
                                <p className="text-xs text-stone">{normalizedOrder.customerEmail}</p>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-sm text-charcoal">{getItemsCount(order)}</td>
                            <td className="px-4 py-4 text-sm text-charcoal">{formatCurrency(order.total)}</td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(order.status)}`}>
                                {translateStatus(order.status)}
                              </span>
                            </td>
                          </tr>
                        )})}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-warm-white p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">المبيعات</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal">المنتجات المباعة وتفاصيل الأعمار</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-stone">
                      بيانات مباشرة توضح القطع المباعة، الكمية المتبقية، وتفاصيل كل عمر.
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft-beige/15 text-charcoal">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                </div>

                {salesLoading ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-soft-beige" />
                    <p className="text-stone">جاري تحميل المنتجات المباعة...</p>
                  </div>
                ) : salesError ? (
                  <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="text-sm text-red-600">{salesError}</p>
                    <Button onClick={fetchProductSales} variant="outline" className="mt-4 rounded-full border-red-200">
                      حاول مرة أخرى
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <div className="rounded-2xl border border-border bg-cream/50 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone">عدد المنتجات</p>
                        <p className="mt-2 text-2xl font-semibold text-charcoal">{salesSummary.total_products}</p>
                      </div>
                      <div className="rounded-2xl border border-border bg-cream/50 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone">الأعمار</p>
                        <p className="mt-2 text-2xl font-semibold text-charcoal">{salesSummary.total_variants}</p>
                      </div>
                      <div className="rounded-2xl border border-border bg-cream/50 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone">القطع المباعة</p>
                        <p className="mt-2 text-2xl font-semibold text-charcoal">{salesSummary.total_items_sold}</p>
                      </div>
                      <div className="rounded-2xl border border-border bg-cream/50 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone">المتبقي</p>
                        <p className="mt-2 text-2xl font-semibold text-charcoal">{salesSummary.total_items_remaining}</p>
                      </div>
                    </div>

                    {salesProducts.length === 0 ? (
                      <div className="mt-6 rounded-3xl border border-border bg-cream/40 p-8 text-center">
                        <Package className="mx-auto mb-4 h-12 w-12 text-stone" />
                        <h4 className="text-lg font-semibold text-charcoal">لا توجد منتجات مباعة بعد</h4>
                        <p className="mt-2 text-sm text-stone">عند وصول أول مبيعات ستظهر هنا أرقام المنتجات وتفاصيل الأعمار.</p>
                      </div>
                    ) : (
                      <div className="mt-6 space-y-4">
                        {salesProducts.map((product) => (
                          <div key={product.id} className="rounded-3xl border border-border bg-cream/35 p-4 sm:p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-xl font-semibold tracking-tight text-charcoal">{product.name}</h4>
                                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${getStatusColor(product.status)}`}>
                                    {translateStatus(product.status)}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-stone">الرابط: {product.slug}</p>
                                <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone">
                                  <span className="rounded-full bg-white px-3 py-1">العلامة: {product.brand || "غير متوفر"}</span>
                                  <span className="rounded-full bg-white px-3 py-1">الجنس: {translateGender(product.gender)}</span>
                                  <span className="rounded-full bg-white px-3 py-1">السعر الأساسي: {formatCurrency(product.base_price)}</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <div className="rounded-2xl bg-white px-4 py-3">
                                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">مباع</p>
                                  <p className="mt-1 text-xl font-semibold text-charcoal">{product.total_sold}</p>
                                </div>
                                <div className="rounded-2xl bg-white px-4 py-3">
                                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">متبقي</p>
                                  <p className="mt-1 text-xl font-semibold text-charcoal">{product.total_remaining}</p>
                                </div>
                                <div className="rounded-2xl bg-white px-4 py-3">
                                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">الأعمار</p>
                                  <p className="mt-1 text-xl font-semibold text-charcoal">{product.variants_count}</p>
                                </div>
                                <div className="rounded-2xl bg-white px-4 py-3">
                                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">رقم المنتج</p>
                                  <p className="mt-1 text-xl font-semibold text-charcoal">{product.id}</p>
                                </div>
                              </div>
                            </div>

                            <div className="mt-5">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">الأعمار</p>
                                <span className="text-xs text-stone">{product.variants.length} عنصر</span>
                              </div>

                              <div className="mt-3 space-y-3">
                                {product.variants.map((variant) => (
                                  <div key={variant.id} className="rounded-2xl border border-border bg-white p-4">
                                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                                      <div>
                                        <h5 className="text-sm font-semibold text-charcoal">
                                          {formatAgeLabel(variant.age_label)}
                                        </h5>
                                        <p className="mt-1 text-xs text-stone">العمر: {formatAgeLabel(variant.age_label)}</p>
                                        <p className="mt-1 text-xs text-stone">SKU: {variant.sku}</p>
                                      </div>

                                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                                        <div className="rounded-2xl bg-cream/40 px-3 py-2">
                                          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">السعر</p>
                                          <p className="mt-1 text-sm font-semibold text-charcoal">{formatCurrency(product.base_price)}</p>
                                        </div>
                                        <div className="rounded-2xl bg-cream/40 px-3 py-2">
                                          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">المخزون</p>
                                          <p className="mt-1 text-sm font-semibold text-charcoal">{variant.quantity_on_hand}</p>
                                        </div>
                                        <div className="rounded-2xl bg-cream/40 px-3 py-2">
                                          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">محجوز</p>
                                          <p className="mt-1 text-sm font-semibold text-charcoal">{variant.quantity_reserved || 0}</p>
                                        </div>
                                        <div className="rounded-2xl bg-cream/40 px-3 py-2">
                                          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">متوفر</p>
                                          <p className="mt-1 text-sm font-semibold text-charcoal">{variant.available_quantity}</p>
                                        </div>
                                        <div className="rounded-2xl bg-cream/40 px-3 py-2">
                                          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">مباع</p>
                                          <p className="mt-1 text-sm font-semibold text-charcoal">{variant.total_sold}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-warm-white p-6 sm:p-8">
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">الطلبات</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-charcoal">استخدم لوحة الطلبات المخصصة لمتابعة الطلبات بالتفصيل.</h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-stone">
                    تحتوي صفحة الطلبات على فلاتر أوضح وأدوات لتحديث الحالات، وتعمل بشكل أفضل لمتابعة الطلبات من الهاتف أو الكمبيوتر.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Link href="/admin/orders" className="sm:inline-flex">
                      <Button className="h-11 w-full rounded-full bg-charcoal px-6 text-warm-white hover:bg-charcoal/90 sm:w-auto">
                        فتح لوحة الطلبات
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => setIsOrderModalOpen(true)}
                      className="h-11 rounded-full border-soft-beige/50 px-6"
                    >
                      إنشاء طلب
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  {orderStatsLoading ? (
                    <div className="col-span-3 flex items-center justify-center py-8">
                      <div className="w-6 h-6 border-2 border-soft-beige border-t-transparent rounded-full animate-spin mr-3"></div>
                      <span className="text-stone">جاري تحميل إحصائيات الطلبات...</span>
                    </div>
                  ) : orderStatsError ? (
                    <div className="col-span-3 text-center py-4">
                      <div className="text-red-600 text-sm mb-2">{orderStatsError}</div>
                      <Button onClick={fetchOrderStatistics} variant="outline" size="sm">
                        حاول مرة أخرى
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-2xl bg-cream/60 p-4">
                        <p className="text-sm font-medium text-stone">قيد الانتظار</p>
                        <p className="mt-2 text-3xl font-semibold text-charcoal">{orderStatistics.pending}</p>
                      </div>
                      <div className="rounded-2xl bg-cream/60 p-4">
                        <p className="text-sm font-medium text-stone">تم الشحن</p>
                        <p className="mt-2 text-3xl font-semibold text-charcoal">{orderStatistics.shipped}</p>
                      </div>
                      <div className="rounded-2xl bg-cream/60 p-4">
                        <p className="text-sm font-medium text-stone">تم التسليم</p>
                        <p className="mt-2 text-3xl font-semibold text-charcoal">{orderStatistics.delivered}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}


        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-warm-white p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">الكتالوج</p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal">إدارة المنتجات</h3>
                  <p className="mt-2 text-sm text-stone">
                    تم العثور على {productsPagination.total} منتج. يمكنك البحث والتصفية وإدارة المنتجات بسهولة.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href="/admin/inventory" className="sm:inline-flex">
                    <Button variant="outline" className="h-11 rounded-full border-soft-beige/50 px-6">
                      <Package className="h-4 w-4" />
                      فتح المخزون
                    </Button>
                  </Link>
                  <Button 
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="h-11 rounded-full bg-charcoal px-6 text-warm-white hover:bg-charcoal/90"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    إضافة منتج
                  </Button>
                </div>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="rounded-3xl border border-border bg-warm-white p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                  {/* Search */}
                  <div className="relative flex-1 sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone" />
                    <input
                      type="text"
                      placeholder="ابحث عن المنتجات..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                    />
                  </div>
                  
                  {/* Status Filter */}
                  <select
                    value={productStatusFilter}
                    onChange={(e) => setProductStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                  >
                    <option value="">كل الحالات</option>
                    <option value="draft">مسودة</option>
                    <option value="active">نشط</option>
                    <option value="archived">مؤرشف</option>
                  </select>

                  {/* Category Filter */}
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                  >
                    <option value="">كل التصنيفات</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Products List */}
            <div className="rounded-3xl border border-border bg-warm-white">
              {productsLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soft-beige mx-auto mb-4"></div>
                  <p className="text-stone">جاري تحميل المنتجات...</p>
                </div>
              ) : productsError ? (
                <div className="p-8 text-center">
                  <p className="text-red-500 mb-4">{productsError}</p>
                  <Button onClick={() => fetchProducts(productSearch, productStatusFilter, productCategoryFilter, 1)}>
                    حاول مرة أخرى
                  </Button>
                </div>
              ) : products.length === 0 ? (
                <div className="p-8 text-center">
                  <Package className="h-16 w-16 text-stone mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-charcoal mb-2">
                    {productSearch || productStatusFilter || productCategoryFilter ? 'لا توجد منتجات مطابقة' : 'لا توجد منتجات بعد'}
                  </h3>
                  <p className="text-stone mb-6">
                    {productSearch || productStatusFilter || productCategoryFilter
                      ? 'جرّب تعديل البحث أو الفلاتر'
                      : 'أنشئ أول منتج للبدء'
                    }
                  </p>
                  {!productSearch && !productStatusFilter && !productCategoryFilter && (
                    <Button 
                      onClick={() => setIsAddProductModalOpen(true)}
                      className="bg-soft-beige text-charcoal hover:bg-stone"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      إنشاء أول منتج
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                    <table className="w-full min-w-[800px]">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone">المنتج</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone hidden sm:table-cell">التصنيف</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone">السعر</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone hidden md:table-cell">الجنس</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone hidden lg:table-cell">الأعمار</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone">الحالة</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone hidden sm:table-cell">آخر تحديث</th>
                          <th className="text-left py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-stone">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map(product => (
                          <tr key={product.id} className="border-b border-border">
                            <td className="py-3 px-2 sm:px-4">
                              <div className="flex items-center space-x-2 sm:space-x-3">
                                {product.primary_image_url ? (
                                  <img
                                    src={product.primary_image_url}
                                    alt={product.name}
                                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover"
                                    onError={(e) => {
                                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjdmN2Y3Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTkiIGZvbnQtc2l6ZT0iMTAiPk5vIEltZzwvdGV4dD4KPC9zdmc+'
                                    }}
                                  />
                                ) : product.images && product.images.length > 0 ? (
                                  <img
                                    src={product.images.find((img: any) => img.is_primary)?.image_url || product.images[0].image_url}
                                    alt={product.name}
                                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover"
                                    onError={(e) => {
                                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjdmN2Y3Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTkiIGZvbnQtc2l6ZT0iMTAiPk5vIEltZzwvdGV4dD4KPC9zdmc+'
                                    }}
                                  />
                                ) : (
                                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <Package className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-sm text-charcoal font-medium truncate">{product.name}</p>
                                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2">
                                    {product.is_featured && (
                                      <span className="text-xs text-amber-600">مميز</span>
                                    )}
                                    <span className="text-xs text-stone hidden sm:inline">{product.category?.name || 'غير متوفر'}</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-stone hidden sm:table-cell">
                              {product.category?.name || 'غير متوفر'}
                            </td>
                            <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-charcoal">
                              {product.base_price ? formatCurrency(product.base_price) : 'غير متوفر'}
                            </td>
                            <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-stone capitalize hidden md:table-cell">
                              {translateGender(product.gender)}
                            </td>
                            <td className="py-3 px-2 sm:px-4 hidden lg:table-cell">
                              <div className="space-y-1">
                                {product.variants && product.variants.length > 0 ? (
                                  <>
                                    {product.variants.slice(0, 2).map((variant, idx) => (
                                      <div key={idx} className="text-xs">
                                        <span className="text-stone">{formatAgeLabel(variant.age_label)}</span>
                                        <span className={`ml-2 ${
                                          variant.available_quantity === 0 
                                            ? 'text-red-600' : 
                                            variant.available_quantity < 3 
                                            ? 'text-yellow-600' : 'text-green-600'
                                        }`}>
                                          ({variant.available_quantity})
                                        </span>
                                      </div>
                                    ))}
                                    {product.variants.length > 2 && (
                                      <div className="text-xs text-stone">+{product.variants.length - 2} أكثر</div>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-xs text-stone">لا توجد أعمار</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-2 sm:px-4">
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                product.status === 'active' 
                                  ? 'bg-green-100 text-green-800' 
                                  : product.status === 'draft'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {translateStatus(product.status)}
                              </span>
                            </td>
                            <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-stone hidden sm:table-cell">
                              {new Date(product.updated_at).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-2 sm:px-4">
                              <div className="flex space-x-1 sm:space-x-2">
                                <Button variant="ghost" size="icon" onClick={() => handleViewProductDetails(product)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleEditProduct(product)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                {product.status === 'archived' ? (
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => reactivateProduct(product)}
                                    className="text-green-600 hover:text-green-700"
                                  >
                                    <Package className="h-4 w-4" />
                                  </Button>
                                ) : (
                                  <Button variant="ghost" size="icon" onClick={() => startDeleteProduct(product)}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {productsPagination.last_page > 1 && (
                    <div className="flex justify-center items-center space-x-2 p-4 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={productsPagination.current_page === 1}
                        onClick={() => fetchProducts(productSearch, productStatusFilter, productCategoryFilter, productsPagination.current_page - 1)}
                      >
                        السابق
                      </Button>
                      <span className="text-sm text-stone">
                        الصفحة {productsPagination.current_page} من {productsPagination.last_page}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={productsPagination.current_page === productsPagination.last_page}
                        onClick={() => fetchProducts(productSearch, productStatusFilter, productCategoryFilter, productsPagination.current_page + 1)}
                      >
                        التالي
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === "categories" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-warm-white p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone">التنظيم</p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal">إدارة التصنيفات</h3>
                  <p className="mt-2 text-sm text-stone">
                    تم العثور على {categoriesPagination.total} تصنيف. تظهر البطاقات بشكل مناسب على الشاشات الصغيرة.
                  </p>
                </div>
                <Button 
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="h-11 rounded-full bg-charcoal px-6 text-warm-white hover:bg-charcoal/90"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  إنشاء تصنيف
                </Button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="rounded-3xl border border-border bg-warm-white p-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone" />
                <input
                  type="text"
                  placeholder="ابحث عن التصنيفات..."
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                />
              </div>
            </div>

            {/* Categories List */}
            <div className="rounded-3xl border border-border bg-warm-white">
              {categoriesLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soft-beige mx-auto mb-4"></div>
                  <p className="text-stone">جاري تحميل التصنيفات...</p>
                </div>
              ) : categoriesError ? (
                <div className="p-8 text-center">
                  <p className="text-red-500 mb-4">{categoriesError}</p>
                  <Button onClick={() => fetchCategories(categorySearch, 1)}>
                    حاول مرة أخرى
                  </Button>
                </div>
              ) : categories.length === 0 ? (
                <div className="p-8 text-center">
                  <Package className="h-16 w-16 text-stone mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-charcoal mb-2">
                    {categorySearch ? 'لا توجد تصنيفات مطابقة' : 'لا توجد تصنيفات بعد'}
                  </h3>
                  <p className="text-stone mb-6">
                    {categorySearch 
                      ? 'جرّب تعديل كلمات البحث'
                      : 'أنشئ أول تصنيف لتنظيم المنتجات'
                    }
                  </p>
                  {!categorySearch && (
                    <Button 
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="bg-soft-beige text-charcoal hover:bg-stone"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      إنشاء أول تصنيف
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                  {categories.map((category) => (
                    <div key={category.id} className="border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                      {/* Category Image */}
                      <div className="aspect-video bg-gray-100">
                        <img
                          src={category.image_url?.replace('http://127.0.0.1:8000', API_BASE_URL)}
                          alt={category.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.log('❌ Image failed to load:', category.image_url)
                            e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0Ij5JbWFnZSBOb3QgQXZhaWxhYmxlPC90ZXh0Pgo8L3N2Zz4='
                          }}
                          onLoad={() => {
                            console.log('✅ Image loaded successfully:', category.image_url)
                          }}
                        />
                      </div>
                      
                      {/* Category Details */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-charcoal capitalize">{category.name}</h4>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            category.is_active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {category.is_active ? 'نشط' : 'غير نشط'}
                          </span>
                        </div>
                        
                        <div className="space-y-1 text-sm text-stone">
                          <p>الرابط: {category.slug}</p>
                          <p>المنتجات: {category.products_count}</p>
                          <p>ترتيب العرض: {category.sort_order}</p>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-border flex justify-between items-center">
                          <span className="text-xs text-stone">
                            تم الإنشاء: {new Date(category.created_at).toLocaleDateString()}
                          </span>
                          <div className="flex space-x-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setEditingCategory(category)
                                setIsCategoryModalOpen(true)
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => deleteCategory(category.id, category.name)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pagination */}
            {categoriesPagination.last_page > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={categoriesPagination.current_page === 1}
                  onClick={() => fetchCategories(categorySearch, categoriesPagination.current_page - 1)}
                >
                  السابق
                </Button>
                <span className="text-sm text-stone">
                  الصفحة {categoriesPagination.current_page} من {categoriesPagination.last_page}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={categoriesPagination.current_page === categoriesPagination.last_page}
                  onClick={() => fetchCategories(categorySearch, categoriesPagination.current_page + 1)}
                >
                  التالي
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Collections Tab */}
        {activeTab === "collections" && (
          <div className="rounded-3xl border border-border bg-warm-white p-6 sm:p-8">
            <div className="mx-auto max-w-2xl py-8 text-center sm:py-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                <Package className="h-10 w-10" />
              </div>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight text-charcoal">إدارة المجموعات</h3>
              <p className="mt-3 text-sm leading-7 text-stone">
                نظّم المنتجات ضمن مجموعات لتسهيل العرض والتسويق، واجمع المنتجات المتشابهة في مكان واحد.
              </p>
              <Button 
                onClick={() => window.open('/admin/collections', '_blank')}
                className="mt-6 rounded-full border-soft-beige/50 px-6"
              >
                إدارة المجموعات
              </Button>
            </div>
          </div>
        )}

        {activeTab === "customers" && (
          <div className="rounded-3xl border border-border bg-warm-white p-6 sm:p-8">
            <div className="mx-auto max-w-2xl py-8 text-center sm:py-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Users className="h-10 w-10" />
              </div>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight text-charcoal">إدارة العملاء</h3>
              <p className="mt-3 text-sm leading-7 text-stone">
                عرض وإدارة بيانات العملاء وسجل الطلبات وتفاصيل الحساب. ستتوفر أدوات إدارة العملاء قريباً.
              </p>
              <div className="mt-6 text-sm text-stone">
                ميزات إدارة العملاء قادمة قريباً...
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Add Product Modal */}
      <AddProductModal 
        isOpen={isAddProductModalOpen}
        onClose={() => setIsAddProductModalOpen(false)}
      />

      {/* Category Modal */}
      <CategoryModal 
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false)
          setEditingCategory(null)
        }}
        category={editingCategory}
      />

      {/* Edit Product Modal */}
      <EditProductModal 
        isOpen={isEditProductModalOpen}
        onClose={() => {
          setIsEditProductModalOpen(false)
          setEditingProduct(null)
        }}
        product={editingProduct}
        onUpdate={handleProductUpdated}
      />

      {/* Archive Product Confirmation Dialog */}
      {showDeleteProductConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              أرشفة المنتج
            </h3>
            <p className="text-gray-600 mb-6">
              هل أنت متأكد من أرشفة "{deletingProduct?.name}"؟ سيتم وضع المنتج كمنتج مؤرشف ولن يظهر للعملاء.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={cancelDeleteProduct}
              >
                إلغاء
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeleteProduct}
              >
                أرشفة
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Order Modal */}
      <OrderModal 
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        onOrderCreated={(order) => {
          console.log('Order created:', order)
          fetchOrderCounts()
          fetchProductSales()
        }}
      />

      {/* Product Details Modal */}
      {isProductDetailsModalOpen && selectedProductForDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto m-2 sm:m-0">
            <div className="p-4 sm:p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-4 sm:mb-6">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2 truncate">{selectedProductForDetails.name}</h2>
                  <p className="text-xs sm:text-sm text-gray-600">SKU: {selectedProductForDetails.variants?.[0]?.sku || 'غير متوفر'}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsProductDetailsModalOpen(false)}
                  className="ml-2 flex-shrink-0"
                >
                  ×
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
                {/* Product Image */}
                <div>
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    {selectedProductForDetails.primary_image_url ? (
                      <img
                        src={selectedProductForDetails.primary_image_url}
                        alt={selectedProductForDetails.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                        }}
                      />
                    ) : selectedProductForDetails.images && selectedProductForDetails.images.length > 0 ? (
                      <img
                        src={selectedProductForDetails.images.find((img: any) => img.is_primary)?.image_url || selectedProductForDetails.images[0].image_url}
                        alt={selectedProductForDetails.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-16 w-16 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Product Details */}
                <div className="space-y-6">
                  {/* Basic Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">معلومات المنتج</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">العلامة:</span>
                        <span className="font-medium">{selectedProductForDetails.brand || 'غير متوفر'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">التصنيف:</span>
                        <span className="font-medium">{selectedProductForDetails.category?.name || 'غير متوفر'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الجنس:</span>
                        <span className="font-medium">{translateGender(selectedProductForDetails.gender)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الحالة:</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          selectedProductForDetails.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : selectedProductForDetails.status === 'draft'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {translateStatus(selectedProductForDetails.status)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">مميز:</span>
                        <span className="font-medium">{selectedProductForDetails.is_featured ? 'نعم' : 'لا'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {selectedProductForDetails.description && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">الوصف</h3>
                      <p className="text-gray-600 whitespace-pre-wrap">{selectedProductForDetails.description}</p>
                    </div>
                  )}

                  {/* Variants */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">الأعمار ({selectedProductForDetails.variants?.length || 0})</h3>
                    {selectedProductForDetails.variants && selectedProductForDetails.variants.length > 0 ? (
                      <div className="space-y-3">
                        {selectedProductForDetails.variants.map((variant: any) => (
                          <div key={variant.id} className={`border rounded-lg p-3 ${variant.is_active ? 'border-gray-200 bg-white' : 'border-red-200 bg-red-50'}`}>
                            <div className="flex gap-3">
                              {/* Variant Image */}
                              <div className="flex-shrink-0">
                                {variant.image ? (
                                  <img
                                    src={variant.image}
                                    alt={`${selectedProductForDetails.name} - ${variant.age_label}`}
                                    className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                                  />
                                ) : variant.images && variant.images.length > 0 ? (
                                  <img
                                    src={variant.images.find((img: any) => img.is_primary)?.url || variant.images[0].url}
                                    alt={variant.images.find((img: any) => img.is_primary)?.alt_text || variant.images[0].alt_text || `${selectedProductForDetails.name} - ${variant.age_label}`}
                                    className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                                  />
                                ) : (
                                  <div className="w-16 h-16 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              
                              {/* Variant Details */}
                              <div className="flex-1">
                                <div className="flex justify-between items-start">
                                  <div className="flex items-center space-x-3">
                                    <div>
                                      <p className="font-medium text-gray-900">{formatAgeLabel(variant.age_label)}</p>
                                      <p className="text-sm text-gray-600">العمر: {formatAgeLabel(variant.age_label)}</p>
                                      <p className="text-sm text-gray-600">SKU: {variant.sku}</p>
                                    </div>
                                    {!variant.is_active && (
                                      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                        غير نشط
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <p className={`font-semibold ${variant.is_active ? 'text-gray-900' : 'text-gray-600'}`}>{formatCurrency(selectedProductForDetails.base_price)}</p>
                                    <p className={`text-sm ${variant.is_active ? 'text-gray-600' : 'text-gray-500'}`}>المتوفر: {variant.available_quantity}</p>
                                    <p className={`text-xs font-medium ${variant.is_active ? 'text-green-600' : 'text-red-600'}`}>
                                      {variant.is_active ? 'نشط' : 'غير نشط'}
                                    </p>
                                  </div>
                                </div>
                                
                                {/* Additional variant images if more than one */}
                                {variant.images && variant.images.length > 1 && (
                                  <div className="mt-2 flex gap-1">
                                    {variant.images.slice(0, 3).map((image: any, index: number) => (
                                      <img
                                        key={image.id}
                                        src={image.url}
                                        alt={image.alt_text || `صورة العمر ${index + 1}`}
                                        className="w-8 h-8 object-cover rounded border border-gray-200"
                                      />
                                    ))}
                                    {variant.images.length > 3 && (
                                      <div className="w-8 h-8 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-xs text-gray-600">
                                        +{variant.images.length - 3}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-600">لا توجد أعمار متاحة</p>
                    )}
                  </div>

                  {/* Images */}
                  {selectedProductForDetails.images && selectedProductForDetails.images.length > 1 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">صور المنتج</h3>
                      <div className="grid grid-cols-4 gap-2">
                        {selectedProductForDetails.images.map((image: any) => (
                          <div key={image.id} className="aspect-square bg-gray-100 rounded overflow-hidden">
                            <img
                              src={image.image_url}
                              alt={selectedProductForDetails.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setIsProductDetailsModalOpen(false)}
                  className="w-full sm:w-auto"
                >
                  إغلاق
                </Button>
                <Button
                  onClick={() => {
                    setIsProductDetailsModalOpen(false)
                    handleEditProduct(selectedProductForDetails)
                  }}
                  className="w-full sm:w-auto"
                >
                  تعديل المنتج
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
