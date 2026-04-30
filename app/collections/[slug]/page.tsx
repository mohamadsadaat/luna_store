"use client"

import { useState, use } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft, ArrowRight, Star } from "lucide-react"

interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  rating: number
  badge?: string
}

const mockCollectionProducts: Record<string, Product[]> = {
  "spring-summer": [
    {
      id: "1",
      name: "Floral Summer Dress",
      price: 68,
      originalPrice: 85,
      image: "/api/placeholder/300/400",
      rating: 4.9,
      badge: "New"
    },
    {
      id: "2",
      name: "Linen Shorts Set",
      price: 52,
      image: "/api/placeholder/300/400",
      rating: 4.7
    },
    {
      id: "3",
      name: "Cotton Sun Hat",
      price: 24,
      image: "/api/placeholder/300/400",
      rating: 4.8
    },
    {
      id: "4",
      name: "Seersucker Romper",
      price: 45,
      image: "/api/placeholder/300/400",
      rating: 4.6
    }
  ],
  "essentials": [
    {
      id: "5",
      name: "Organic Cotton Bodysuit",
      price: 32,
      originalPrice: 45,
      image: "/api/placeholder/300/400",
      rating: 4.8,
      badge: "Best Seller"
    },
    {
      id: "6",
      name: "Basic Tee Set",
      price: 38,
      image: "/api/placeholder/300/400",
      rating: 4.7
    },
    {
      id: "7",
      name: "Cozy Leggings",
      price: 28,
      image: "/api/placeholder/300/400",
      rating: 4.9
    },
    {
      id: "8",
      name: "Soft Knit Sweater",
      price: 55,
      image: "/api/placeholder/300/400",
      rating: 4.8
    }
  ],
  "special-occasions": [
    {
      id: "9",
      name: "Silk Party Dress",
      price: 120,
      originalPrice: 150,
      image: "/api/placeholder/300/400",
      rating: 4.9,
      badge: "Premium"
    },
    {
      id: "10",
      name: "Formal Suit Set",
      price: 95,
      image: "/api/placeholder/300/400",
      rating: 4.7
    },
    {
      id: "11",
      name: "Lace Christening Gown",
      price: 180,
      image: "/api/placeholder/300/400",
      rating: 5.0
    },
    {
      id: "12",
      name: "Holiday Velvet Dress",
      price: 85,
      image: "/api/placeholder/300/400",
      rating: 4.8
    }
  ],
  "eco-friendly": [
    {
      id: "13",
      name: "Bamboo Pajama Set",
      price: 52,
      image: "/api/placeholder/300/400",
      rating: 5.0,
      badge: "Eco"
    },
    {
      id: "14",
      name: "Organic Cotton Onesie",
      price: 35,
      image: "/api/placeholder/300/400",
      rating: 4.8
    },
    {
      id: "15",
      name: "Recycled Polyester Jacket",
      price: 78,
      image: "/api/placeholder/300/400",
      rating: 4.7
    },
    {
      id: "16",
      name: "Hemp Blend Pants",
      price: 42,
      image: "/api/placeholder/300/400",
      rating: 4.6
    }
  ]
}

const collectionInfo: Record<string, {
  title: string
  subtitle: string
  description: string
}> = {
  "spring-summer": {
    title: "Spring Summer 2024",
    subtitle: "Vibrant & Breathable",
    description: "Light fabrics and cheerful colors perfect for sunny adventures. Our spring collection features organic cottons and linens in playful prints."
  },
  "essentials": {
    title: "Everyday Essentials",
    subtitle: "Comfort & Quality",
    description: "Timeless pieces that form the foundation of any child's wardrobe. Soft, durable, and designed for endless wear and washing."
  },
  "special-occasions": {
    title: "Special Occasions",
    subtitle: "Elegant & Memorable",
    description: "Beautiful outfits for life's special moments. From family photos to holiday celebrations, these pieces create lasting memories."
  },
  "eco-friendly": {
    title: "Eco-Friendly Collection",
    subtitle: "Sustainable & Gentle",
    description: "Made with the planet in mind. Organic materials, eco-friendly dyes, and sustainable production methods for conscious parents."
  }
}

export default function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params)
  const collectionSlug = resolvedParams.slug
  const products = mockCollectionProducts[collectionSlug] || []
  const info = collectionInfo[collectionSlug]

  if (!info) {
    return (
      <div className="min-h-screen bg-warm-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-light text-charcoal mb-4">Collection Not Found</h1>
          <p className="text-stone mb-6">The collection you're looking for doesn't exist.</p>
          <Link href="/collections">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Collections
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
        <Link href="/collections" className="inline-flex items-center text-soft-beige hover:text-stone transition-colors mb-8">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Collections
        </Link>

        {/* Collection Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-light text-charcoal">{info.title}</h1>
          <p className="text-xl text-stone">{info.subtitle}</p>
          <p className="text-stone max-w-2xl mx-auto">{info.description}</p>
        </div>

        {/* Hero Image */}
        <div className="mb-12">
          <div className="bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-3xl p-8">
            <div className="aspect-[16/9] bg-warm-white rounded-2xl flex items-center justify-center">
              <span className="text-stone text-xl">Collection Hero Image</span>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-light text-charcoal">
              {products.length} Products
            </h2>
            <div className="flex items-center space-x-4">
              <label className="text-sm text-stone">Sort by:</label>
              <select className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige">
                <option>Featured</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`} className="group block">
                <div className="relative bg-warm-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                  <div className="aspect-[3/4] bg-gradient-to-br from-soft-beige/20 to-stone/20 flex items-center justify-center relative">
                    <span className="text-stone text-lg">Product Image</span>
                    
                    {/* Badge */}
                    {product.badge && (
                      <div className="absolute top-4 left-4 bg-soft-beige text-charcoal px-3 py-1 rounded-full text-xs font-medium">
                        {product.badge}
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
                    <h3 className="font-medium text-charcoal mb-2 group-hover:text-soft-beige transition-colors">
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center space-x-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-accent-gold text-accent-gold' : 'text-stone'}`} />
                      ))}
                      <span className="text-xs text-stone ml-1">{product.rating}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-medium text-charcoal">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-stone line-through">${product.originalPrice}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Collection Features */}
        <div className="bg-cream rounded-3xl p-8 md:p-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-light text-charcoal mb-4">Collection Highlights</h2>
            <p className="text-stone">What makes this collection special</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌱</span>
              </div>
              <h3 className="font-medium text-charcoal mb-2">Premium Materials</h3>
              <p className="text-sm text-stone">
                {collectionSlug === "eco-friendly" 
                  ? "100% sustainable and eco-friendly materials"
                  : "High-quality fabrics that are gentle on sensitive skin"
                }
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✨</span>
              </div>
              <h3 className="font-medium text-charcoal mb-2">Thoughtful Design</h3>
              <p className="text-sm text-stone">
                Every detail considered for comfort, style, and practicality
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎨</span>
              </div>
              <h3 className="font-medium text-charcoal mb-2">Timeless Style</h3>
              <p className="text-sm text-stone">
                Classic designs that won't go out of style
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <Link href="/category/baby">
            <Button size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
              Shop All Products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
