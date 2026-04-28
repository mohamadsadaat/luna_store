"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Minus, Plus, X, ShoppingBag, ArrowRight } from "lucide-react"
import { useCart } from "@/lib/cart-context"

export default function CartPage() {
  const { items: cartItems, updateQuantity, removeItem, getTotal } = useCart()

  const subtotal = getTotal()
  const savings = 0
  const shipping = subtotal > 75 ? 0 : 10
  const total = subtotal + shipping

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-warm-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="w-24 h-24 bg-cream rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-12 w-12 text-stone" />
            </div>
            <h1 className="text-3xl font-light text-charcoal mb-4">Your cart is empty</h1>
            <p className="text-stone mb-8 max-w-md mx-auto">
              Looks like you haven't added anything to your cart yet. Start shopping to fill it up!
            </p>
            <Link href="/">
              <Button size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
                Start Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-light text-charcoal mb-8">Shopping Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <div key={item.id} className="bg-warm-white rounded-2xl border border-border p-6">
                <div className="flex space-x-4">
                  {/* Product Image */}
                  <div className="w-24 h-28 bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE4Ij5ObyBJbWFnZTwvdGV4dD4KPC9zdmc+'
                        }}
                      />
                    ) : (
                      <span className="text-stone text-xs">No Image</span>
                    )}
                  </div>
                  
                  {/* Product Details */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium text-charcoal">{item.name}</h3>
                        <p className="text-sm text-stone">
                          {item.variant.color} • Size {item.variant.size}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-stone hover:text-charcoal"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      {/* Quantity Selector */}
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-stone">Qty:</span>
                        <div className="flex items-center border border-border rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="p-1 hover:bg-cream disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-3 py-1 text-charcoal text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-cream"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Price */}
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-charcoal">
                            ${item.price * item.quantity}
                          </span>
                        </div>
                        <span className="text-xs text-stone">
                          ${item.price} each
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Continue Shopping */}
            <div className="pt-4">
              <Link href="/" className="text-soft-beige hover:text-stone transition-colors text-sm font-medium">
                ← Continue Shopping
              </Link>
            </div>
          </div>
          
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-cream rounded-2xl p-6 sticky top-6">
              <h2 className="text-xl font-medium text-charcoal mb-6">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-stone">Subtotal</span>
                  <span className="text-charcoal">${subtotal}</span>
                </div>
                
                {savings > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-stone">Savings</span>
                    <span className="text-green-600">-${savings}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span className="text-stone">Shipping</span>
                  <span className="text-charcoal">
                    {shipping === 0 ? 'Free' : `$${shipping}`}
                  </span>
                </div>
                
                {shipping > 0 && (
                  <p className="text-xs text-stone">
                    Add ${(75 - subtotal).toFixed(2)} more for free shipping
                  </p>
                )}
                
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between">
                    <span className="font-medium text-charcoal">Total</span>
                    <span className="text-xl font-medium text-charcoal">${total}</span>
                  </div>
                </div>
              </div>
              
              <Link href="/checkout">
                <Button size="lg" className="w-full bg-soft-beige text-charcoal hover:bg-stone mb-3">
                  Proceed to Checkout
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              
              <Link href="/">
                <Button variant="outline" size="lg" className="w-full">
                  Continue Shopping
                </Button>
              </Link>
              
              {/* Security Badge */}
              <div className="mt-6 text-center">
                <div className="flex items-center justify-center space-x-2 text-xs text-stone">
                  <span>🔒</span>
                  <span>Secure Checkout</span>
                </div>
                <p className="text-xs text-stone mt-1">
                  Your payment information is encrypted and secure
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
