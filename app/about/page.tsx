import { Star, Heart, Award, Users, Globe, Leaf } from "lucide-react"

export default function AboutPage() {
  const milestones = [
    {
      year: "2019",
      title: "Our Beginning",
      description: "Started with a simple mission: to create beautiful, sustainable children's clothing that parents could trust."
    },
    {
      year: "2021",
      title: "First Boutique",
      description: "Opened our flagship store in New York, bringing our vision to life in a physical space."
    },
    {
      year: "2023",
      title: "Sustainability Milestone",
      description: "Achieved 100% organic certification for all our core products and became carbon-neutral."
    },
    {
      year: "2024",
      title: "Global Expansion",
      description: "Expanded to serve families worldwide while maintaining our commitment to quality and ethics."
    }
  ]

  const values = [
    {
      icon: Leaf,
      title: "Sustainability",
      description: "We use only organic, eco-friendly materials and sustainable production methods to protect our planet for future generations."
    },
    {
      icon: Heart,
      title: "Quality & Comfort",
      description: "Every piece is crafted with attention to detail, ensuring maximum comfort and durability for active little ones."
    },
    {
      icon: Users,
      title: "Ethical Production",
      description: "We work with fair-trade certified partners and ensure safe, ethical working conditions throughout our supply chain."
    },
    {
      icon: Globe,
      title: "Global Community",
      description: "Building a worldwide community of parents who value quality, sustainability, and timeless style for their children."
    }
  ]

  const stats = [
    { number: "50K+", label: "Happy Families" },
    { number: "200+", label: "Unique Designs" },
    { number: "100%", label: "Organic Materials" },
    { number: "15+", label: "Countries Served" }
  ]

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="text-center space-y-6 mb-16">
          <h1 className="text-4xl md:text-6xl font-light text-charcoal leading-tight">
            Our Story
            <span className="block font-medium text-soft-beige">Little Luxury</span>
          </h1>
          <p className="text-lg text-stone max-w-3xl mx-auto leading-relaxed">
            Founded in 2019, Little Luxury began with a simple belief: children deserve clothing that's as 
            gentle and pure as they are. What started as a small collection of organic cotton basics has grown 
            into a global movement of parents who refuse to compromise between quality, style, and sustainability.
          </p>
        </section>

        {/* Stats Section */}
        <section className="mb-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-light text-soft-beige mb-2">
                  {stat.number}
                </div>
                <p className="text-sm text-stone">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mission Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div className="space-y-6">
            <h2 className="text-3xl font-light text-charcoal">Our Mission</h2>
            <p className="text-stone leading-relaxed">
              At Little Luxury, we're on a mission to revolutionize children's fashion by proving that 
              sustainability, style, and affordability can coexist. We believe that every child deserves 
              to wear clothing that's free from harmful chemicals, gentle on sensitive skin, and produced 
              in ways that protect our planet.
            </p>
            <p className="text-stone leading-relaxed">
              Our commitment goes beyond just creating beautiful clothes. We're building a community of 
              conscious parents who want the best for their children and the world they'll inherit. Every 
              purchase supports sustainable farming practices, fair wages, and ethical production methods.
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-3xl p-8">
            <div className="aspect-square bg-warm-white rounded-2xl flex items-center justify-center">
              <span className="text-stone text-lg">About Us Image</span>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-light text-charcoal mb-4">Our Values</h2>
            <p className="text-stone max-w-2xl mx-auto">
              The principles that guide everything we do, from design to delivery
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <div key={index} className="text-center space-y-4">
                  <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center mx-auto">
                    <Icon className="h-8 w-8 text-charcoal" />
                  </div>
                  <h3 className="font-medium text-charcoal">{value.title}</h3>
                  <p className="text-sm text-stone leading-relaxed">{value.description}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Timeline Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-light text-charcoal mb-4">Our Journey</h2>
            <p className="text-stone max-w-2xl mx-auto">
              Key moments that shaped Little Luxury into what we are today
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {milestones.map((milestone, index) => (
              <div key={index} className="relative">
                <div className="bg-warm-white rounded-2xl border border-border p-6 hover:shadow-lg transition-shadow">
                  <div className="text-soft-beige font-medium mb-3">{milestone.year}</div>
                  <h3 className="font-medium text-charcoal mb-2">{milestone.title}</h3>
                  <p className="text-sm text-stone leading-relaxed">{milestone.description}</p>
                </div>
                
                {/* Timeline Connector */}
                {index < milestones.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-cream transform -translate-y-1/2" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Quality Promise Section */}
        <section className="bg-cream rounded-3xl p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-light text-charcoal mb-6">Our Quality Promise</h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-soft-beige mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-charcoal">Premium Materials</h4>
                    <p className="text-sm text-stone">GOTS-certified organic cotton, bamboo fibers, and eco-friendly dyes</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Star className="h-5 w-5 text-soft-beige mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-charcoal">Rigorous Testing</h4>
                    <p className="text-sm text-stone">Every batch is tested for safety, durability, and comfort</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Heart className="h-5 w-5 text-soft-beige mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-charcoal">Designed with Love</h4>
                    <p className="text-sm text-stone">Created by parents, for parents who want the very best</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-soft-beige/30 to-stone/30 rounded-2xl p-8">
              <div className="aspect-square bg-warm-white rounded-xl flex items-center justify-center">
                <span className="text-stone text-lg">Quality Promise Image</span>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-light text-charcoal mb-4">Meet Our Team</h2>
            <p className="text-stone max-w-2xl mx-auto">
              The passionate individuals behind Little Luxury
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-soft-beige/30 to-stone/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-stone">Founder</span>
              </div>
              <h3 className="font-medium text-charcoal mb-1">Sarah Mitchell</h3>
              <p className="text-sm text-stone mb-2">Founder & CEO</p>
              <p className="text-sm text-stone">Mother of two, passionate about sustainable fashion and ethical business practices.</p>
            </div>
            
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-soft-beige/30 to-stone/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-stone">Designer</span>
              </div>
              <h3 className="font-medium text-charcoal mb-1">Emma Chen</h3>
              <p className="text-sm text-stone mb-2">Creative Director</p>
              <p className="text-sm text-stone">Bringing 15 years of children's fashion experience with a focus on timeless, functional design.</p>
            </div>
            
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-soft-beige/30 to-stone/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-stone">Sustainability</span>
              </div>
              <h3 className="font-medium text-charcoal mb-1">Michael Rodriguez</h3>
              <p className="text-sm text-stone mb-2">Sustainability Director</p>
              <p className="text-sm text-stone">Ensuring our supply chain meets the highest environmental and ethical standards.</p>
            </div>
          </div>
        </section>

              </div>
    </div>
  )
}
