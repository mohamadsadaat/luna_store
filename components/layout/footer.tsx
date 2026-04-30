import Link from "next/link"
import { Mail, Phone, MapPin, Share2, Heart, MessageCircle } from "lucide-react"

export function Footer() {
  const customerService = [
    { name: "Contact Us", href: "/contact" },
    { name: "Shipping & Returns", href: "/shipping" },
    { name: "Size Guide", href: "/size-guide" },
    { name: "Care Instructions", href: "/care" },
    { name: "FAQ", href: "/faq" },
  ]

  const about = [
    { name: "Our Story", href: "/about" },
    { name: "Sustainability", href: "/sustainability" },
    { name: "Quality Promise", href: "/quality" },
    { name: "Press", href: "/press" },
    { name: "Careers", href: "/careers" },
  ]

  return (
    <footer className="bg-cream border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-soft-beige rounded-full flex items-center justify-center">
                <span className="text-charcoal font-bold text-sm">LL</span>
              </div>
              <span className="text-xl font-light text-charcoal">Little Luxury</span>
            </div>
            <p className="text-stone text-sm mb-4 max-w-xs">
              Premium children's fashion that combines elegant design with playful charm. 
              Sustainable, comfortable, and beautifully crafted for ages 0-12.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="text-stone hover:text-soft-beige transition-colors">
                <Share2 className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-stone hover:text-soft-beige transition-colors">
                <Heart className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-stone hover:text-soft-beige transition-colors">
                <MessageCircle className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-medium text-charcoal mb-4">Customer Service</h3>
            <ul className="space-y-2">
              {customerService.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-stone hover:text-soft-beige text-sm transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="font-medium text-charcoal mb-4">About</h3>
            <ul className="space-y-2">
              {about.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-stone hover:text-soft-beige text-sm transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-medium text-charcoal mb-4">Get in Touch</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-stone text-sm">
                <Mail className="h-4 w-4 text-soft-beige" />
                <span>hello@littleluxury.com</span>
              </div>
              <div className="flex items-center space-x-3 text-stone text-sm">
                <Phone className="h-4 w-4 text-soft-beige" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3 text-stone text-sm">
                <MapPin className="h-4 w-4 text-soft-beige" />
                <span>123 Luxury Lane<br />New York, NY 10001</span>
              </div>
            </div>
            
                      </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-stone text-sm mb-4 md:mb-0">
            © 2024 Little Luxury. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm">
            <Link href="/privacy" className="text-stone hover:text-soft-beige transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-stone hover:text-soft-beige transition-colors">
              Terms of Service
            </Link>
            <Link href="/accessibility" className="text-stone hover:text-soft-beige transition-colors">
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
