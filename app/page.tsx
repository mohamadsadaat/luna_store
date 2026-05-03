"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { API_BASE_URL } from "@/config/api"
import { useState, useEffect } from "react"
import { normalizeImageUrl } from "@/lib/image-url"

interface Category {
  id: number
  name: string
  slug: string
  image_url?: string | null
  description?: string | null
}

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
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
          console.log('Categories endpoint not available, using fallback')
          // Fallback categories if API fails
          setCategories([
            { id: 1, name: "مجموعة الأطفال", slug: "baby" },
            { id: 2, name: "مغامرات الأطفال الصغار", slug: "toddler" },
            { id: 3, name: "أزياء الأطفال", slug: "kids" }
          ])
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        // Fallback categories if API fails
        setCategories([
          { id: 1, name: "مجموعة الأطفال", slug: "baby" },
          { id: 2, name: "مغامرات الأطفال الصغار", slug: "toddler" },
          { id: 3, name: "أزياء الأطفال", slug: "kids" }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return (
    <div className="bg-warm-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream via-warm-white to-soft-beige/10">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-10 left-10 w-32 h-32 bg-soft-beige/10 rounded-full blur-2xl"></div>
          <div className="absolute top-20 right-20 w-40 h-40 bg-accent-gold/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-1/4 w-24 h-24 bg-cream/50 rounded-full blur-xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center space-y-6 md:space-y-8">
            {/* Cute decorative icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-soft-beige/20 rounded-full mb-4">
              <span className="text-2xl">🌸</span>
            </div>
            
            {/* Main headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-charcoal leading-tight" style={{ fontFamily: 'var(--font-cairo)' }}>
              <span className="block">كنوز</span>
              <span className="block text-soft-beige font-medium">لطيفة</span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg md:text-xl text-stone max-w-3xl mx-auto leading-relaxed px-4" style={{ fontFamily: 'var(--font-cairo)' }}>
              اكتشف مجموعتنا المختارة من ملابس الأطفال والأطفال الفاخرة،
              حيث يلتقي الراحة بالسحر في كل غرزة.
            </p>
            
            {/* Call-to-action buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
              <Link href="/products">
                <Button className="bg-soft-beige hover:bg-soft-beige/90 text-white px-8 py-3 rounded-full text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                  تسوق الآن
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/collections">
                <Button variant="outline" className="border-soft-beige text-soft-beige hover:bg-soft-beige hover:text-white px-8 py-3 rounded-full text-lg font-medium transition-all duration-300">
                  المجموعات
                </Button>
              </Link>
            </div>
            
            {/* Decorative elements */}
            <div className="flex items-center justify-center space-x-8 mt-12 opacity-60">
              <span className="text-3xl animate-float float-delay-1">🧸</span>
              <span className="text-2xl animate-float animate-float-slow float-delay-2">🎀</span>
              <span className="text-3xl animate-float animate-float-fast float-delay-3">🌙</span>
              <span className="text-2xl animate-float animate-float-slow float-delay-4">⭐</span>
              <span className="text-3xl animate-float float-delay-5">🧺</span>
            </div>
          </div>
        </div>
        
        {/* Bottom wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-12 text-warm-white" viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 48C144 32 288 16 432 16C576 16 720 32 864 32C1008 32 1152 16 1296 16C1440 16 1440 48 1440 48V0H0V48Z" fill="currentColor" opacity="0.3"/>
            <path d="M0 48C144 40 288 32 432 32C576 32 720 40 864 40C1008 40 1152 32 1296 32C1440 32 1440 48 1440 48V0H0V48Z" fill="currentColor"/>
          </svg>
        </div>
      </section>

      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-3xl md:text-4xl font-light text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>الفئات</h1>
            <p className="text-stone max-w-2xl mx-auto" style={{ fontFamily: 'var(--font-cairo)' }}>
              تصفح الفئات الرئيسية حسب الفئة العمرية
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soft-beige mx-auto mb-4"></div>
              <p className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>جاري تحميل الفئات...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {categories.map((category) => (
                <Link key={category.id} href={`/products?category_id=${category.id}`} className="group">
                  <div className="relative overflow-hidden rounded-2xl bg-cream shadow-sm hover:shadow-lg transition-all duration-300">
                    <div className="aspect-[4/5] bg-gradient-to-br from-soft-beige/20 to-stone/20 relative">
                      {category.image_url && normalizeImageUrl(category.image_url) ? (
                        <img
                          src={normalizeImageUrl(category.image_url)!}
                          alt={category.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5DYXRlZ29yeSBJbWFnZTwvdGV4dD4KPC9zdmc+'
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-stone text-lg">{category.name}</span>
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <h3 className="text-xl font-medium mb-1">{category.name}</h3>
                      <p className="text-sm opacity-90" style={{ fontFamily: 'var(--font-cairo)' }}>عرض المنتجات</p>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <h3 className="text-lg font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>{category.name}</h3>
                    <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>{category.description || `تصفح مجموعة ${category.name}`}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/products">
              <Button 
                variant="outline" 
                size="lg"
                className="border-2 border-charcoal hover:border-accent-gold transition-all duration-300 animate-button-glow"
              >
                عرض كل المنتجات
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal text-stone">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-soft-beige">
                  <span className="text-sm font-bold text-charcoal">BB</span>
                </div>
                <span className="text-lg font-semibold text-warm-white" style={{ fontFamily: 'var(--font-cairo)' }}>Baby boss</span>
              </div>
              <p className="text-stone/80 max-w-md" style={{ fontFamily: 'var(--font-cairo)' }}>
                اكتشف مجموعتنا المختارة من ملابس الأطفال والأطفال الفاخرة،
                حيث يلتقي الراحة بالسحر في كل غرزة.
              </p>
              <div className="flex items-center space-x-4 mt-6">
                <span className="text-2xl">🌸</span>
                <span className="text-2xl">🧸</span>
                <span className="text-2xl">🎀</span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-warm-white font-medium mb-4" style={{ fontFamily: 'var(--font-cairo)' }}>روابط سريعة</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="text-stone/80 hover:text-soft-beige transition-colors">
                    الرئيسية
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="text-stone/80 hover:text-soft-beige transition-colors">
                    المجموعات
                  </Link>
                </li>
                <li>
                  <Link href="/products" className="text-stone/80 hover:text-soft-beige transition-colors">
                    كل المنتجات
                  </Link>
                </li>
                              </ul>
            </div>

            {/* Customer Care */}
            <div>
              <h3 className="text-warm-white font-medium mb-4" style={{ fontFamily: 'var(--font-cairo)' }}>خدمة العملاء</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="text-stone/80 hover:text-soft-beige transition-colors">
                    من نحن
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-stone/80 hover:text-soft-beige transition-colors">
                    اتصل بنا
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="text-stone/80 hover:text-soft-beige transition-colors">
                    الشحن والمرتجعات
                  </Link>
                </li>
                <li>
                  <Link href="/size-guide" className="text-stone/80 hover:text-soft-beige transition-colors">
                    دليل المقاسات
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom section */}
          <div className="border-t border-stone/20 mt-12 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-stone/60 text-sm">
                © 2024 بيبي بوس. جميع الحقوق محفوظة.
              </p>
              <div className="flex items-center space-x-6 mt-4 md:mt-0">
                <Link href="/privacy" className="text-stone/60 hover:text-soft-beige text-sm transition-colors">
                  سياسة الخصوصية
                </Link>
                <Link href="/terms" className="text-stone/60 hover:text-soft-beige text-sm transition-colors">
                  شروط الخدمة
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
