"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { X, Plus, Trash2, Package, DollarSign, User, Phone, MapPin, FileText } from "lucide-react"
import { API_BASE_URL } from "@/config/api"

interface OrderItem {
  variant_id: number
  quantity: number
  product_name?: string
  variant_name?: string
  unit_price?: number
  line_total?: number
}

interface OrderModalProps {
  isOpen: boolean
  onClose: () => void
  onOrderCreated?: (order: any) => void
}

export function OrderModal({ isOpen, onClose, onOrderCreated }: OrderModalProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  
  // Customer information
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [customerAddress, setCustomerAddress] = useState("")
  const [city, setCity] = useState("")
  const [notes, setNotes] = useState("")
  const [shippingFee, setShippingFee] = useState("5.00")
  
  // Cart items
  const [cartItems, setCartItems] = useState<OrderItem[]>([])
  const [availableVariants, setAvailableVariants] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  
  // Order summary
  const [orderSummary, setOrderSummary] = useState<any>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  // Fetch available variants when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchAvailableVariants()
    }
  }, [isOpen])

  const fetchAvailableVariants = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/api/admin/variants?per_page=100`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setAvailableVariants(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching variants:', error)
    }
  }

  const addToCart = (variant: any) => {
    const existingItem = cartItems.find(item => item.variant_id === variant.id)
    
    if (existingItem) {
      updateCartItemQuantity(variant.id, existingItem.quantity + 1)
    } else {
      const newItem: OrderItem = {
        variant_id: variant.id,
        quantity: 1,
        product_name: variant.product?.name || 'Unknown Product',
        variant_name: `${variant.color_name} / ${variant.size_name} / ${variant.age_label}`,
        unit_price: parseFloat(variant.price || '0'),
        line_total: parseFloat(variant.price || '0')
      }
      setCartItems([...cartItems, newItem])
    }
  }

  const updateCartItemQuantity = (variantId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId)
      return
    }

    setCartItems(cartItems.map(item => {
      if (item.variant_id === variantId) {
        const newLineTotal = (item.unit_price || 0) * quantity
        return { ...item, quantity, line_total: newLineTotal }
      }
      return item
    }))
  }

  const removeFromCart = (variantId: number) => {
    setCartItems(cartItems.filter(item => item.variant_id !== variantId))
  }

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.line_total || 0), 0)
  }

  const calculateTotal = () => {
    return calculateSubtotal() + parseFloat(shippingFee || '0')
  }

  const validateStep1 = () => {
    if (!customerName.trim()) {
      setError("Customer name is required")
      return false
    }
    if (!customerPhone.trim()) {
      setError("Customer phone is required")
      return false
    }
    if (!customerAddress.trim()) {
      setError("Customer address is required")
      return false
    }
    if (!city.trim()) {
      setError("City is required")
      return false
    }
    setError("")
    return true
  }

  const validateStep2 = () => {
    if (cartItems.length === 0) {
      setError("Please add at least one item to the order")
      return false
    }
    setError("")
    return true
  }

  const nextStep = () => {
    if (currentStep === 1 && !validateStep1()) return
    if (currentStep === 2 && !validateStep2()) return
    setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    setCurrentStep(currentStep - 1)
  }

  const createOrder = async () => {
    if (!validateStep1() || !validateStep2()) return

    setLoading(true)
    setError("")

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      const orderData = {
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_address: customerAddress,
        city: city,
        notes: notes,
        shipping_fee: parseFloat(shippingFee),
        items: cartItems.map(item => ({
          variant_id: item.variant_id,
          quantity: item.quantity
        }))
      }

      console.log('📦 Creating order:', orderData)

      const response = await fetch(`${API_BASE_URL}/api/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to create order:', response.status, errorText)
        throw new Error(`Failed to create order: ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      console.log('✅ Order created successfully:', result)
      
      setOrderSummary(result.data)
      setShowSuccess(true)
      
      if (onOrderCreated) {
        onOrderCreated(result.data)
      }

      // Reset form after delay
      setTimeout(() => {
        resetForm()
        onClose()
      }, 3000)

    } catch (error) {
      console.error('Error creating order:', error)
      setError(`Failed to create order: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setCurrentStep(1)
    setCustomerName("")
    setCustomerPhone("")
    setCustomerAddress("")
    setCity("")
    setNotes("")
    setShippingFee("5.00")
    setCartItems([])
    setOrderSummary(null)
    setShowSuccess(false)
    setError("")
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const filteredVariants = availableVariants.filter(variant =>
    variant.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    variant.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Create New Order</h2>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Success Message */}
        {showSuccess && orderSummary && (
          <div className="p-6 bg-green-50 border border-green-200">
            <div className="flex items-center space-x-3">
              <Package className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="text-lg font-semibold text-green-800">Order Created Successfully!</h3>
                <p className="text-green-600">Order Number: {orderSummary.order_number}</p>
                <p className="text-green-600">Total: ${orderSummary.total}</p>
              </div>
            </div>
          </div>
        )}

        {!showSuccess && (
          <>
            {/* Progress Steps */}
            <div className="flex items-center justify-center p-6 border-b">
              <div className="flex items-center space-x-4">
                <div className={`flex items-center space-x-2 ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                    <User className="h-4 w-4" />
                  </div>
                  <span>Customer Info</span>
                </div>
                <div className={`w-8 h-0.5 ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                <div className={`flex items-center space-x-2 ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                    <Package className="h-4 w-4" />
                  </div>
                  <span>Add Items</span>
                </div>
                <div className={`w-8 h-0.5 ${currentStep >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                <div className={`flex items-center space-x-2 ${currentStep >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <span>Review</span>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 mx-6 mt-4 rounded">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {/* Step 1: Customer Information */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium mb-4">Customer Information</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customerName">Customer Name *</Label>
                      <Input
                        id="customerName"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Enter customer name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customerPhone">Phone Number *</Label>
                      <Input
                        id="customerPhone"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="customerAddress">Address *</Label>
                    <Input
                      id="customerAddress"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Enter delivery address"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Enter city"
                      />
                    </div>
                    <div>
                      <Label htmlFor="shippingFee">Shipping Fee</Label>
                      <Input
                        id="shippingFee"
                        type="number"
                        step="0.01"
                        value={shippingFee}
                        onChange={(e) => setShippingFee(e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="notes">Order Notes</Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Special instructions or notes"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Add Items */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium mb-4">Add Items to Order</h3>
                  
                  {/* Search */}
                  <div>
                    <Label htmlFor="search">Search Products</Label>
                    <Input
                      id="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by product name or SKU"
                    />
                  </div>

                  {/* Available Variants */}
                  <div className="border rounded-lg p-4 max-h-60 overflow-y-auto">
                    <h4 className="font-medium mb-3">Available Products</h4>
                    <div className="space-y-2">
                      {filteredVariants.map((variant) => (
                        <div key={variant.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                          <div className="flex-1">
                            <p className="font-medium">{variant.product?.name}</p>
                            <p className="text-sm text-gray-600">
                              {variant.color_name} / {variant.size_name} / {variant.age_label}
                            </p>
                            <p className="text-sm text-gray-500">SKU: {variant.sku}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">${variant.price}</span>
                            <Button
                              size="sm"
                              onClick={() => addToCart(variant)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Order Items ({cartItems.length})</h4>
                    {cartItems.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No items added yet</p>
                    ) : (
                      <div className="space-y-2">
                        {cartItems.map((item) => (
                          <div key={item.variant_id} className="flex items-center justify-between p-3 border rounded">
                            <div className="flex-1">
                              <p className="font-medium">{item.product_name}</p>
                              <p className="text-sm text-gray-600">{item.variant_name}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateCartItemQuantity(item.variant_id, item.quantity - 1)}
                                >
                                  -
                                </Button>
                                <span className="w-8 text-center">{item.quantity}</span>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateCartItemQuantity(item.variant_id, item.quantity + 1)}
                                >
                                  +
                                </Button>
                              </div>
                              <span className="w-20 text-right font-medium">
                                ${item.line_total?.toFixed(2)}
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeFromCart(item.variant_id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Review Order */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium mb-4">Review Order</h3>
                  
                  {/* Customer Details */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3 flex items-center">
                      <User className="h-4 w-4 mr-2" />
                      Customer Details
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Name:</span>
                        <p className="font-medium">{customerName}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Phone:</span>
                        <p className="font-medium">{customerPhone}</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-600">Address:</span>
                        <p className="font-medium">{customerAddress}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">City:</span>
                        <p className="font-medium">{city}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Shipping Fee:</span>
                        <p className="font-medium">${parseFloat(shippingFee).toFixed(2)}</p>
                      </div>
                      {notes && (
                        <div className="col-span-2">
                          <span className="text-gray-600">Notes:</span>
                          <p className="font-medium">{notes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3 flex items-center">
                      <Package className="h-4 w-4 mr-2" />
                      Order Items
                    </h4>
                    <div className="space-y-2">
                      {cartItems.map((item) => (
                        <div key={item.variant_id} className="flex justify-between text-sm">
                          <div>
                            <p className="font-medium">{item.product_name}</p>
                            <p className="text-gray-600">{item.variant_name} x {item.quantity}</p>
                          </div>
                          <span className="font-medium">${item.line_total?.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <h4 className="font-medium mb-3 flex items-center">
                      <DollarSign className="h-4 w-4 mr-2" />
                      Order Summary
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal:</span>
                        <span>${calculateSubtotal().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Shipping Fee:</span>
                        <span>${parseFloat(shippingFee).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg border-t pt-2">
                        <span>Total:</span>
                        <span>${calculateTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t">
              <div>
                {currentStep > 1 && (
                  <Button variant="outline" onClick={prevStep}>
                    Previous
                  </Button>
                )}
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                {currentStep < 3 ? (
                  <Button onClick={nextStep}>
                    Next
                  </Button>
                ) : (
                  <Button onClick={createOrder} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                    {loading ? 'Creating...' : 'Create Order'}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
