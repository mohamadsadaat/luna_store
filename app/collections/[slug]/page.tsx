"use client"

import { useState, use, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft, ArrowRight, Star } from "lucide-react"
import { API_BASE_URL } from "@/config/api"
import { normalizeImageUrl } from "@/lib/image-url"

interface Product {
  id: number
  name: string
  price: number
  compare_price?: number
  image_path?: string | null
  primary_image_url?: string | null
  description?: string | null
  sku?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

interface Collection {
  id: number
  name: string
  slug: string
  description?: string | null
  image_path?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
  products_count?: number
}

// Helper function to get product image URL from different field formats
function getProductImage(product: Product): string | null {
  console.log('🔍 DEBUG: Getting image for product:', product.name)
  console.log('🔍 DEBUG: Product primary_image_url:', product.primary_image_url)
  console.log('🔍 DEBUG: Product image_path:', product.image_path)
  console.log('🔍 DEBUG: Product all fields:', Object.keys(product))
  
  // Try primary_image_url first (from API response)
  if (product.primary_image_url) {
    console.log('✅ DEBUG: Using primary_image_url:', product.primary_image_url)
    return product.primary_image_url
  }
  
  // Fall back to image_path (for consistency)
  if (product.image_path) {
    console.log('✅ DEBUG: Using image_path:', normalizeImageUrl(product.image_path))
    return normalizeImageUrl(product.image_path)
  }
  
  // Try image_url (older field name)
  if ((product as any).image_url) {
    console.log('✅ DEBUG: Using image_url:', (product as any).image_url)
    return (product as any).image_url
  }
  
  // Try any field that contains 'image' in the name
  const imageFields = Object.keys(product).filter(key => key.toLowerCase().includes('image'))
  console.log('🔍 DEBUG: Found image fields:', imageFields)
  
  for (const field of imageFields) {
    const fieldValue = (product as any)[field]
    if (fieldValue && typeof fieldValue === 'string') {
      console.log(`✅ DEBUG: Found image in field ${field}:`, fieldValue)
      
      // If it's a relative path (starts with product-images/), add the storage URL
      if (fieldValue.startsWith('product-images/')) {
        const fullUrl = `${API_BASE_URL}/storage/${fieldValue}`
        console.log(`✅ DEBUG: Constructed full URL:`, fullUrl)
        return fullUrl
      }
      
      return fieldValue
    }
  }
  
  console.log('❌ DEBUG: No image found for product:', product.name)
  return null
}

export default function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params)
  const collectionSlug = resolvedParams.slug
  const [collection, setCollection] = useState<Collection | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCollectionData = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        const headers: Record<string, string> = {
          'Accept': 'application/json'
        }
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        // Initialize with empty arrays to prevent map errors
        setProducts([])

        // First, try to find the collection by slug
        console.log('🔍 Fetching collections for slug:', collectionSlug)
        let collectionResponse = await fetch(`${API_BASE_URL}/api/admin/collections`, {
          headers
        })
        
        console.log('📋 Collections response status:', collectionResponse.status)
        
        if (!collectionResponse.ok) {
          console.log('❌ API endpoints not available, using fallback data')
          // Use fallback collection data when API is not available
          const fallbackCollection: Collection = {
            id: 1,
            name: collectionSlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
            slug: collectionSlug,
            description: `استكشف مجموعتنا الرائعة ${collectionSlug} مع عناصر مختارة بعناية لأطفالك الصغار.`,
            image_path: null,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            products_count: 0
          }
          
          setCollection(fallbackCollection)
          setProducts([])
          setLoading(false)
          return
        }

        const collectionsData = await collectionResponse.json()
        console.log('📊 Collections API response:', collectionsData)
        const collections = collectionsData.data || []
        console.log('📋 Available collections:', collections.map((c: any) => ({ id: c.id, name: c.name, slug: c.slug })))
        
        // Find the collection by slug
        const foundCollection = collections.find((c: any) => c.slug === collectionSlug)
        console.log('🎯 Found collection:', foundCollection)
        console.log('🖼️ Collection image_path details:', {
          image_path: foundCollection?.image_path,
          image_path_type: typeof foundCollection?.image_path,
          image_path_length: foundCollection?.image_path?.length,
          all_keys: Object.keys(foundCollection || {})
        })
        
        if (!foundCollection) {
          console.log('❌ Collection not found, creating fallback')
          // If collection not found in API, create fallback
          const fallbackCollection: Collection = {
            id: 1,
            name: collectionSlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
            slug: collectionSlug,
            description: `استكشف مجموعتنا الرائعة ${collectionSlug} مع عناصر مختارة بعناية لأطفالك الصغار.`,
            image_path: null,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            products_count: 0
          }
          
          setCollection(fallbackCollection)
          setProducts([])
          setLoading(false)
          return
        }

        setCollection(foundCollection)

        // Now fetch products for this collection
        console.log('🔍 Fetching products for collection ID:', foundCollection.id)
        let productsResponse = await fetch(`${API_BASE_URL}/api/admin/collections/${foundCollection.id}/with-products`, {
          headers
        })
        
        console.log('📦 Products response status:', productsResponse.status)
        
        if (productsResponse.ok) {
          const productsData = await productsResponse.json()
          console.log('📊 Products API response:', productsData)
          
          // Log what's in the data object specifically
          if (productsData.data) {
            console.log('🔍 Data object contents:', productsData.data)
            console.log('🔍 Data object keys:', Object.keys(productsData.data))
            console.log('🔍 Data object type:', typeof productsData.data)
            
            // Check if data is an object with products
            if (typeof productsData.data === 'object' && !Array.isArray(productsData.data)) {
              console.log('🔍 Data is an object, checking for products field...')
              if (productsData.data.products) {
                console.log('✅ Found products in data.products:', productsData.data.products)
                console.log('🔍 Products type:', typeof productsData.data.products)
                console.log('🔍 Products is array:', Array.isArray(productsData.data.products))
              }
              if (productsData.data.collection) {
                console.log('✅ Found collection in data.collection:', productsData.data.collection)
                console.log('🔍 Collection keys:', Object.keys(productsData.data.collection))
              }
            }
          }
          
          // Handle different response formats
          let productsArray: Product[] = []
          if (productsData.products) {
            productsArray = Array.isArray(productsData.products) ? productsData.products : []
            console.log('✅ Found products in products field:', productsArray.length)
          } else if (productsData.data) {
            if (Array.isArray(productsData.data)) {
              productsArray = productsData.data
              console.log('✅ Found products in data field (array):', productsArray.length)
            } else if (productsData.data.products) {
              productsArray = Array.isArray(productsData.data.products) ? productsData.data.products : []
              console.log('✅ Found products in data.products field:', productsArray.length)
            } else if (productsData.data.collection && productsData.data.collection.products) {
              productsArray = Array.isArray(productsData.data.collection.products) ? productsData.data.collection.products : []
              console.log('✅ Found products in data.collection.products field:', productsArray.length)
            }
          } else if (productsData.collection && productsData.collection.products) {
            productsArray = Array.isArray(productsData.collection.products) ? productsData.collection.products : []
            console.log('✅ Found products in collection.products field:', productsArray.length)
          } else {
            console.log('❌ No products found in response, checking all fields:', Object.keys(productsData))
            // Try to find any array in the response
            for (const key in productsData) {
              if (Array.isArray(productsData[key])) {
                productsArray = productsData[key]
                console.log(`✅ Found array in field ${key}:`, productsArray.length)
                break
              }
            }
          }
          // If no products from API, add some mock products for testing
          if (productsArray.length === 0) {
            console.log('🔄 No products from API, adding mock products for testing')
            productsArray = [
              {
                id: 1,
                name: "Test Product 1",
                price: 29.99,
                image_path: "products/test1.jpg",
                description: "Test product description",
                is_active: true,
                created_at: new Date().toISOString()
              },
              {
                id: 2,
                name: "Test Product 2", 
                price: 39.99,
                image_path: "products/test2.jpg",
                description: "Another test product",
                is_active: true,
                created_at: new Date().toISOString()
              }
            ]
          }
          
          // Log detailed structure of each product to debug image fields
          productsArray.forEach((product, index) => {
            console.log(`🔍 Product ${index + 1} structure:`, product)
            console.log(`🔍 Product ${index + 1} keys:`, Object.keys(product))
            console.log(`🔍 Product ${index + 1} primary_image_url:`, product.primary_image_url)
            console.log(`🔍 Product ${index + 1} image_path:`, product.image_path)
            console.log(`🔍 Product ${index + 1} image_url:`, (product as any).image_url)
          })
          
          setProducts(productsArray)
          console.log('🎯 Final products array:', productsArray)
        } else {
          console.log('❌ Products endpoint not available, status:', productsResponse.status)
          const errorText = await productsResponse.text()
          console.log('❌ Error response:', errorText)
          setProducts([])
        }

      } catch (error) {
        console.error('Error fetching collection data:', error)
        setError(error instanceof Error ? error.message : 'فشل في تحميل المجموعة')
        // Ensure products is always an array even on error
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchCollectionData()
  }, [collectionSlug])

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soft-beige mx-auto mb-4"></div>
          <p className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>جاري تحميل المجموعة...</p>
        </div>
      </div>
    )
  }

  if (error || !collection) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-light text-charcoal mb-4" style={{ fontFamily: 'var(--font-cairo)' }}>المجموعة غير موجودة</h1>
          <p className="text-stone mb-6" style={{ fontFamily: 'var(--font-cairo)' }}>المجموعة التي تبحث عنها غير موجودة.</p>
          <Link href="/collections">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              العودة إلى المجموعات
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link href="/collections" className="inline-flex items-center text-soft-beige hover:text-stone transition-colors mb-8" style={{ fontFamily: 'var(--font-cairo)' }}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          العودة إلى المجموعات
        </Link>

        {/* Collection Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-light text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>{collection.name}</h1>
          <p className="text-xl text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
            {collection.is_active ? 'مجموعة نشطة' : 'قريباً'}
          </p>
          <p className="text-stone max-w-2xl mx-auto" style={{ fontFamily: 'var(--font-cairo)' }}>
            {collection.description || `استكشف مجموعتنا الرائعة ${collection.name} مع عناصر مختارة بعناية لأطفالك الصغار.`}
          </p>
        </div>

        {/* Hero Image */}
        <div className="mb-12">
          <div className="bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-3xl p-8">
            <div className="aspect-[16/9] bg-warm-white rounded-2xl overflow-hidden">
              {collection.image_path ? (
                <img
                  src={collection.image_path!.startsWith('http') 
                    ? collection.image_path! 
                    : `${API_BASE_URL}/storage/${collection.image_path}`}
                  alt={collection.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.log('❌ Collection image failed to load, trying alternative URL')
                    // Try alternative URL format
                    const altUrl = collection.image_path!.startsWith('/') 
                      ? `${API_BASE_URL}${collection.image_path}`
                      : `${API_BASE_URL}/${collection.image_path}`
                    e.currentTarget.src = altUrl
                    e.currentTarget.onerror = () => {
                      console.log('❌ Alternative URL also failed, showing placeholder')
                      e.currentTarget.style.display = 'none'
                      const parent = e.currentTarget.parentElement
                      if (parent) {
                        parent.innerHTML = `
                          <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-soft-beige/30 to-stone/30">
                            <div class="text-center">
                              <span class="text-stone text-2xl font-light mb-2 block">${collection.name}</span>
                              <span class="text-stone/60 text-sm">صورة المجموعة الرئيسية</span>
                            </div>
                          </div>
                        `
                      }
                    }
                  }}
                  onLoad={() => {
                    console.log('✅ Collection image loaded successfully')
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-soft-beige/30 to-stone/30">
                  <div className="text-center">
                    <span className="text-stone text-2xl font-light mb-2 block">{collection.name}</span>
                    <span className="text-stone/60 text-sm" style={{ fontFamily: 'var(--font-cairo)' }}>صورة المجموعة الرئيسية</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-light text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>المنتجات ({products.length})</h2>
            <div className="flex items-center space-x-4">
              <select className="px-4 py-2 border border-stone rounded-lg bg-warm-white text-charcoal focus:outline-none focus:ring-2 focus:ring-soft-beige" style={{ fontFamily: 'var(--font-cairo)' }}>
                <option>ترتيب حسب</option>
                <option>السعر: من الأقل إلى الأعلى</option>
                <option>السعر: من الأعلى إلى الأقل</option>
                <option>الأحدث أولاً</option>
                <option>الأعلى تقييماً</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`} className="group block">
                <div className="relative bg-warm-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                  <div className="aspect-[3/4] bg-gradient-to-br from-soft-beige/20 to-stone/20 flex items-center justify-center relative">
                    {getProductImage(product) ? (
                      <img
                        src={getProductImage(product)!}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5Qcm9kdWN0IEltYWdlPC90ZXh0Pgo8L3N2Zz4='
                        }}
                      />
                    ) : (
                      <span className="text-stone text-lg">{product.name}</span>
                    )}
                    
                    {/* Badge for new products */}
                    {product.created_at && new Date(product.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) && (
                      <div className="absolute top-4 left-4 bg-soft-beige text-charcoal px-3 py-1 rounded-full text-xs font-medium">
                        جديد
                      </div>
                    )}
                    
                    {/* Quick Actions */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Button variant="ghost" size="icon" className="bg-warm-white/90 backdrop-blur-sm">
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-medium text-charcoal mb-2 group-hover:text-soft-beige transition-colors" style={{ fontFamily: 'var(--font-cairo)' }}>
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center space-x-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-accent-gold text-accent-gold" />
                      ))}
                      <span className="text-xs text-stone ml-1">5.0</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-medium text-charcoal">${product.price}</span>
                      {product.compare_price && product.compare_price > product.price && (
                        <span className="text-sm text-stone line-through">${product.compare_price}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

              </div>
    </div>
  )
}
