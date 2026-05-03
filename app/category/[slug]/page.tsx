"use client"

import { useState, use } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, SlidersHorizontal, X } from "lucide-react"
import { formatMoney } from "@/lib/money"

interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  category: string
  ageGroup: string
  gender: string[]
  colors: string[]
  sizes: string[]
  rating: number
  badge?: string
}

const mockProducts: Product[] = [
  {
    id: "1",
    name: "Organic Cotton Bodysuit",
    price: 32,
    originalPrice: 45,
    image: "/api/placeholder/300/400",
    category: "baby",
    ageGroup: "0-12 months",
    gender: ["unisex", "girl", "boy"],
    colors: ["white", "cream", "pink"],
    sizes: ["0-3m", "3-6m", "6-12m"],
    rating: 4.8,
    badge: "Best Seller"
  },
  {
    id: "2",
    name: "Linen Summer Dress",
    price: 68,
    image: "/api/placeholder/300/400",
    category: "toddler",
    ageGroup: "2-4 years",
    gender: ["girl"],
    colors: ["floral", "blue", "yellow"],
    sizes: ["2T", "3T", "4T"],
    rating: 4.9,
    badge: "New"
  },
  {
    id: "3",
    name: "Merino Wool Cardigan",
    price: 85,
    originalPrice: 110,
    image: "/api/placeholder/300/400",
    category: "kids",
    ageGroup: "5-8 years",
    gender: ["unisex", "girl", "boy"],
    colors: ["gray", "navy", "cream"],
    sizes: ["5", "6", "7", "8"],
    rating: 4.7,
    badge: "Limited"
  },
  {
    id: "4",
    name: "Bamboo Pajama Set",
    price: 52,
    image: "/api/placeholder/300/400",
    category: "baby",
    ageGroup: "6-18 months",
    gender: ["unisex"],
    colors: ["star", "moon", "cloud"],
    sizes: ["6-12m", "12-18m"],
    rating: 5.0,
    badge: "Eco-Friendly"
  },
  {
    id: "5",
    name: "Denim Overalls",
    price: 75,
    image: "/api/placeholder/300/400",
    category: "toddler",
    ageGroup: "3-5 years",
    gender: ["boy", "unisex"],
    colors: ["blue", "black"],
    sizes: ["3T", "4T", "5"],
    rating: 4.6
  },
  {
    id: "6",
    name: "Silk Party Dress",
    price: 120,
    originalPrice: 150,
    image: "/api/placeholder/300/400",
    category: "kids",
    ageGroup: "8-12 years",
    gender: ["girl"],
    colors: ["rose", "lavender", "pearl"],
    sizes: ["8", "10", "12"],
    rating: 4.9,
    badge: "Premium"
  }
]

const filters = {
  gender: ["unisex", "girl", "boy"],
  size: ["0-3m", "3-6m", "6-12m", "12-18m", "2T", "3T", "4T", "5", "6", "7", "8", "10", "12"],
  color: ["white", "cream", "pink", "blue", "yellow", "gray", "navy", "floral", "star", "moon", "cloud", "black", "rose", "lavender", "pearl"],
  price: [
    { label: `Under ${formatMoney(50, { decimals: 0 })}`, min: 0, max: 50 },
    { label: `${formatMoney(50, { decimals: 0 })} - ${formatMoney(75, { decimals: 0 })}`, min: 50, max: 75 },
    { label: `${formatMoney(75, { decimals: 0 })} - ${formatMoney(100, { decimals: 0 })}`, min: 75, max: 100 },
    { label: `Over ${formatMoney(100, { decimals: 0 })}`, min: 100, max: Infinity }
  ]
}

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params)
  const [selectedFilters, setSelectedFilters] = useState({
    gender: [] as string[],
    size: [] as string[],
    color: [] as string[],
    price: [] as { min: number; max: number }[]
  })
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [sortBy, setSortBy] = useState("featured")

  const categoryTitle = resolvedParams.slug.charAt(0).toUpperCase() + resolvedParams.slug.slice(1)

  const filteredProducts = mockProducts.filter(product => {
    if (product.category !== resolvedParams.slug) return false
    
    if (selectedFilters.gender.length > 0 && !selectedFilters.gender.some(g => product.gender.includes(g))) {
      return false
    }
    
    if (selectedFilters.size.length > 0 && !selectedFilters.size.some(s => product.sizes.includes(s))) {
      return false
    }
    
    if (selectedFilters.color.length > 0 && !selectedFilters.color.some(c => product.colors.includes(c))) {
      return false
    }
    
    if (selectedFilters.price.length > 0) {
      const inPriceRange = selectedFilters.price.some(range => 
        product.price >= range.min && product.price <= range.max
      )
      if (!inPriceRange) return false
    }
    
    return true
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price
      case "price-high":
        return b.price - a.price
      case "rating":
        return b.rating - a.rating
      case "name":
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })

  const handleFilterChange = (filterType: keyof typeof selectedFilters, value: any) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterType]: prev[filterType].includes(value)
        ? prev[filterType].filter(item => item !== value)
        : [...prev[filterType], value]
    }))
  }

  const clearFilters = () => {
    setSelectedFilters({
      gender: [],
      size: [],
      color: [],
      price: []
    })
  }

  const activeFilterCount = Object.values(selectedFilters).reduce((count, filterArray) => 
    count + filterArray.length, 0
  )

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-light text-charcoal mb-2">
            {categoryTitle === "Baby" && "Baby Collection"}
            {categoryTitle === "Toddler" && "Toddler Adventure"}
            {categoryTitle === "Kids" && "Kids Style"}
          </h1>
          <p className="text-stone">
            {filteredProducts.length} products found
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className={`${isFilterOpen ? 'fixed inset-0 z-40 bg-warm-white' : 'hidden lg:block'} lg:relative lg:w-64 lg:flex-shrink-0`}>
            <div className="h-full overflow-y-auto p-6 lg:p-0">
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <h2 className="text-lg font-medium text-charcoal">Filters</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFilterOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {activeFilterCount > 0 && (
                <div className="mb-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear All Filters ({activeFilterCount})
                  </Button>
                </div>
              )}

              <div className="space-y-6">
                {/* Gender Filter */}
                <div>
                  <h3 className="font-medium text-charcoal mb-3">Gender</h3>
                  <div className="space-y-2">
                    {filters.gender.map(gender => (
                      <label key={gender} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedFilters.gender.includes(gender)}
                          onChange={() => handleFilterChange('gender', gender)}
                          className="rounded border-border text-soft-beige focus:ring-soft-beige"
                        />
                        <span className="text-sm text-stone capitalize">{gender}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Size Filter */}
                <div>
                  <h3 className="font-medium text-charcoal mb-3">Size</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filters.size.map(size => (
                      <label key={size} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedFilters.size.includes(size)}
                          onChange={() => handleFilterChange('size', size)}
                          className="rounded border-border text-soft-beige focus:ring-soft-beige"
                        />
                        <span className="text-sm text-stone">{size}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Color Filter */}
                <div>
                  <h3 className="font-medium text-charcoal mb-3">Color</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filters.color.map(color => (
                      <label key={color} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedFilters.color.includes(color)}
                          onChange={() => handleFilterChange('color', color)}
                          className="rounded border-border text-soft-beige focus:ring-soft-beige"
                        />
                        <span className="text-sm text-stone capitalize">{color}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Filter */}
                <div>
                  <h3 className="font-medium text-charcoal mb-3">Price</h3>
                  <div className="space-y-2">
                    {filters.price.map(range => (
                      <label key={range.label} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedFilters.price.some(r => r.min === range.min && r.max === range.max)}
                          onChange={() => handleFilterChange('price', range)}
                          className="rounded border-border text-soft-beige focus:ring-soft-beige"
                        />
                        <span className="text-sm text-stone">{range.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Mobile Filter Button & Sort */}
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="outline"
                onClick={() => setIsFilterOpen(true)}
                className="lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-2 bg-soft-beige text-charcoal px-2 py-0.5 rounded-full text-xs">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              <div className="flex items-center space-x-4">
                <label className="text-sm text-stone">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-border rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-soft-beige"
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="name">Name: A-Z</option>
                </select>
              </div>
            </div>

            {/* Products */}
            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedProducts.map((product, index) => (
                  <Link key={index} href={`/product/${product.id}`} className="group block">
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
                        
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <span key={i} className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'text-accent-gold' : 'text-stone'}`}>
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-xs text-stone">({product.rating})</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-medium text-charcoal">{formatMoney(product.price)}</span>
                          {product.originalPrice && (
                            <span className="text-sm text-stone line-through">{formatMoney(product.originalPrice)}</span>
                          )}
                        </div>
                      </div>
                    </div>
              </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-stone mb-4">No products found matching your filters.</p>
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
