import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Home() {
  const categories = [
    {
      title: "Baby Collection",
      subtitle: "0-2 years",
      description: "Soft, gentle essentials for your littlest ones",
      href: "/category/baby",
    },
    {
      title: "Toddler Adventure",
      subtitle: "2-5 years",
      description: "Playful designs for curious explorers",
      href: "/category/toddler",
    },
    {
      title: "Kids Style",
      subtitle: "5-12 years",
      description: "Sophisticated fashion for growing personalities",
      href: "/category/kids",
    },
  ]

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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((category) => (
              <Link key={category.href} href={category.href} className="group">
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
