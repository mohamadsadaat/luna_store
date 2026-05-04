"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Minus, Plus, X, ShoppingBag, ArrowRight } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { formatAgeLabel } from "@/lib/age-label"
import { formatMoney } from "@/lib/money"

export default function CartPage() {
  const { items: cartItems, updateQuantity, removeItem, getTotal } = useCart()

  // Debug cart items to see image data
  console.log('🛒 Cart items with image data:', cartItems.map(item => ({
    id: item.id,
    name: item.name,
    image: item.image,
    imageType: typeof item.image,
    imageLength: item.image?.length,
    imageStartsWith: item.image?.substring(0, 100),
    imageIsEmpty: item.image === '',
    imageIsWhitespace: item.image?.trim() === '',
    isDataUri: item.image?.startsWith('data:image/svg+xml'),
    isHttpUrl: item.image?.startsWith('http'),
    fullItem: item
  })))
  
  // Log each cart item separately for clarity
  cartItems.forEach((item, index) => {
    console.log(`🛒 Cart item ${index + 1} details:`, {
      id: item.id,
      name: item.name,
      image: item.image,
      imageIsPlaceholder: item.image?.startsWith('data:image/svg+xml'),
      imageIsReal: item.image?.startsWith('http')
    })
  })

  const subtotal = getTotal()
  const savings = 0
  const total = subtotal

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-warm-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="w-24 h-24 bg-cream rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-12 w-12 text-stone" />
            </div>
            <h1 className="text-3xl font-light text-charcoal mb-4" style={{ fontFamily: 'var(--font-cairo)' }}>سلتك فارغة</h1>
            <p className="text-stone mb-8 max-w-md mx-auto" style={{ fontFamily: 'var(--font-cairo)' }}>
              يبدو أنك لم تضف أي شيء إلى سلتك بعد. ابدأ التسوق لملئها!
            </p>
            <Link href="/">
              <Button size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
                ابدأ التسوق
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
        <h1 className="text-3xl font-light text-charcoal mb-8" style={{ fontFamily: 'var(--font-cairo)' }}>سلة التسوق</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <div key={item.id} className="bg-warm-white rounded-2xl border border-border p-6">
                <div className="flex space-x-4">
                  {/* Product Image */}
                  <div className="w-24 h-28 bg-gradient-to-br from-soft-beige/20 to-stone/20 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    <img
                        src={item.image && item.image.trim() !== '' ? item.image : `data:image/svg+xml;base64,${btoa(`
                          <svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
                            <rect width="300" height="400" fill="#f7f7f7"/>
                            <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" fill="#999" font-size="18" font-family="Arial">
                              ${item.name.substring(0, 10)}
                            </text>
                          </svg>
                        `.trim())}`}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        style={{ display: 'block', visibility: 'visible' }}
                        onError={(event) => {
                          console.log('❌ Cart image failed to load:', item.name, 'URL was:', event.currentTarget.src.substring(0, 100))
                        }}
                        onLoad={(event) => {
                          console.log('✅ Cart image loaded successfully:', item.name, 'URL:', event.currentTarget.src.substring(0, 100))
                          console.log('🖼️ Image dimensions:', event.currentTarget.naturalWidth, 'x', event.currentTarget.naturalHeight)
                          console.log('🖼️ Display dimensions:', event.currentTarget.width, 'x', event.currentTarget.height)
                        }}
                      />
                  </div>
                  
                  {/* Product Details */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>{item.name}</h3>
                        <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                          {formatAgeLabel(item.ageLabel || item.variant.age)}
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
                        <span className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>الكمية:</span>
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
                            {formatMoney(item.price * item.quantity)}
                          </span>
                        </div>
                        <span className="text-xs text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                          {formatMoney(item.price)} لكل قطعة
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Continue Shopping */}
            <div className="pt-4">
              <Link href="/" className="text-soft-beige hover:text-stone transition-colors text-sm font-medium" style={{ fontFamily: 'var(--font-cairo)' }}>
                ← متابعة التسوق
              </Link>
            </div>
          </div>
          
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-cream rounded-2xl p-6 sticky top-6">
              <h2 className="text-xl font-medium text-charcoal mb-6" style={{ fontFamily: 'var(--font-cairo)' }}>ملخص الطلب</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>المجموع الفرعي</span>
                  <span className="text-charcoal">{formatMoney(subtotal)}</span>
                </div>
                
                {savings > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>التوفير</span>
                    <span className="text-green-600">-{formatMoney(savings)}</span>
                  </div>
                )}
                
                                
                                
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between">
                    <span className="font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>الإجمالي</span>
                    <span className="text-xl font-medium text-charcoal">{formatMoney(total)}</span>
                  </div>
                </div>
              </div>
              
              <Link href="/checkout">
                <Button size="lg" className="w-full bg-soft-beige text-charcoal hover:bg-stone mb-3">
                  المتابعة للدفع
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              
              <Link href="/">
                <Button variant="outline" size="lg" className="w-full">
                  متابعة التسوق
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
