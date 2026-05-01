"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Search } from "lucide-react"

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("")

  if (!isOpen) return null

  const popularSearches = [
    "organic cotton",
    "summer dresses",
    "baby essentials",
    "gift sets",
    "sustainable"
  ]

  const handleCancel = () => {
    setSearchQuery("")
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20"
      onClick={handleCancel}
    >
      <div
        className="bg-warm-white rounded-2xl shadow-xl w-full max-w-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-medium text-charcoal">Search Products</h2>
          <Button variant="ghost" size="icon" onClick={handleCancel}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-6">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-stone" />
            <input
              type="text"
              placeholder="Search for products, brands, or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
              autoFocus
            />
          </div>
          
          <div className="mb-6">
            <h3 className="text-sm font-medium text-charcoal mb-3">Popular Searches</h3>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setSearchQuery(term)}
                  className="px-3 py-1 bg-cream text-stone rounded-full text-sm hover:bg-soft-beige hover:text-charcoal transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
          
          <div className="text-center flex flex-col items-center gap-3">
            <p className="text-sm text-stone mb-0">
              {searchQuery ? `Searching for "${searchQuery}"...` : "Start typing to see results"}
            </p>
            <div className="flex items-center gap-3 mt-3">
              {searchQuery && (
                <Button onClick={onClose} className="bg-soft-beige text-charcoal hover:bg-stone">
                  View Search Results
                </Button>
              )}
              <Button variant="ghost" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
