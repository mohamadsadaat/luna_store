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
            { id: 1, name: "Baby Collection", slug: "baby" },
            { id: 2, name: "Toddler Adventure", slug: "toddler" },
            { id: 3, name: "Kids Style", slug: "kids" }
          ])
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        // Fallback categories if API fails
        setCategories([
          { id: 1, name: "Baby Collection", slug: "baby" },
          { id: 2, name: "Toddler Adventure", slug: "toddler" },
          { id: 3, name: "Kids Style", slug: "kids" }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return (
    <div className="bg-warm-white">
      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-3xl md:text-4xl font-light text-charcoal">Categories</h1>
            <p className="text-stone max-w-2xl mx-auto">
              Browse the main categories by age group
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soft-beige mx-auto mb-4"></div>
              <p className="text-stone">Loading categories...</p>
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
                      <p className="text-sm opacity-90">View Products</p>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <h3 className="text-lg font-medium text-charcoal">{category.name}</h3>
                    <p className="text-sm text-stone">{category.description || `Browse ${category.name} collection`}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/products">
              <Button variant="outline" size="lg">
                View All Products
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
