import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star } from "lucide-react"

export default function CollectionsPage() {
  const collections = [
    {
      id: "spring-summer",
      title: "Spring Summer 2024",
      subtitle: "Vibrant & Breathable",
      description: "Light fabrics and cheerful colors perfect for sunny adventures. Our spring collection features organic cottons and linens in playful prints.",
      image: "/api/placeholder/600/400",
      productCount: 24,
      badge: "New Arrival"
    },
    {
      id: "essentials",
      title: "Everyday Essentials",
      subtitle: "Comfort & Quality",
      description: "Timeless pieces that form the foundation of any child's wardrobe. Soft, durable, and designed for endless wear and washing.",
      image: "/api/placeholder/600/400",
      productCount: 18,
      badge: "Best Seller"
    },
    {
      id: "special-occasions",
      title: "Special Occasions",
      subtitle: "Elegant & Memorable",
      description: "Beautiful outfits for life's special moments. From family photos to holiday celebrations, these pieces create lasting memories.",
      image: "/api/placeholder/600/400",
      productCount: 15,
      badge: "Premium"
    },
    {
      id: "eco-friendly",
      title: "Eco-Friendly Collection",
      subtitle: "Sustainable & Gentle",
      description: "Made with the planet in mind. Organic materials, eco-friendly dyes, and sustainable production methods for conscious parents.",
      image: "/api/placeholder/600/400",
      productCount: 20,
      badge: "Eco"
    }
  ]

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-light text-charcoal">Collections</h1>
          <p className="text-lg text-stone max-w-2xl mx-auto">
            Discover our curated collections, each thoughtfully designed to meet the unique needs of your little ones while embodying our commitment to quality and sustainability.
          </p>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {collections.map((collection) => (
            <div key={collection.id} className="group">
              <div className="relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300">
                {/* Collection Image */}
                <div className="aspect-[3/2] bg-gradient-to-br from-soft-beige/20 to-stone/20 flex items-center justify-center relative">
                  <span className="text-stone text-lg">Collection Image</span>
                  
                  {/* Badge */}
                  {collection.badge && (
                    <div className="absolute top-6 left-6 bg-soft-beige text-charcoal px-4 py-2 rounded-full text-sm font-medium">
                      {collection.badge}
                    </div>
                  )}
                  
                  {/* Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Quick Info on Hover */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-sm mb-2">{collection.productCount} Products</p>
                    <p className="text-sm opacity-90">{collection.description}</p>
                  </div>
                </div>
                
                {/* Collection Info */}
                <div className="p-6 bg-warm-white">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-medium text-charcoal mb-1 group-hover:text-soft-beige transition-colors">
                        {collection.title}
                      </h3>
                      <p className="text-sm text-stone">{collection.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-stone mb-1">{collection.productCount} items</p>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-accent-gold text-accent-gold" />
                        ))}
                        <span className="text-xs text-stone ml-1">4.8</span>
                      </div>
                    </div>
                  </div>
                  
                  <Link href={`/collections/${collection.id}`}>
                    <Button variant="outline" className="w-full group-hover:bg-soft-beige group-hover:text-charcoal transition-colors">
                      Explore Collection
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Featured Section */}
        <div className="bg-cream rounded-3xl p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-light text-charcoal mb-4">
                Styling Tips & Inspiration
              </h2>
              <p className="text-stone mb-6">
                Get expert advice on mixing and matching pieces from our collections to create adorable, practical outfits for every occasion.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-soft-beige rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-charcoal text-sm">✓</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-charcoal">Layer Like a Pro</h4>
                    <p className="text-sm text-stone">Master the art of layering for changing weather and stylish looks</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-soft-beige rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-charcoal text-sm">✓</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-charcoal">Color Coordination</h4>
                    <p className="text-sm text-stone">Learn to pair colors and patterns for harmonious outfits</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-soft-beige rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-charcoal text-sm">✓</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-charcoal">Seasonal Transitions</h4>
                    <p className="text-sm text-stone">Adapt wardrobe essentials for year-round versatility</p>
                  </div>
                </div>
              </div>
              <Button size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
                View Style Guide
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-soft-beige/30 to-stone/30 rounded-2xl p-8">
                <div className="aspect-square bg-warm-white rounded-xl flex items-center justify-center">
                  <span className="text-stone text-lg">Style Guide Preview</span>
                </div>
              </div>
            </div>
          </div>
        </div>

              </div>
    </div>
  )
}
