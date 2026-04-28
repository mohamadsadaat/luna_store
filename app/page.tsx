import Link from "next/link"
import { ArrowRight, Star, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Home() {
  const categories = [
    {
      title: "Baby Collection",
      subtitle: "0-2 years",
      description: "Soft, gentle essentials for your littlest ones",
      image: "/api/placeholder/400/500",
      href: "/category/baby"
    },
    {
      title: "Toddler Adventure",
      subtitle: "2-5 years", 
      description: "Playful designs for curious explorers",
      image: "/api/placeholder/400/500",
      href: "/category/toddler"
    },
    {
      title: "Kids Style",
      subtitle: "5-12 years",
      description: "Sophisticated fashion for growing personalities",
      image: "/api/placeholder/400/500",
      href: "/category/kids"
    }
  ]

  const featuredProducts = [
    {
      name: "Organic Cotton Romper",
      price: "$48",
      originalPrice: "$65",
      image: "/api/placeholder/300/400",
      rating: 4.8,
      badge: "Best Seller"
    },
    {
      name: "Linen Summer Dress",
      price: "$72",
      originalPrice: null,
      image: "/api/placeholder/300/400",
      rating: 4.9,
      badge: "New"
    },
    {
      name: "Merino Wool Cardigan",
      price: "$89",
      originalPrice: "$110",
      image: "/api/placeholder/300/400",
      rating: 4.7,
      badge: "Limited"
    },
    {
      name: "Bamboo Pajama Set",
      price: "$56",
      originalPrice: null,
      image: "/api/placeholder/300/400",
      rating: 5.0,
      badge: "Eco-Friendly"
    }
  ]

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-cream to-warm-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-light text-charcoal leading-tight">
                  Premium Fashion for
                  <span className="block font-medium text-soft-beige">Little Ones</span>
                </h1>
                <p className="text-lg text-stone max-w-lg">
                  Discover our curated collection of sustainable, comfortable, and beautifully crafted 
                  children's clothing that combines elegant design with playful charm.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
                  Shop New Arrivals
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg">
                  View Collections
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-4">
                <div>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-accent-gold text-accent-gold" />
                    ))}
                  </div>
                  <p className="text-sm text-stone mt-1">4.9/5 from 2,500+ reviews</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">Free Shipping</p>
                  <p className="text-sm text-stone">On orders over $75</p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-3xl p-8">
                <div className="bg-warm-white rounded-2xl p-4 shadow-lg">
                  <div className="aspect-square bg-cream rounded-xl flex items-center justify-center">
                    <span className="text-stone text-lg">Hero Image</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-light text-charcoal">Shop by Age</h2>
            <p className="text-stone max-w-2xl mx-auto">
              Carefully curated collections designed to meet the unique needs of every developmental stage
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((category, index) => (
              <Link key={index} href={category.href} className="group">
                <div className="relative overflow-hidden rounded-2xl bg-cream shadow-sm hover:shadow-lg transition-all duration-300">
                  <div className="aspect-[4/5] bg-gradient-to-br from-soft-beige/20 to-stone/20 flex items-center justify-center">
                    <span className="text-stone text-lg">Category Image</span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="text-xl font-medium mb-1">{category.title}</h3>
                    <p className="text-sm opacity-90">{category.subtitle}</p>
                  </div>
                </div>
                <div className="mt-4 text-center">
                  <h3 className="text-lg font-medium text-charcoal">{category.title}</h3>
                  <p className="text-sm text-stone mb-1">{category.subtitle}</p>
                  <p className="text-sm text-stone">{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-light text-charcoal">Featured Pieces</h2>
            <p className="text-stone max-w-2xl mx-auto">
              Our most loved pieces, chosen by parents and adored by little ones
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
              <Link key={index} href={`/product/${index + 1}`} className="group block">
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
                      <span className="text-lg font-medium text-charcoal">{product.price}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-stone line-through">{product.originalPrice}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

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

      {/* Features Section */}
      <section className="py-20 bg-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl">🌱</span>
              </div>
              <h3 className="text-lg font-medium text-charcoal">Sustainable Materials</h3>
              <p className="text-sm text-stone">
                Organic cotton, bamboo fibers, and eco-friendly production methods for a healthier planet.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl">✨</span>
              </div>
              <h3 className="text-lg font-medium text-charcoal">Premium Quality</h3>
              <p className="text-sm text-stone">
                Meticulously crafted with attention to detail, ensuring comfort and durability.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl">🎨</span>
              </div>
              <h3 className="text-lg font-medium text-charcoal">Timeless Design</h3>
              <p className="text-sm text-stone">
                Elegant, versatile pieces that transcend trends and create lasting memories.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
