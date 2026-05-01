"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star } from "lucide-react"
import { API_BASE_URL } from "@/config/api"
import { useState, useEffect } from "react"
import { normalizeImageUrl } from "@/lib/image-url"

interface Collection {
  id: number
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
  products_count?: number
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        const headers: Record<string, string> = {
          'Accept': 'application/json'
        }
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        // Try to fetch from public collections endpoint first
        let response = await fetch(`${API_BASE_URL}/api/admin/collections`, {
          headers
        })
        
        // If public endpoint doesn't exist, try admin endpoint
        if (!response.ok) {
          response = await fetch(`${API_BASE_URL}/api/admin/collections`, {
            headers
          })
        }
        
        if (response.ok) {
          const data = await response.json()
          setCollections(data.data || [])
        } else {
          console.log('Collections endpoint not available, using fallback')
          // Fallback collections if API fails
          setCollections([
            {
              id: 1,
              name: "ربيع صيف 2024",
              slug: "spring-summer-2024",
              description: "أقمشة خفيفة وألوان زاهية مثالية للمغامرات المشمسة. تشتمل مجموعتنا الربيعية على الأقطان العضوية والكتان في طباعات مرحبة.",
              image_url: null,
              is_active: true,
              products_count: 24
            },
            {
              id: 2,
              name: "الأساسيات اليومية",
              slug: "everyday-essentials",
              description: "قطع خالدة تشكل أساس أي خزانة طفل. ناعمة، متينة، ومصممة للارتداء والغسل اللانهائي.",
              image_url: null,
              is_active: true,
              products_count: 18
            },
            {
              id: 3,
              name: "المناسبات الخاصة",
              slug: "special-occasions",
              description: "أزياء جميلة لللحظات الخاصة في الحياة. من الصور العائلية إلى الاحتفالات العطلات، هذه القطع تخلق ذكريات دائمة.",
              image_url: null,
              is_active: true,
              products_count: 15
            },
            {
              id: 4,
              name: "مجموعة صديقة للبيئة",
              slug: "eco-friendly-collection",
              description: "مصنوعة مع أخذ الكوكب في الاعتبار. مواد عضوية، أصباغ صديقة للبيئة، وطرق إنتاج مستدامة للآباء الواعين.",
              image_url: null,
              is_active: true,
              products_count: 20
            }
          ])
        }
      } catch (error) {
        console.error('Error fetching collections:', error)
        // Fallback collections if API fails
        setCollections([
          {
            id: 1,
            name: "Spring Summer 2024",
            slug: "spring-summer-2024",
            description: "Light fabrics and cheerful colors perfect for sunny adventures. Our spring collection features organic cottons and linens in playful prints.",
            image_url: null,
            is_active: true,
            products_count: 24
          },
          {
            id: 2,
            name: "Everyday Essentials",
            slug: "everyday-essentials",
            description: "Timeless pieces that form the foundation of any child's wardrobe. Soft, durable, and designed for endless wear and washing.",
            image_url: null,
            is_active: true,
            products_count: 18
          },
          {
            id: 3,
            name: "Special Occasions",
            slug: "special-occasions",
            description: "Beautiful outfits for life's special moments. From family photos to holiday celebrations, these pieces create lasting memories.",
            image_url: null,
            is_active: true,
            products_count: 15
          },
          {
            id: 4,
            name: "Eco-Friendly Collection",
            slug: "eco-friendly-collection",
            description: "Made with the planet in mind. Organic materials, eco-friendly dyes, and sustainable production methods for conscious parents.",
            image_url: null,
            is_active: true,
            products_count: 20
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchCollections()
  }, [])

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-light text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>المجموعات</h1>
          <p className="text-lg text-stone max-w-2xl mx-auto" style={{ fontFamily: 'var(--font-cairo)' }}>
            اكتشف مجموعاتنا المختارة، كل منها مصممة بعناية لتلبية الاحتياجات الفريدة لأطفالك مع تجسيد التزامنا بالجودة والاستدامة.
          </p>
        </div>

        {/* Collections Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soft-beige mx-auto mb-4"></div>
            <p className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>جاري تحميل المجموعات...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {collections.map((collection) => (
              <div key={collection.id} className="group">
                <div className="relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300">
                  {/* Collection Image */}
                  <div className="aspect-[3/2] bg-gradient-to-br from-soft-beige/20 to-stone/20 flex items-center justify-center relative">
                    {collection.image_url && normalizeImageUrl(collection.image_url) ? (
                      <img
                        src={normalizeImageUrl(collection.image_url)!}
                        alt={collection.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5Db2xsZWN0aW9uIEltYWdlPC90ZXh0Pgo8L3N2Zz4='
                        }}
                      />
                    ) : (
                      <span className="text-stone text-lg">{collection.name}</span>
                    )}
                    
                    {/* Badge for new/featured collections */}
                    {collection.created_at && new Date(collection.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) && (
                      <div className="absolute top-6 left-6 bg-soft-beige text-charcoal px-4 py-2 rounded-full text-sm font-medium">
                        جديد
                      </div>
                    )}
                    
                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Quick Info on Hover */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <p className="text-sm mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>{collection.products_count || 0} منتج</p>
                      <p className="text-sm opacity-90" style={{ fontFamily: 'var(--font-cairo)' }}>{collection.description || `استكشف مجموعتنا ${collection.name}`}</p>
                    </div>
                  </div>
                  
                  {/* Collection Info */}
                  <div className="p-6 bg-warm-white">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-medium text-charcoal mb-1 group-hover:text-soft-beige transition-colors">
                          {collection.name}
                        </h3>
                        <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                          {collection.is_active ? 'مجموعة نشطة' : 'قريباً'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-stone mb-1" style={{ fontFamily: 'var(--font-cairo)' }}>{collection.products_count || 0} عنصر</p>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-accent-gold text-accent-gold" />
                          ))}
                          <span className="text-xs text-stone ml-1">4.8</span>
                        </div>
                      </div>
                    </div>
                    
                    <Link href={`/collections/${collection.slug}`}>
                      <Button variant="outline" className="w-full group-hover:bg-soft-beige group-hover:text-charcoal transition-colors">
                        استكشف المجموعة
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        
              </div>
    </div>
  )
}
