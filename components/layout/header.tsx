"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingCart, Search, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { SearchModal } from "@/components/search/search-modal"
import { useCart } from "@/lib/cart-context"

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { getItemCount } = useCart()
  const pathname = usePathname()
  const isAdminRoute = pathname.startsWith("/admin")

  const navigation = [
    { name: "Home", href: "/" },
    { name: "Collection", href: "/collections" },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-warm-white/90 shadow-[0_10px_35px_rgba(61,61,61,0.04)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-soft-beige">
              <span className="text-sm font-bold text-charcoal">LS</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="header-wordmark text-lg font-semibold tracking-[0.14em] text-charcoal sm:text-xl">
                Luna Store
              </span>
              {isAdminRoute && (
                <span className="hidden rounded-full border border-soft-beige/40 bg-cream px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-stone sm:inline-flex">
                  Admin
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-charcoal hover:text-soft-beige transition-colors text-sm font-medium"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)}>
              <Search className="h-5 w-5" />
            </Button>
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-soft-beige text-charcoal text-xs rounded-full flex items-center justify-center">
                  {getItemCount()}
                </span>
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <nav className="flex flex-col space-y-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-charcoal hover:text-soft-beige transition-colors text-sm font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
      
      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </header>
  )
}
