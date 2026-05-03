"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Heart, Share2, Truck, Shield, Star, Minus, Plus, Check, X } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { API_BASE_URL } from "@/config/api"
import { normalizeImageUrl } from "@/lib/image-url"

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

export default function ProductDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showVariantModal, setShowVariantModal] = useState(false)
  const [selectedVariantForModal, setSelectedVariantForModal] = useState<ProductVariant | null>(null)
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
        productData.variants = productData.variants || []
        const variantsResponse = {
          ok: true,
          status: productResponse.status,
          json: async () => ({ product: productData }),
        }
        
        console.log('✅ Product.images:', productData.images)
        console.log('✅ Product.primary_image_url:', productData.primary_image_url)
        console.log('✅ Product.images_count:', productData.images_count)
        console.log('✅ Product.image_url:', productData.image_url)
        
        if (variantsResponse.ok) {
          const variantsResponseData = await variantsResponse.json()
          console.log('✅ Product variants:', variantsResponseData)
          console.log('✅ Product variants structure:', JSON.stringify(variantsResponseData, null, 2))
          console.log('🔍 DEBUG: First variant structure:', JSON.stringify(variantsResponseData.product?.variants?.[0], null, 2))
          console.log('🔍 DEBUG: First variant images:', variantsResponseData.product?.variants?.[0]?.images)
          console.log('🔍 DEBUG: First variant image field:', variantsResponseData.product?.variants?.[0]?.image)
          productData.variants = variantsResponseData.product?.variants || []
        } else {
          console.warn('⚠ Could not fetch variants:', variantsResponse.status)
          productData.variants = []
        }
        
        setProduct(productData)
        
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
    const numPrice = typeof price === 'string' ? parseFloat(price) : price
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(numPrice)
  }

  const handleAddToCart = () => {
    if (!selectedVariant || !product) return

    alert(`جاري إضافة ${product.name} إلى السلة...`)
    console.log('🛒=== ADD TO CART DEBUG ===')
    console.log('🛒 Product:', product.name, 'ID:', product.id)
    console.log('🛒 Selected Variant:', selectedVariant)
    console.log('🛒 Product images:', product.images)
    console.log('🛒 Selected age:', selectedVariant.age_label)

    if (selectedVariant.available_quantity <= 0) {
      alert('هذا المتغير غير متوفر في المخزون.')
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
      quantity: quantity,
      image: (() => {
        // Use real product images instead of placeholder
        let imageUrl = ''
        
        if ((product as any).primary_image_url) {
          imageUrl = (product as any).primary_image_url
          console.log('🛒 Using primary image for cart:', imageUrl)
        }
        // Fallback to placeholder if no real images found
        else {
          imageUrl = `data:image/svg+xml;base64,${btoa(`
            <svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
              <rect width="300" height="400" fill="#f7f7f7"/>
              <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" fill="#999" font-size="18" font-family="Arial">
                ${product.name.substring(0, 10)}
              </text>
            </svg>
          `.trim())}`
          console.log('🛒 Using placeholder for cart:', imageUrl.substring(0, 50) + '...')
        }
        
        return imageUrl
      })()
    })

    // Show success message
    alert(`${product.name} added to cart!`)
  }

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change
    if (newQuantity >= 1 && newQuantity <= (selectedVariant?.available_quantity || 999)) {
      setQuantity(newQuantity)
    }
  }

  const handleVariantClick = (variant: ProductVariant) => {
    console.log('🔍 VARIANT CLICKED - Full variant object:', JSON.stringify(variant, null, 2))
    setSelectedVariant(variant)
    setQuantity(1)
  }

  const getImageUrl = (variant?: ProductVariant) => {
    console.log('🔍 Getting image URL for variant:', variant)
    console.log('🔍 Product data:', product)
    
    // For main product display, prioritize product images over variant images
    const imageSources = [
      // Product primary_image_url field
      product?.primary_image_url,
      // Product image_url field (alternative field name)
      product?.image_url,
      product?.images?.[selectedImage]?.url,
      product?.images?.[selectedImage]?.image_url,
      // Product images array - primary image
      product?.images?.find(img => img.is_primary)?.url,
      product?.images?.find(img => img.is_primary)?.image_url,
      // Product images array - first image
      product?.images?.[0]?.url,
      product?.images?.[0]?.image_url,
    ]
    
    for (const imageUrl of imageSources) {
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
        const normalizedImageUrl = normalizeImageUrl(imageUrl)
        if (normalizedImageUrl) {
          console.log('✅ Using image URL:', normalizedImageUrl)
          return normalizedImageUrl
        }
      }
    }
    
    // Fallback to placeholder
    console.log('⚠ Using placeholder image - no valid image found')
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
  }

  const getVariantImageUrl = (variant: ProductVariant) => {
    console.log('🔍 Getting VARIANT image URL for variant:', variant)
    console.log('🔍 DEBUG: variant images are stored on the product now')
    
    // Use same pattern as admin dashboard - check variant.images array
    const variantImageSources = [
      // Variant images array - primary image first
      (variant as any)?.images?.find((img: any) => img.is_primary)?.url,
      // Variant images array - first image
      (variant as any)?.images?.[0]?.url,
      // Fallback to variant.image (object with url property)
      (variant as any)?.image?.url,
      // Fallback to variant.image (string)
      (variant as any)?.image && typeof (variant as any).image === 'string' ? (variant as any).image : null
    ]

    console.log('🔍 DEBUG: variantImageSources:', variantImageSources)

    for (const imageUrl of variantImageSources) {
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
        const normalizedImageUrl = normalizeImageUrl(imageUrl)
        if (normalizedImageUrl) {
          console.log('✅ Using VARIANT image URL:', normalizedImageUrl)
          return normalizedImageUrl
        }
      }
    }

    // If variant has no image, show placeholder (not product image)
    console.log('⚠ Variant has no image - using placeholder')
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5WYXJpYW50IE5vIEltYWdlPC90ZXh0Pgo8L3N2Zz4='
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
            <div className="aspect-square bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-2xl overflow-hidden">
              <img
                src={getImageUrl(selectedVariant || undefined)}
                alt={`${product.name}${selectedVariant ? ` - ${selectedVariant.age_label}` : ''}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                }}
              />
            </div>
            
            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index ? 'border-soft-beige' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={normalizeImageUrl(image.url || image.image_url) || image.url || image.image_url || ''}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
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

            {/* Variant Selection */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>اختر المتغير</h3>
                
                {/* Variant Thumbnail Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {product.variants.map(variant => (
                    <div
                      key={variant.id}
                      onClick={() => {
                        setSelectedVariant(variant)
                        handleVariantClick(variant)
                      }}
                      className={`cursor-pointer border-2 rounded-lg overflow-hidden transition-all hover:shadow-lg ${
                        selectedVariant?.id === variant.id
                          ? 'border-soft-beige ring-2 ring-soft-beige'
                          : 'border-border hover:border-soft-beige'
                      }`}
                    >
                      {/* Variant Image */}
                      <div className="aspect-square bg-gray-50">
                        <img
                          src={getVariantImageUrl(variant)}
                          alt={`${product.name} - ${variant.age_label}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Fallback to placeholder if image fails
                            e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5WYXJpYW50IE5vIEltYWdlPC90ZXh0Pgo8L3N2Zz4='
                          }}
                        />
                      </div>
                      
                      {/* Variant Info */}
                      <div className="p-3 space-y-1">
                        <div className="text-sm font-medium text-charcoal truncate">
                          {variant.age_label}
                        </div>
                        <div className="text-xs text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                          الكمية: {variant.quantity_on_hand}
                        </div>
                        <div className="text-xs text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                          العمر: {variant.age_label}
                        </div>
                        <div className="text-xs font-medium text-charcoal">
                          {formatPrice(product.base_price || 0)}
                        </div>
                        <div className="text-xs">
                          {variant.available_quantity > 0 ? (
                            <span className="text-green-600" style={{ fontFamily: 'var(--font-cairo)' }}>
                              ✓ {variant.available_quantity} متوفر في المخزون
                            </span>
                          ) : (
                            <span className="text-red-600" style={{ fontFamily: 'var(--font-cairo)' }}>
                              ✗ غير متوفر في المخزون
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Selected Variant Details */}
                {selectedVariant && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-charcoal">
                          {selectedVariant.age_label}
                        </h4>
                        <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                          السعر: {formatPrice(product.base_price || 0)}
                        </p>
                      </div>
                      <div className="text-sm">
                        {selectedVariant.available_quantity > 0 ? (
                          <span className="text-green-600 font-medium" style={{ fontFamily: 'var(--font-cairo)' }}>
                            ✓ {selectedVariant.available_quantity} متوفر
                          </span>
                        ) : (
                          <span className="text-red-600 font-medium" style={{ fontFamily: 'var(--font-cairo)' }}>
                            ✗ غير متوفر في المخزون
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>الكمية:</label>
                <div className="flex items-center border border-border rounded-lg">
                  <button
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
                  className="flex-1"
                >
                  أضف إلى السلة
                </Button>
              </div>
            </div>

            {/* Product Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>الوصف</h3>
              <p className="text-stone leading-relaxed">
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

      {/* Variant Details Modal */}
      {showVariantModal && selectedVariantForModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                    {product.name} - تفاصيل المتغير
                  </h2>
                  <p className="text-stone">
                    SKU: {selectedVariantForModal.sku}
                  </p>
                </div>
                <button
                  onClick={() => setShowVariantModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-6 w-6 text-stone" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Variant Image */}
                <div className="aspect-square bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-xl overflow-hidden">
                  <img
                    src={getVariantImageUrl(selectedVariantForModal)}
                    alt={`${product.name} - ${selectedVariantForModal.age_label}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5WYXJpYW50IE5vIEltYWdlPC90ZXh0Pgo8L3N2Zz4='
                    }}
                  />
                </div>

                {/* Variant Details */}
                <div className="space-y-4">
                  {/* Color */}
                  <div>
                    <h3 className="text-sm font-medium text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>اللون</h3>
                    <p className="text-lg text-charcoal">{selectedVariantForModal.age_label}</p>
                  </div>

                  {/* Size */}
                  <div>
                    <h3 className="text-sm font-medium text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>المقاس</h3>
                    <p className="text-lg text-charcoal">{selectedVariantForModal.quantity_on_hand}</p>
                  </div>

                  {/* Age */}
                  <div>
                    <h3 className="text-sm font-medium text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>الفئة العمرية</h3>
                    <p className="text-lg text-charcoal">{selectedVariantForModal.age_label}</p>
                  </div>

                  {/* Price */}
                  <div>
                    <h3 className="text-sm font-medium text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>السعر</h3>
                    <div className="flex items-center space-x-2">
                      <p className="text-2xl font-bold text-charcoal">
                        {formatPrice(product.base_price || 0)}
                      </p>
                    </div>
                  </div>

                  {/* Stock Information */}
                  <div>
                    <h3 className="text-sm font-medium text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>حالة المخزون</h3>
                    <div className="space-y-1">
                      <p className={`text-lg ${selectedVariantForModal.available_quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedVariantForModal.available_quantity > 0 ? (
                          <>✓ {selectedVariantForModal.available_quantity} متوفر</>
                        ) : (
                          <>✗ غير متوفر في المخزون</>
                        )}
                      </p>
                      <p className="text-sm text-stone">
                        {selectedVariantForModal.quantity_on_hand} إجمالي المخزون
                        {(selectedVariantForModal.quantity_reserved || 0) > 0 && (
                          <> ({selectedVariantForModal.quantity_reserved || 0} محجوز)</>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <h3 className="text-sm font-medium text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>الحالة</h3>
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      selectedVariantForModal.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedVariantForModal.is_active ? 'نشط' : 'غير نشط'}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 space-y-3">
                    <button
                      onClick={() => {
                        setSelectedVariant(selectedVariantForModal)
                        setShowVariantModal(false)
                      }}
                      className="w-full bg-soft-beige text-charcoal px-6 py-3 rounded-lg font-medium hover:bg-soft-beige/90 transition-colors"
                    >
                      اختر هذا المتغير
                    </button>
                    
                    {selectedVariantForModal.is_active && selectedVariantForModal.available_quantity > 0 && (
                      <button
                        onClick={() => {
                          setSelectedVariant(selectedVariantForModal)
                          setShowVariantModal(false)
                          handleAddToCart()
                        }}
                        className="w-full bg-charcoal text-white px-6 py-3 rounded-lg font-medium hover:bg-charcoal/90 transition-colors"
                      >
                        أضف إلى السلة
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="grid grid-cols-2 gap-4 text-sm text-stone">
                  <div>
                    <span className="font-medium">معرف المتغير:</span> {selectedVariantForModal.id}
                  </div>
                  <div>
                    <span className="font-medium">معرف المنتج:</span> {selectedVariantForModal.product_id}
                  </div>
                  <div>
                    <span className="font-medium">تاريخ الإنشاء:</span> {selectedVariantForModal.created_at ? new Date(selectedVariantForModal.created_at).toLocaleDateString() : 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">آخر تحديث:</span> {selectedVariantForModal.updated_at ? new Date(selectedVariantForModal.updated_at).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
