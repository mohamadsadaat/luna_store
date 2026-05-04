"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Filter, Grid, Heart, Star, ShoppingCart, Minus, Plus, X, ChevronLeft, ChevronRight, Truck, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { API_BASE_URL } from "@/config/api"
import { normalizeImageUrl } from "@/lib/image-url"
import { useCart } from "@/lib/cart-context"
import { formatAgeLabel } from "@/lib/age-label"
import { formatMoney } from "@/lib/money"

interface ProductVariant {
  id: number
  product_id: number
  age_label: string
  quantity_on_hand: number
  available_quantity: number
  is_active: boolean
  sku?: string | null
  quantity_reserved?: number
  images_count?: number
  stock_movements_count: number
  created_at: string
  updated_at: string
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
  category?: {
    id: number
    name: string
    slug: string
  }
  primary_image_url?: string | null
  image_url?: string | null
  variants?: ProductVariant[]
  images?: {
    id: number
    path?: string
    url?: string | null
    image_url?: string | null
    alt_text?: string | null
    sort_order?: number
    is_primary: boolean
  }[]
  created_at: string
  updated_at: string
}

interface Category {
  id: number
  name: string
  slug: string
}

function ProductsPageContent() {
  const searchParams = useSearchParams()
  const { addToCart } = useCart()
  const categoryIdFromUrl = searchParams.get("category_id") ?? ""
  const genderFromUrl = searchParams.get("gender") ?? ""
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null)
  const [quickAddVariant, setQuickAddVariant] = useState<ProductVariant | null>(null)
  const [quickAddQuantity, setQuickAddQuantity] = useState(1)
  const [productImageIndexes, setProductImageIndexes] = useState<Record<number, number>>({})
  const [autoRotateIntervals, setAutoRotateIntervals] = useState<Record<number, NodeJS.Timeout>>({})
  
  // Filters
  const [categoryOverride, setCategoryOverride] = useState<string | null>(null)
  const [genderOverride, setGenderOverride] = useState<string | null>(null)
  const [selectedAgeLabel, setSelectedAgeLabel] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const selectedCategory = categoryOverride ?? categoryIdFromUrl
  const selectedGender = genderOverride ?? genderFromUrl
  
  // Pagination
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 12,
    total: 0
  })

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const headers: Record<string, string> = {
        'Accept': 'application/json'
      }
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/categories?per_page=50`, {
        headers
      })
      
      if (response.ok) {
        const data = await response.json()
        setCategories(data.data || [])
      } else {
        console.log('Categories endpoint not available, using empty list')
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }, [])

  // Fetch products
  const fetchProducts = useCallback(async (page = 1) => {
    setLoading(true)
    setError("")
    
    try {
      const token = localStorage.getItem('auth_token')
      const headers: Record<string, string> = {
        'Accept': 'application/json'
      }
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const searchParams = new URLSearchParams({
        per_page: pagination.per_page.toString(),
        page: page.toString(),
        include: 'images' // Include product images
      })
      
      if (selectedCategory) {
        searchParams.append('category_id', selectedCategory)
      }
      
      if (selectedGender) {
        searchParams.append('gender', selectedGender)
      }

      console.log('🔍 Fetching products for users:', searchParams.toString())

      const response = await fetch(`${API_BASE_URL}/api/admin/products?${searchParams}`, {
        headers
      })
      
      // Log the full URL for debugging
      console.log('🌐 Full API URL:', `${API_BASE_URL}/api/admin/products?${searchParams}`)
      
      if (!response.ok) {
        if (response.status === 401) {
          // Unauthorized - show message about login required
          setError('Please login to view products.')
        } else if (response.status === 404) {
          // Endpoint not found - show error message
          console.error('❌ Products endpoint not found:', response.status)
          setError('Products endpoint not available. Please check API configuration.')
        } else {
          console.error('❌ Admin endpoint failed:', response.status, response.statusText)
          const errorText = await response.text().catch(() => 'Unknown error')
          console.error('❌ Error response:', errorText)
          setError(`Failed to load products. Server error: ${response.status}`)
        }
      }

      const data = await response.json()
      const meta = data.meta || data
      console.log('✅ Products fetched successfully:', data)

      const fetchedProducts = data.data || []
      const productsWithVariants = await Promise.all(
        fetchedProducts.map(async (product: Product) => {
          try {
            const variantResponse = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/with-variants`, {
              headers
            })

            if (!variantResponse.ok) {
              return product
            }

            const variantPayload = await variantResponse.json() as {
              product?: Partial<Product>
              data?: Partial<Product>
              variants?: Product["variants"]
              images?: Product["images"]
              primary_image_url?: string | null
            }
            const productWithVariants = variantPayload.product || variantPayload.data || variantPayload

            return {
              ...product,
              ...productWithVariants,
              variants: productWithVariants.variants || product.variants || [],
              images: productWithVariants.images || product.images,
              primary_image_url: productWithVariants.primary_image_url || product.primary_image_url
            }
          } catch (error) {
            console.warn(`⚠ Could not fetch ages for product ${product.id}:`, error)
            return product
          }
        })
      )

      setProducts(productsWithVariants)
      setPagination({
        current_page: meta.current_page || 1,
        last_page: meta.last_page || 1,
        per_page: meta.per_page || pagination.per_page,
        total: meta.total || 0
      })

    } catch (error) {
      console.error('❌ Error fetching products:', error)
      setError('Failed to load products. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [selectedCategory, selectedGender, pagination.per_page])

  // Auto-rotation effect
  useEffect(() => {
    // Clear existing intervals
    Object.values(autoRotateIntervals).forEach(interval => clearInterval(interval))
    
    const newIntervals: Record<number, NodeJS.Timeout> = {}
    
    // Set up auto-rotation for each product with multiple images
    products.forEach(product => {
      const images = getProductImageUrls(product)
      if (images.length > 1) {
        const interval = setInterval(() => {
          setProductImageIndexes(currentIndexes => {
            const currentIndex = currentIndexes[product.id] || 0
            const nextIndex = (currentIndex + 1) % images.length
            
            return {
              ...currentIndexes,
              [product.id]: nextIndex
            }
          })
        }, 2000) // 2 seconds
        
        newIntervals[product.id] = interval
      }
    })
    
    setAutoRotateIntervals(newIntervals)
    
    // Cleanup function
    return () => {
      Object.values(newIntervals).forEach(interval => clearInterval(interval))
    }
  }, [products])

  // Initial load
  useEffect(() => {
    fetchCategories()
    fetchProducts(1)
  }, [fetchCategories, fetchProducts])

  const ageFilterOptions = Array.from(
    new Set(
      products.flatMap(product =>
        (product.variants || [])
          .filter(variant => variant.is_active && variant.available_quantity > 0)
          .map(variant => variant.age_label)
      )
    )
  ).sort((a, b) => formatAgeLabel(a).localeCompare(formatAgeLabel(b), 'ar'))

  const visibleProducts = selectedAgeLabel
    ? products.filter(product =>
        (product.variants || []).some(
          variant =>
            variant.is_active &&
            variant.available_quantity > 0 &&
            variant.age_label === selectedAgeLabel
        )
      )
    : products

  const displayedProductCount = selectedAgeLabel ? visibleProducts.length : pagination.total

  // Sort products
  const sortedProducts = [...visibleProducts].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.name.localeCompare(b.name)
      case "price_low":
        return (a.base_price || 0) - (b.base_price || 0)
      case "price_high":
        return (b.base_price || 0) - (a.base_price || 0)
      case "newest":
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      default:
        return 0
    }
  })

  const handlePageChange = (page: number) => {
    fetchProducts(page)
  }

  const formatPrice = (price: number | string | null) => {
    return formatMoney(price)
  }

  const getLowestPrice = (product: Product) => {
    return product.base_price
  }

  const getProductImageUrls = (product: Product) => {
    const imageSources = [
      product.primary_image_url,
      product.image_url,
      ...(product.images || []).map(image => image.url || image.image_url)
    ]

    const normalizedImages = imageSources
      .map(imageUrl => normalizeImageUrl(imageUrl))
      .filter((imageUrl): imageUrl is string => Boolean(imageUrl))

    return Array.from(new Set(normalizedImages))
  }

  const getProductImageUrl = (product: Product) => {
    const images = getProductImageUrls(product)
    if (images.length === 0) return null

    const selectedIndex = productImageIndexes[product.id] || 0

    return images[selectedIndex % images.length] || null
  }

  const goToProductImage = (product: Product, direction: 1 | -1) => {
    const images = getProductImageUrls(product)
    if (images.length <= 1) return

    setProductImageIndexes(currentIndexes => {
      const currentIndex = currentIndexes[product.id] || 0
      const nextIndex = (currentIndex + direction + images.length) % images.length

      return {
        ...currentIndexes,
        [product.id]: nextIndex
      }
    })
  }

  const selectProductImage = (product: Product, index: number) => {
    setProductImageIndexes(currentIndexes => ({
      ...currentIndexes,
      [product.id]: index
    }))
  }

  const getAvailableVariants = (product: Product) => {
    return product.variants?.filter(variant => variant.is_active && variant.available_quantity > 0) || []
  }

  const getAvailableAgeOptions = (product: Product) => {
    const ageTotals = new Map<string, number>()

    getAvailableVariants(product).forEach(variant => {
      const currentQuantity = ageTotals.get(variant.age_label) || 0
      ageTotals.set(variant.age_label, currentQuantity + variant.available_quantity)
    })

    return Array.from(ageTotals.entries()).map(([ageLabel, availableQuantity]) => ({
      ageLabel,
      availableQuantity
    }))
  }

  const openQuickAdd = (product: Product) => {
    const availableVariants = getAvailableVariants(product)
    setQuickAddProduct(product)
    setQuickAddVariant(availableVariants[0] || null)
    setQuickAddQuantity(1)
  }

  const closeQuickAdd = () => {
    setQuickAddProduct(null)
    setQuickAddVariant(null)
    setQuickAddQuantity(1)
  }

  const handleQuickQuantityChange = (change: number) => {
    const nextQuantity = quickAddQuantity + change
    if (nextQuantity >= 1 && nextQuantity <= (quickAddVariant?.available_quantity || 1)) {
      setQuickAddQuantity(nextQuantity)
    }
  }

  const handleQuickAddToCart = () => {
    if (!quickAddProduct || !quickAddVariant) {
      alert('اختر العمر المناسب أولاً.')
      return
    }

    addToCart({
      id: `${quickAddProduct.id}:${quickAddVariant.age_label}`,
      productId: quickAddProduct.id.toString(),
      name: quickAddProduct.name,
      ageLabel: quickAddVariant.age_label,
      variantName: quickAddVariant.age_label,
      variant: {
        age: quickAddVariant.age_label
      },
      price: quickAddProduct.base_price || 0,
      quantity: quickAddQuantity,
      image: getProductImageUrl(quickAddProduct) || ''
    })

    alert(`تمت إضافة ${quickAddProduct.name} إلى السلة`)
    closeQuickAdd()
  }

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen bg-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-soft-beige mx-auto mb-4"></div>
            <p className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>جاري تحميل المنتجات...</p>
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
          <div className="text-center space-y-4">
            <h1 className="text-3xl md:text-4xl font-light text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>كل المنتجات</h1>
            <p className="text-stone max-w-2xl mx-auto" style={{ fontFamily: 'var(--font-cairo)' }}>
              اكتشف مجموعتنا الكاملة من ملابس الأطفال الفاخرة
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-warm-white rounded-2xl border border-border p-6 mb-8">
          <div className="flex flex-wrap items-center justify-end gap-3">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setCategoryOverride(e.target.value)
                  setSelectedAgeLabel("")
                }}
                className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
              >
                <option value="">كل الفئات</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedAgeLabel}
                onChange={(e) => setSelectedAgeLabel(e.target.value)}
                className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
              >
                <option value="">كل الأعمار</option>
                {ageFilterOptions.map(ageLabel => (
                  <option key={ageLabel} value={ageLabel}>
                    {formatAgeLabel(ageLabel)}
                  </option>
                ))}
              </select>

              <select
                value={selectedGender}
                onChange={(e) => {
                  setGenderOverride(e.target.value)
                  setSelectedAgeLabel("")
                }}
                className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
              >
                <option value="">كل الجنس</option>
                <option value="boy">أولاد</option>
                <option value="girl">بنات</option>
                <option value="unisex">للجنسين</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
              >
                <option value="name">ترتيب حسب الاسم</option>
                <option value="price_low">السعر: من الأقل إلى الأعلى</option>
                <option value="price_high">السعر: من الأعلى إلى الأقل</option>
                <option value="newest">الأحدث أولاً</option>
              </select>

              {/* View Mode Toggle */}
              <div className="flex border border-border rounded-lg">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 ${viewMode === "grid" ? "bg-soft-beige text-charcoal" : "text-stone"}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
              </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-8">
            {error}
          </div>
        )}

        {/* Products Count */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-stone">
            {displayedProductCount} منتج تم العثور عليه
          </p>
        </div>

        {/* Products Display */}
        {sortedProducts.length === 0 && !loading ? (
          <div className="text-center py-20">
            <div className="text-stone mb-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Filter className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>لم يتم العثور على منتجات</h3>
              <p style={{ fontFamily: 'var(--font-cairo)' }}>حاول تعديل الفلاتر</p>
            </div>
          </div>
        ) : (
          <>
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-7 mb-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {sortedProducts.map((product) => {
                  const lowestPrice = getLowestPrice(product)
                  const productImages = getProductImageUrls(product)
                  const selectedImageIndex = productImages.length > 0 ? (productImageIndexes[product.id] || 0) % productImages.length : 0
                  const cardImage = productImages[selectedImageIndex] || null
                  const ageOptions = getAvailableAgeOptions(product)
                  const featuredAge = ageOptions[0]
                  
                  return (
                    <div key={product.id} className="group block" dir="rtl">
                      <div className="overflow-hidden rounded-[26px] border border-[#f1d5c9] bg-warm-white shadow-[0_18px_48px_rgba(190,95,64,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_60px_rgba(190,95,64,0.18)]">
                        {/* Product Image */}
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#f9ded3]">
                          {cardImage ? (
                            <img
                              src={cardImage}
                              alt={product.name}
                              className="h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                              }}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <span className="text-stone text-lg" style={{ fontFamily: 'var(--font-cairo)' }}>لا توجد صورة</span>
                            </div>
                          )}

                          {productImages.length > 1 && (
                            <>
                              <button
                                type="button"
                                onClick={() => goToProductImage(product, -1)}
                                aria-label="الصورة السابقة"
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-warm-white/90 p-2 text-charcoal opacity-0 shadow-sm backdrop-blur-sm transition-all hover:bg-warm-white group-hover:opacity-100"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => goToProductImage(product, 1)}
                                aria-label="الصورة التالية"
                                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-warm-white/90 p-2 text-charcoal opacity-0 shadow-sm backdrop-blur-sm transition-all hover:bg-warm-white group-hover:opacity-100"
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </button>
                              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                                {productImages.map((imageUrl, imageIndex) => (
                                  <button
                                    key={imageUrl}
                                    type="button"
                                    onClick={() => selectProductImage(product, imageIndex)}
                                    aria-label={`الصورة ${imageIndex + 1}`}
                                    className={`h-2 w-2 rounded-full transition-all ${
                                      selectedImageIndex === imageIndex ? 'w-5 bg-[#c45f37]' : 'bg-warm-white/85'
                                    }`}
                                  />
                                ))}
                              </div>
                            </>
                          )}
                          
                          {/* Featured Badge */}
                          {product.is_featured && (
                            <div className="absolute right-4 top-4 rounded-full bg-[#b75a36] px-3 py-1 text-xs font-semibold text-warm-white">
                              مميز
                            </div>
                          )}
                          
                          {/* Quick Actions */}
                          <div className="absolute left-4 top-4 transition-opacity duration-300">
                            <div className="flex flex-col gap-2">
                              <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-warm-white/95 text-[#c45f37] shadow-sm backdrop-blur-sm hover:bg-warm-white">
                                <Heart className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="hidden"
                                onClick={() => openQuickAdd(product)}
                                disabled={ageOptions.length === 0}
                              >
                                <ShoppingCart className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                                                  </div>
                        
                        {/* Product Info */}
                        <div className="space-y-4 p-5">
                          <div className="space-y-1">
                            <div className="min-w-0 space-y-1">
                              <span
                                className="block text-left text-xs font-semibold uppercase text-stone"
                                style={{ fontFamily: 'var(--font-cairo)' }}
                              >
                                {product.category?.name || 'غير مصنف'}
                              </span>
                              <h3 className="line-clamp-2 text-lg font-bold leading-7 text-charcoal transition-colors group-hover:text-[#c45f37]">
                                {product.name}
                              </h3>
                            </div>
                            <span className="hidden">
                              {formatPrice(lowestPrice)}
                            </span>
                          </div>
                          
                          {product.brand && (
                            <p className="mt-2 text-sm text-stone">{product.brand}</p>
                          )}

                          {product.description && (
                            <p
                              className="max-h-28 overflow-y-auto rounded-xl border-l-2 border-[#e98d68] bg-[#fff7f3] px-4 py-3 text-center text-sm leading-7 text-stone whitespace-pre-line break-words [scrollbar-width:thin]"
                              style={{ fontFamily: 'var(--font-cairo)', overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                            >
                              {product.description}
                            </p>
                          )}
                          
                          <div className="flex items-center justify-end gap-2 text-xs text-stone">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-[#f59f83] text-[#f59f83]" />
                            ))}
                          </div>

                          {ageOptions.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-2">
                              {ageOptions.slice(0, 3).map(({ ageLabel, availableQuantity }) => (
                                <span
                                  key={ageLabel}
                                  className="min-w-[70px] rounded-xl border border-[#efd8cf] bg-warm-white px-3 py-2 text-center text-xs text-charcoal"
                                >
                                  <span className="block">{formatAgeLabel(ageLabel)}</span>
                                  <span className="mt-0.5 block text-[11px] text-[#4fb174]" style={{ fontFamily: 'var(--font-cairo)' }}>
                                    {availableQuantity} قطعة متوفرة
                                  </span>
                                </span>
                              ))}
                              {ageOptions.length > 3 && (
                                <span className="rounded-xl border border-[#efd8cf] px-3 py-2 text-xs text-stone">
                                  +{ageOptions.length - 3}
                                </span>
                              )}
                              </div>
                            </div>
                          )}

                          <div className="flex items-end justify-between gap-3">
                            <div className="flex flex-wrap gap-2 text-[11px]">
                              {ageOptions.length > 0 && (
                                <span className="rounded-full bg-[#fff1ea] px-2.5 py-1 font-medium text-[#c45f37]">
                                  متوفر
                                </span>
                              )}
                              {product.brand && (
                                <span className="rounded-full bg-cream px-2.5 py-1 text-stone">
                                  {product.brand}
                                </span>
                              )}
                            </div>
                            <span className="whitespace-nowrap text-2xl font-extrabold text-[#c45f37] sm:text-3xl">
                              {formatPrice(lowestPrice)}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-stone">
                            <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#fff7f3] px-2 py-2">
                              <Truck className="h-3.5 w-3.5 text-[#d28b2e]" />
                              توصيل سريع
                            </span>
                            <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#fff7f3] px-2 py-2">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#4fb174]" />
                              قماش معتمد
                            </span>
                          </div>

                          <Button
                            type="button"
                            onClick={() => openQuickAdd(product)}
                            disabled={ageOptions.length === 0}
                            variant="outline"
                            className="h-11 w-full rounded-xl border-[#efd8cf] bg-warm-white text-stone hover:border-[#c45f37] hover:bg-[#fff7f3] hover:text-[#c45f37]"
                          >
                            <ShoppingCart className="h-4 w-4" />
                            أضف إلى السلة
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="space-y-4 mb-8">
                {sortedProducts.map((product) => {
                  const lowestPrice = getLowestPrice(product)
                  const productImages = getProductImageUrls(product)
                  const selectedImageIndex = productImages.length > 0 ? (productImageIndexes[product.id] || 0) % productImages.length : 0
                  const cardImage = productImages[selectedImageIndex] || null
                  const ageOptions = getAvailableAgeOptions(product)
                  
                  return (
                    <div key={product.id} className="group block">
                      <div className="bg-warm-white rounded-2xl border border-border p-6 hover:shadow-lg transition-all duration-300">
                        <div className="flex flex-col sm:flex-row gap-6">
                          {/* Product Image */}
                          <div className="w-full sm:w-32 h-32 sm:h-auto aspect-square sm:aspect-auto flex-shrink-0">
                            <div className="relative w-full h-full bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-lg overflow-hidden">
                              {cardImage ? (
                                <img
                                  src={cardImage}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-stone text-sm" style={{ fontFamily: 'var(--font-cairo)' }}>لا توجد صورة</span>
                                </div>
                              )}

                              {productImages.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => goToProductImage(product, -1)}
                                    aria-label="الصورة السابقة"
                                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-warm-white/90 p-1.5 text-charcoal shadow-sm backdrop-blur-sm transition-colors hover:bg-warm-white"
                                  >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => goToProductImage(product, 1)}
                                    aria-label="الصورة التالية"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-warm-white/90 p-1.5 text-charcoal shadow-sm backdrop-blur-sm transition-colors hover:bg-warm-white"
                                  >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </button>
                                  <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
                                    {productImages.map((imageUrl, imageIndex) => (
                                      <button
                                        key={imageUrl}
                                        type="button"
                                        onClick={() => selectProductImage(product, imageIndex)}
                                        aria-label={`الصورة ${imageIndex + 1}`}
                                        className={`h-1.5 w-1.5 rounded-full transition-all ${
                                          selectedImageIndex === imageIndex ? 'w-4 bg-soft-beige' : 'bg-warm-white/80'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                          
                          {/* Product Info */}
                          <div className="flex-1 space-y-3">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                              <div className="min-w-0">
                                <div className="flex items-baseline gap-2">
                                  <span className="shrink-0 text-xs text-stone uppercase tracking-wide">
                                    {product.category?.name || 'غير مصنف'}
                                  </span>
                                  <h3 className="min-w-0 truncate text-lg font-medium text-charcoal transition-colors group-hover:text-soft-beige">
                                    {product.name}
                                  </h3>
                                </div>
                                {product.brand && (
                                  <p className="mt-1 text-sm text-stone">{product.brand}</p>
                                )}
                              </div>
                              <span className="shrink-0 whitespace-nowrap text-sm font-medium text-charcoal">
                                {formatPrice(lowestPrice)}
                              </span>
                            </div>
                            
                            {product.description && (
                              <p
                                className="max-h-28 overflow-y-auto overscroll-contain text-stone text-sm leading-relaxed whitespace-pre-line break-words [scrollbar-width:thin]"
                                style={{ fontFamily: 'var(--font-cairo)', overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                              >
                                {product.description}
                              </p>
                            )}

                            {ageOptions.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {ageOptions.slice(0, 6).map(({ ageLabel, availableQuantity }) => (
                                  <span
                                    key={ageLabel}
                                    className="rounded-lg border border-soft-beige/60 bg-soft-beige/10 px-2 py-1 text-xs text-charcoal"
                                  >
                                    <span className="block">{formatAgeLabel(ageLabel)}</span>
                                    <span className="mt-0.5 block text-[11px] text-green-600" style={{ fontFamily: 'var(--font-cairo)' }}>
                                      {availableQuantity} قطعة متوفرة
                                    </span>
                                  </span>
                                ))}
                                {ageOptions.length > 6 && (
                                  <span className="rounded-lg border border-border px-2 py-1 text-xs text-stone">
                                    +{ageOptions.length - 6}
                                  </span>
                                )}
                              </div>
                            )}
                            
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className="h-3 w-3 fill-accent-gold text-accent-gold" />
                                ))}
                              </div>
                              
                              {ageOptions.length > 0 && (
                                <span className="text-xs text-stone">
                                  أعمار متوفرة
                                </span>
                              )}
                              
                              <span className="text-xs text-stone capitalize">
                                {product.gender === 'boy' ? 'أولاد' : product.gender === 'girl' ? 'بنات' : 'للجنسين'}
                              </span>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex gap-2">
                                <Button type="button" variant="ghost" size="sm">
                                  <Heart className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => openQuickAdd(product)}
                                  disabled={ageOptions.length === 0}
                                  className="gap-2"
                                >
                                  <ShoppingCart className="h-4 w-4" />
                                  أضف إلى السلة
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Pagination */}
            {pagination.last_page > 1 && (
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(pagination.current_page - 1)}
                  disabled={pagination.current_page === 1}
                >
                  السابق
                </Button>
                
                {[...Array(pagination.last_page)].map((_, i) => {
                  const page = i + 1
                  return (
                    <Button
                      key={page}
                      variant={page === pagination.current_page ? "default" : "outline"}
                      onClick={() => handlePageChange(page)}
                      className="min-w-[40px]"
                    >
                      {page}
                    </Button>
                  )
                })}
                
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(pagination.current_page + 1)}
                  disabled={pagination.current_page === pagination.last_page}
                >
                  التالي
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {quickAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-lg bg-warm-white p-5 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                  إضافة إلى السلة
                </p>
                <h2 className="mt-1 text-xl font-medium text-charcoal">
                  {quickAddProduct.name}
                </h2>
                {quickAddProduct.description && (
                  <p
                    className="mt-2 max-h-24 overflow-y-auto text-sm leading-relaxed text-stone whitespace-pre-line break-words"
                    style={{ fontFamily: 'var(--font-cairo)', overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                  >
                    {quickAddProduct.description}
                  </p>
                )}
                <p className="mt-1 text-lg font-medium text-charcoal">
                  {formatPrice(quickAddProduct.base_price)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeQuickAdd}
                aria-label="إغلاق"
                className="rounded-full p-2 text-stone transition-colors hover:bg-soft-beige/20 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5 space-y-3">
              <h3 className="text-sm font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>العمر</h3>
              {getAvailableVariants(quickAddProduct).length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {getAvailableVariants(quickAddProduct).map(variant => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setQuickAddVariant(variant)
                        setQuickAddQuantity(1)
                      }}
                      className={`rounded-lg border px-3 py-3 text-start transition-all ${
                        quickAddVariant?.id === variant.id
                          ? 'border-soft-beige bg-soft-beige/15 ring-2 ring-soft-beige/70'
                          : 'border-border bg-white hover:border-soft-beige'
                      }`}
                    >
                      <span className="block text-sm font-medium text-charcoal">
                        {formatAgeLabel(variant.age_label)}
                      </span>
                      <span className="mt-1 block text-xs text-green-600" style={{ fontFamily: 'var(--font-cairo)' }}>
                        {variant.available_quantity} قطعة متوفرة
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-border bg-white p-3 text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                  لا توجد أعمار متوفرة لهذا المنتج حالياً.
                </p>
              )}
            </div>

            <div className="mb-6 flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>
                الكمية
              </label>
              <div className="flex items-center rounded-lg border border-border bg-white">
                <button
                  type="button"
                  onClick={() => handleQuickQuantityChange(-1)}
                  disabled={quickAddQuantity <= 1}
                  className="p-2 text-charcoal transition-colors hover:bg-soft-beige/20 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[58px] px-4 py-2 text-center">
                  {quickAddQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickQuantityChange(1)}
                  disabled={!quickAddVariant || quickAddQuantity >= quickAddVariant.available_quantity}
                  className="p-2 text-charcoal transition-colors hover:bg-soft-beige/20 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={closeQuickAdd}
                className="flex-1"
              >
                إلغاء
              </Button>
              <Button
                type="button"
                onClick={handleQuickAddToCart}
                disabled={!quickAddVariant}
                className="flex-1 gap-2"
              >
                <ShoppingCart className="h-4 w-4" />
                أضف إلى السلة
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductsPageContent />
    </Suspense>
  )
}
