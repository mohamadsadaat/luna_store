"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Heart, Share2, Truck, Shield, Star, Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { API_BASE_URL } from "@/config/api"
import { normalizeImageUrl } from "@/lib/image-url"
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
  stock_movements_count?: number
  created_at?: string | null
  updated_at?: string | null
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
  image_url?: string | null
  category?: {
    id: number
    name: string
    slug: string
  }
  variants?: ProductVariant[]
  images?: {
    id: number
    path?: string
    url?: string
    image_url?: string
    alt_text?: string | null
    sort_order?: number
    is_primary: boolean
  }[]
  created_at: string
  updated_at: string
}

type ProductImage = NonNullable<Product["images"]>[number]

export default function ProductDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const { addToCart } = useCart()

  // Fetch product by ID
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return

      try {
        setLoading(true)
        const token = localStorage.getItem('auth_token')
        const headers: Record<string, string> = {
          'Accept': 'application/json'
        }
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        console.log(`🔍 Fetching product by ID: ${id}`)
        
        const productResponse = await fetch(`${API_BASE_URL}/api/admin/products/${id}/with-variants`, {
          method: 'GET',
          headers
        })
        
        if (!productResponse.ok) {
          throw new Error(`Failed to fetch product: ${productResponse.status}`)
        }
        
        const response = await productResponse.json()
        console.log('✅ Product found by ID:', response)
        console.log('✅ Full product data:', JSON.stringify(response, null, 2))
        
        const productData = response.product || response.data || response
        productData.variants = Array.isArray(productData.variants) ? productData.variants : []
        productData.images = Array.isArray(productData.images) ? productData.images : []
        
        console.log('✅ Product.images:', productData.images)
        console.log('✅ Product.primary_image_url:', productData.primary_image_url)
        console.log('✅ Product.images_count:', productData.images_count)
        console.log('✅ Product.image_url:', productData.image_url)
        console.log('✅ Product variants:', productData.variants)
        
        setProduct(productData)
        const primaryImageIndex = productData.images.findIndex((image: ProductImage) => image.is_primary)
        setSelectedImage(primaryImageIndex >= 0 ? primaryImageIndex : 0)
        
        // Auto-select the first available variant
        if (productData.variants && productData.variants.length > 0) {
          const firstVariant = productData.variants.find((v: ProductVariant) => v.is_active && v.available_quantity > 0) || productData.variants[0]
          setSelectedVariant(firstVariant)
          console.log('✅ Auto-selected variant:', firstVariant)
        }
      } catch (error) {
        console.error('❌ Error fetching product:', error)
        setError('Product not found. Please check the URL and try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  const formatPrice = (price: string | number) => {
    return formatMoney(price)
  }

  const getProductImageSource = (image?: ProductImage | null) => {
    const imageUrl = image?.url || image?.image_url
    return normalizeImageUrl(imageUrl) || imageUrl || ''
  }

  const getImageUrl = () => {
    const selectedProductImage = product?.images?.[selectedImage]
    const primaryProductImage = product?.images?.find(image => image.is_primary)
    const imageSources = [
      getProductImageSource(selectedProductImage),
      normalizeImageUrl(product?.primary_image_url || product?.image_url),
      getProductImageSource(primaryProductImage),
      getProductImageSource(product?.images?.[0]),
    ]

    return imageSources.find((imageUrl): imageUrl is string => Boolean(imageUrl)) || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
  }

  const handleAddToCart = () => {
    if (!product) return

    if (!selectedVariant) {
      alert('اختر العمر المناسب أولاً.')
      return
    }

    if (!selectedVariant.is_active || selectedVariant.available_quantity <= 0) {
      alert('هذا العمر غير متوفر في المخزون.')
      return
    }

    addToCart({
      id: `${product.id}:${selectedVariant.age_label}`,
      productId: product.id.toString(),
      name: product.name,
      ageLabel: selectedVariant.age_label,
      variantName: selectedVariant.age_label,
      variant: {
        age: selectedVariant.age_label
      },
      price: product.base_price || 0,
      quantity,
      image: getImageUrl()
    })

    alert(`تمت إضافة ${product.name} إلى السلة`)
  }

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change
    if (newQuantity >= 1 && newQuantity <= (selectedVariant?.available_quantity || 999)) {
      setQuantity(newQuantity)
    }
  }

  const handleVariantClick = (variant: ProductVariant) => {
    setSelectedVariant(variant)
    setQuantity(1)
  }

  const goToPreviousImage = () => {
    const imageCount = product?.images?.length || 0
    if (imageCount <= 1) return
    setSelectedImage(currentImage => (currentImage - 1 + imageCount) % imageCount)
  }

  const goToNextImage = () => {
    const imageCount = product?.images?.length || 0
    if (imageCount <= 1) return
    setSelectedImage(currentImage => (currentImage + 1) % imageCount)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-soft-beige mx-auto mb-4"></div>
            <p className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>جاري تحميل تفاصيل المنتج...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-light text-charcoal mb-4" style={{ fontFamily: 'var(--font-cairo)' }}>المنتج غير موجود</h1>
            <p className="text-stone mb-8" style={{ fontFamily: 'var(--font-cairo)' }}>{error || 'المنتج الذي تبحث عنه غير موجود.'}</p>
            <Button onClick={() => window.history.back()} className="bg-soft-beige text-charcoal hover:bg-soft-beige/90">
              العودة
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Breadcrumb */}
      <div className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm text-stone">
            <button onClick={() => window.location.href = '/'} className="hover:text-soft-beige transition-colors" style={{ fontFamily: 'var(--font-cairo)' }}>
              الرئيسية
            </button>
            <span className="text-stone">/</span>
            <button onClick={() => window.location.href = '/products'} className="hover:text-soft-beige transition-colors" style={{ fontFamily: 'var(--font-cairo)' }}>
              المنتجات
            </button>
            <span className="text-stone">/</span>
            <span className="text-charcoal">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-2xl overflow-hidden">
              <img
                src={getImageUrl()}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                }}
              />
              {product.images && product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goToPreviousImage}
                    aria-label="الصورة السابقة"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-warm-white/90 p-2 text-charcoal shadow-sm backdrop-blur-sm transition-colors hover:bg-warm-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNextImage}
                    aria-label="الصورة التالية"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-warm-white/90 p-2 text-charcoal shadow-sm backdrop-blur-sm transition-colors hover:bg-warm-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                    {product.images.map((image, index) => (
                      <button
                        key={image.id}
                        type="button"
                        onClick={() => setSelectedImage(index)}
                        aria-label={`الصورة ${index + 1}`}
                        className={`h-2 w-2 rounded-full transition-all ${
                          selectedImage === index ? 'w-6 bg-soft-beige' : 'bg-warm-white/80'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            
            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index ? 'border-soft-beige' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={getProductImageSource(image)}
                      alt={image.alt_text || `${product.name} ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Product Header */}
            <div>
              <div className="mb-2">
                <span className="text-xs text-stone uppercase tracking-wide" style={{ fontFamily: 'var(--font-cairo)' }}>
                  {product.category?.name || 'غير مصنف'}
                </span>
              </div>
              
              <h1 className="text-3xl font-light text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                {product.name}
              </h1>
              
              {product.brand && (
                <p className="text-stone mb-4">{product.brand}</p>
              )}
              
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent-gold text-accent-gold" />
                  ))}
                  <span className="text-sm text-stone ml-1">4.8</span>
                </div>
                
                <span className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                  {product.gender === 'boy' ? 'أولاد' : product.gender === 'girl' ? 'بنات' : 'للجنسين'}
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <span className="text-2xl font-medium text-charcoal">
                  {formatPrice(product.base_price || 0)}
                </span>
              </div>
            </div>

            {/* Age Selection */}
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>الأعمار المتوفرة</h3>
                <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                  اختر العمر ثم حدد الكمية المطلوبة.
                </p>
              </div>

              {product.variants && product.variants.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {product.variants.map(variant => {
                      const isSelected = selectedVariant?.id === variant.id
                      const isAvailable = variant.is_active && variant.available_quantity > 0

                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => handleVariantClick(variant)}
                          disabled={!isAvailable}
                          className={`min-h-[78px] rounded-lg border px-4 py-3 text-start transition-all ${
                            isSelected
                              ? 'border-soft-beige bg-soft-beige/15 ring-2 ring-soft-beige/70'
                              : 'border-border bg-white hover:border-soft-beige'
                          } ${!isAvailable ? 'cursor-not-allowed opacity-55 hover:border-border' : ''}`}
                        >
                          <span className="block text-sm font-medium text-charcoal">
                            {formatAgeLabel(variant.age_label)}
                          </span>
                          <span
                            className={`mt-2 block text-xs ${isAvailable ? 'text-green-600' : 'text-red-600'}`}
                            style={{ fontFamily: 'var(--font-cairo)' }}
                          >
                            {isAvailable ? `${variant.available_quantity} قطعة متوفرة` : 'غير متوفر'}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {selectedVariant && (
                    <div className="rounded-lg bg-gray-50 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h4 className="font-medium text-charcoal">
                            العمر المختار: {formatAgeLabel(selectedVariant.age_label)}
                          </h4>
                          <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                            السعر: {formatPrice(product.base_price || 0)}
                          </p>
                        </div>
                        <span
                          className={`text-sm font-medium ${
                            selectedVariant.is_active && selectedVariant.available_quantity > 0
                              ? 'text-green-600'
                              : 'text-red-600'
                          }`}
                          style={{ fontFamily: 'var(--font-cairo)' }}
                        >
                          {selectedVariant.is_active && selectedVariant.available_quantity > 0
                            ? `${selectedVariant.available_quantity} قطعة متوفرة في المخزون`
                            : 'غير متوفر في المخزون'}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-lg border border-border bg-white p-4 text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                  لا توجد أعمار متوفرة لهذا المنتج حالياً.
                </div>
              )}
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <label className="text-sm font-medium text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>الكمية:</label>
                <div className="flex items-center border border-border rounded-lg">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-1)}
                    className="p-2 hover:bg-soft-beige transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 min-w-[60px] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(1)}
                    className="p-2 hover:bg-soft-beige transition-colors"
                    disabled={!selectedVariant || quantity >= (selectedVariant?.available_quantity || 999)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                
                <Button
                  onClick={handleAddToCart}
                  disabled={!selectedVariant || (selectedVariant?.available_quantity || 0) <= 0}
                  className="w-full sm:flex-1"
                >
                  أضف إلى السلة
                </Button>
              </div>
            </div>

            {/* Product Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>الوصف</h3>
              <p
                className="text-stone leading-relaxed whitespace-pre-line break-words"
                style={{ fontFamily: 'var(--font-cairo)', overflowWrap: 'anywhere', wordBreak: 'break-word' }}
              >
                {product.description}
              </p>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-4 py-6 border-t border-border">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Truck className="h-4 w-4 text-soft-beige" />
                  <span className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>شحن مجاني</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-soft-beige" />
                  <span className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>دفع آمن</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Share2 className="h-4 w-4 text-soft-beige" />
                  <button className="text-sm text-stone hover:text-soft-beige" style={{ fontFamily: 'var(--font-cairo)' }}>
                    شارك المنتج
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <Heart className="h-4 w-4 text-soft-beige" />
                  <button className="text-sm text-stone hover:text-soft-beige" style={{ fontFamily: 'var(--font-cairo)' }}>
                    أضف إلى قائمة الرغبات
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
