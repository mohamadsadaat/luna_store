"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ArrowRight, Truck, Shield, ShoppingBag } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { API_BASE_URL } from "@/config/api"
import { formatAgeLabel } from "@/lib/age-label"
import { formatMoney } from "@/lib/money"

interface CheckoutItem {
  id: string
  productId: string
  name: string
  ageLabel: string
  price: number
  quantity: number
}

export default function CheckoutPage() {
  const { items: cartItems, getTotal, clearCart } = useCart()
  const [currentStep, setCurrentStep] = useState(1)
  const [shippingInfo, setShippingInfo] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    notes: ""
  })
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [placeOrderError, setPlaceOrderError] = useState<string>("")
  const [orderNumber, setOrderNumber] = useState<string>("")

  const checkoutItems: CheckoutItem[] = cartItems.map(item => ({
    id: item.id,
    productId: item.productId,
    name: item.name,
    ageLabel: item.ageLabel || item.variant.age || item.variantName || "",
    price: item.price,
    quantity: item.quantity
  }))

  const subtotal = getTotal()
  const total = subtotal

  const steps = [
    { id: 1, name: "الشحن", icon: Truck },
    { id: 2, name: "المراجعة", icon: Shield }
  ]

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentStep(2)
  }

  const handlePlaceOrder = async () => {
    if (checkoutItems.length === 0) return

    setIsPlacingOrder(true)
    setPlaceOrderError("")

    try {
      const invalidItem = checkoutItems.find(item => !Number.isFinite(Number(item.productId)) || !item.ageLabel)
      if (invalidItem) {
        throw new Error("Cart item is missing product or age information. Please remove it and add it again.")
      }

      const orderData = {
        customer_name: shippingInfo.fullName,
        customer_phone: shippingInfo.phone,
        customer_address: shippingInfo.address,
        city: shippingInfo.city,
        notes: shippingInfo.notes,
        shipping_fee: 0,
        items: checkoutItems.map(item => ({
          product_id: Number(item.productId),
          age_label: item.ageLabel,
          quantity: item.quantity
        }))
      }

      const response = await fetch(`${API_BASE_URL}/api/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(orderData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || `Failed to place order: ${response.status}`)
      }

      const result = await response.json()
      const receivedOrderNumber = result?.data?.order_number
      if (typeof receivedOrderNumber === "string") {
        setOrderNumber(receivedOrderNumber)
      }

      clearCart()
    } catch (error) {
      setPlaceOrderError(error instanceof Error ? error.message : "Failed to place order")
      return
    } finally {
      setIsPlacingOrder(false)
    }

    alert("تم تقديم الطلب بنجاح!")
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4 md:space-x-8">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = currentStep === step.id
              const isCompleted = currentStep > step.id
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                      isActive ? 'bg-soft-beige text-charcoal' : 
                      isCompleted ? 'bg-stone text-warm-white' : 'bg-cream text-stone'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`text-sm mt-2 font-medium ${
                      isActive ? 'text-charcoal' : isCompleted ? 'text-stone' : 'text-stone'
                    }`}>
                      {step.name}
                    </span>
                  </div>
                  
                  {index < steps.length - 1 && (
                    <div className={`w-8 md:w-16 h-0.5 mx-2 md:mx-4 ${
                      isCompleted ? 'bg-stone' : 'bg-cream'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {cartItems.length === 0 && (
              <div className="bg-warm-white rounded-2xl border border-border p-6">
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="h-8 w-8 text-stone" />
                  </div>
                  <h2 className="text-2xl font-light text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>سلتك فارغة</h2>
                  <p className="text-stone mb-6" style={{ fontFamily: 'var(--font-cairo)' }}>أضف منتجات إلى سلتك قبل إتمام عملية الدفع.</p>
                  <Link href="/">
                    <Button size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
                      ابدأ التسوق
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {/* Step 1: Shipping Information */}
            {currentStep === 1 && cartItems.length > 0 && (
              <div className="bg-warm-white rounded-2xl border border-border p-6">
                <h2 className="text-2xl font-light text-charcoal mb-6" style={{ fontFamily: 'var(--font-cairo)' }}>معلومات الشحن</h2>
                
                <form onSubmit={handleShippingSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                      الاسم الكامل
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.fullName}
                      onChange={(e) => setShippingInfo(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                      placeholder="أدخل اسمك الكامل"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      required
                      value={shippingInfo.phone}
                      onChange={(e) => setShippingInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                      placeholder="أدخل رقم هاتفك"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                      العنوان
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.address}
                      onChange={(e) => setShippingInfo(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                      placeholder="أدخل عنوانك الكامل"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                      المدينة
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.city}
                      onChange={(e) => setShippingInfo(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                      placeholder="أدخل مدينتك"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-charcoal mb-2" style={{ fontFamily: 'var(--font-cairo)' }}>
                      ملاحظات
                    </label>
                    <input
                      type="text"
                      value={shippingInfo.notes}
                      onChange={(e) => setShippingInfo(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                      placeholder="ملاحظات اختيارية"
                    />
                  </div>
                  
                  <div className="flex justify-between">
                    <Link href="/cart">
                      <Button variant="outline" size="lg">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        العودة إلى السلة
                      </Button>
                    </Link>
                    
                    <Button type="submit" size="lg" className="bg-soft-beige text-charcoal hover:bg-stone">
                      مراجعة الطلب
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 2: Order Review */}
            {currentStep === 2 && cartItems.length > 0 && (
              <div className="bg-warm-white rounded-2xl border border-border p-6">
                <h2 className="text-2xl font-light text-charcoal mb-6" style={{ fontFamily: 'var(--font-cairo)' }}>مراجعة الطلب</h2>
                
                <div className="space-y-6">
                  {/* Shipping Information */}
                  <div>
                    <h3 className="font-medium text-charcoal mb-3" style={{ fontFamily: 'var(--font-cairo)' }}>معلومات الشحن</h3>
                    <div className="bg-cream p-4 rounded-lg">
                      <p className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                        <strong>الاسم:</strong> {shippingInfo.fullName}<br />
                        <strong>الهاتف:</strong> {shippingInfo.phone}<br />
                        <strong>العنوان:</strong> {shippingInfo.address}<br />
                        <strong>المدينة:</strong> {shippingInfo.city}
                      </p>
                    </div>
                  </div>

                  {placeOrderError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
                      {placeOrderError}
                    </div>
                  )}

                  {orderNumber && (
                    <div className="bg-cream p-4 rounded-lg text-sm text-stone">
                      <strong>رقم الطلب:</strong> {orderNumber}
                    </div>
                  )}
                  
                                    
                  {/* Order Items */}
                  <div>
                    <h3 className="font-medium text-charcoal mb-3" style={{ fontFamily: 'var(--font-cairo)' }}>عناصر الطلب</h3>
                    <div className="space-y-3">
                      {checkoutItems.map(item => (
                        <div key={item.id} className="flex justify-between items-center py-2 border-b border-border">
                          <div>
                            <p className="font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>{item.name}</p>
                            <p className="text-sm text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>
                              {formatAgeLabel(item.ageLabel)} • الكمية {item.quantity}
                            </p>
                          </div>
                          <span className="font-medium text-charcoal">
                            {formatMoney(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <Button 
                      variant="outline" 
                      size="lg"
                      onClick={() => setCurrentStep(1)}
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      العودة إلى الشحن
                    </Button>
                    
                    <Button 
                      size="lg" 
                      onClick={handlePlaceOrder}
                      disabled={isPlacingOrder}
                      className="bg-soft-beige text-charcoal hover:bg-stone"
                    >
                      تقديم الطلب
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-cream rounded-2xl p-6 sticky top-6">
              <h2 className="text-xl font-medium text-charcoal mb-6" style={{ fontFamily: 'var(--font-cairo)' }}>ملخص الطلب</h2>
              
              {/* Items */}
              <div className="space-y-3 mb-6">
                {checkoutItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-stone">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="text-charcoal">{formatMoney(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              
              {/* Totals */}
              <div className="space-y-3 border-t border-border pt-3">
                <div className="flex justify-between text-sm">
                  <span className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>المجموع الفرعي</span>
                  <span className="text-charcoal">{formatMoney(subtotal)}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-stone" style={{ fontFamily: 'var(--font-cairo)' }}>الشحن</span>
                  <span className="text-charcoal">
                    مجاني
                  </span>
                </div>
                
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between">
                    <span className="font-medium text-charcoal" style={{ fontFamily: 'var(--font-cairo)' }}>الإجمالي</span>
                    <span className="text-xl font-medium text-charcoal">{formatMoney(total)}</span>
                  </div>
                </div>
              </div>
              
              </div>
          </div>
        </div>
      </div>
    </div>
  )
}
