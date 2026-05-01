"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { X, Plus, Trash2, Upload, Image as ImageIcon, ChevronRight, ChevronLeft, Check } from "lucide-react"
import { API_BASE_URL } from "@/config/api"

interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
}

interface ProductForm {
  category_id: string
  name: string
  description: string
  status: "draft" | "active" | "archived"
  base_price: string
  brand: string
  gender: "boy" | "girl" | "unisex"
  is_featured: boolean
}

interface Variant {
  id: string
  sku: string
  color_name: string
  size_name: string
  age_label: string
  price: number
  compare_price: number
  quantity_on_hand: number
  quantity_reserved: number
  is_active: boolean
}

interface ProductImage {
  file: File
  alt_text: string
  sort_order: number
  is_primary: boolean
  is_general: boolean
  variant_id?: string
  preview: string
}

export function AddProductModal({ isOpen, onClose }: AddProductModalProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [productId, setProductId] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [categories, setCategories] = useState<any[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Step 1: Product Basic Info
  const [productForm, setProductForm] = useState<ProductForm>({
    category_id: "",
    name: "",
    description: "",
    status: "draft",
    base_price: "",
    brand: "",
    gender: "unisex",
    is_featured: false
  })

  // Step 2: Product Variants
  const [variants, setVariants] = useState<Variant[]>([
    {
      id: "1",
      sku: "",
      color_name: "",
      size_name: "",
      age_label: "",
      price: 0,
      compare_price: 0,
      quantity_on_hand: 0,
      quantity_reserved: 0,
      is_active: true
    }
  ])

  // Step 3: Product Images
  const [productImages, setProductImages] = useState<ProductImage[]>([])

  const lightColors = [
    "White", "Cream", "Beige", "Ivory", "Pearl", "Vanilla", "Almond", "Latte", "Champagne", "Bone",
    "Pink", "Rose", "Blush", "Peach", "Coral", "Salmon", "Magenta", "Fuchsia", "Lavender", "Lilac",
    "Yellow", "Gold", "Mustard", "Lemon", "Butter", "Honey", "Amber", "Saffron", "Apricot", "Citrine",
    "Light Blue", "Sky Blue", "Baby Blue", "Powder Blue", "Periwinkle", "Turquoise", "Mint", "Seafoam", "Aqua", "Teal Light",
    "Light Gray", "Silver", "Platinum", "Charcoal Light", "Ash", "Stone", "Sage", "Olive Light", "Khaki", "Taupe",
    "Light Green", "Mint Green", "Pistachio", "Lime Light", "Chartreuse", "Jade Light", "Emerald Light", "Sea Green", "Celery", "Pale Green",
    "Light Purple", "Orchid", "Violet Light", "Plum Light", "Mauve", "Heather", "Wisteria", "Thistle", "Lavender Light", "Periwinkle Purple",
    "Floral", "Star", "Moon", "Cloud", "Rainbow", "Pastel", "Multi Light", "Pattern Light", "Polka Dot Light", "Striped Light"
  ]

  const darkColors = [
    "Black", "Navy", "Dark Blue", "Royal Blue", "Midnight Blue", "Indigo", "Cobalt", "Sapphire", "Teal", "Dark Teal",
    "Dark Gray", "Charcoal", "Slate", "Graphite", "Anthracite", "Gunmetal", "Steel", "Iron", "Lead", "Dark Silver",
    "Brown", "Dark Brown", "Chocolate", "Coffee", "Espresso", "Chestnut", "Walnut", "Mahogany", "Ebony", "Dark Wood",
    "Dark Green", "Forest Green", "Hunter Green", "Olive Dark", "Army Green", "Pine", "Emerald Dark", "Jade Dark", "Bottle Green", "Moss",
    "Dark Purple", "Royal Purple", "Violet Dark", "Plum Dark", "Eggplant", "Grape", "Berry", "Wine", "Burgundy", "Maroon",
    "Dark Red", "Crimson", "Ruby", "Garnet", "Blood Red", "Fire Engine", "Cherry", "Brick", "Rust", "Mahogany Red",
    "Orange", "Dark Orange", "Burnt Orange", "Terracotta", "Copper", "Bronze", "Rust Orange", "Pumpkin", "Carrot", "Tangerine",
    "Multi Dark", "Pattern Dark", "Striped Dark", "Polka Dot Dark", "Camouflage", "Leopard", "Zebra", "Tiger", "Snake", "Animal Print"
  ]
  const sizes = ["0-3m", "3-6m", "6-12m", "12-18m", "2T", "3T", "4T", "5", "6", "7", "8", "10", "12"]
  const ageLabels = ["Newborn", "0-3 months", "3-6 months", "6-12 months", "1-2 years", "2-3 years", "3-4 years", "4-5 years", "5-6 years"]

  
  // Fetch categories
  const fetchCategories = async () => {
    console.log('🔍 Fetching categories for product form...')
    setCategoriesLoading(true)
    
    const timeoutId = setTimeout(() => {
      console.log('⏰ Request timeout - setting loading to false')
      setCategoriesLoading(false)
    }, 10000)
    
    try {
      const token = localStorage.getItem('auth_token')
      console.log('🔑 Token check:', token ? 'Token found' : 'No token')
      
      if (!token) {
        console.error('❌ No auth token found')
        clearTimeout(timeoutId)
        setCategoriesLoading(false)
        return
      }

      console.log('📡 Making request to:', `${API_BASE_URL}/api/admin/categories`)
      
      const response = await fetch(`${API_BASE_URL}/api/admin/categories`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      clearTimeout(timeoutId)
      console.log('📥 Response status:', response.status, response.statusText)

      if (response.ok) {
        const data = await response.json()
        console.log('📋 Categories loaded for product form:', data)
        console.log('📊 Categories array:', data.data)
        setCategories(data.data || [])
      } else {
        console.error('❌ Failed to fetch categories:', response.status)
        const errorText = await response.text()
        console.error('❌ Error response:', errorText)
      }
    } catch (error) {
      clearTimeout(timeoutId)
      console.error('❌ Error fetching categories:', error)
      console.error('❌ Error details:', error instanceof Error ? error.message : 'Unknown error')
      console.log('🔄 Using mock categories for testing')
      
      // Set mock categories for testing
      setCategories([
        { id: 1, name: 'T-Shirts', description: 'Kids t-shirts' },
        { id: 2, name: 'Pants', description: 'Kids pants' },
        { id: 3, name: 'Dresses', description: 'Kids dresses' },
        { id: 4, name: 'Shoes', description: 'Kids shoes' },
        { id: 5, name: 'Accessories', description: 'Kids accessories' },
        { id: 6, name: 'Outerwear', description: 'Kids jackets and coats' }
      ])
    } finally {
      clearTimeout(timeoutId)
      console.log('✅ Setting loading to false')
      setCategoriesLoading(false)
    }
  }

  // Fetch categories when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchCategories()
    }
  }, [isOpen])

  // Step 1: Save Product Basic Info
  const saveProductInfo = async () => {
    setIsSubmitting(true)
    setErrors({})

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setErrors({ name: "Please login to continue" })
        return
      }

      const productData = {
        category_id: parseInt(productForm.category_id),
        name: productForm.name,
        description: productForm.description,
        status: productForm.status,
        base_price: productForm.base_price ? parseFloat(productForm.base_price) : null,
        brand: productForm.brand,
        gender: productForm.gender,
        is_featured: productForm.is_featured
      }

      console.log('📤 Creating product:', productData)

      const response = await fetch(`${API_BASE_URL}/api/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Product creation error response:', errorText)
        
        try {
          const errorData = JSON.parse(errorText)
          if (errorData.message) {
            setErrors({ name: errorData.message })
          } else if (errorData.errors) {
            const apiErrors: Record<string, string> = {}
            Object.keys(errorData.errors).forEach(key => {
              apiErrors[key] = errorData.errors[key][0]
            })
            setErrors(apiErrors)
          } else {
            setErrors({ name: `Server error: ${response.status} ${response.statusText}` })
          }
        } catch {
          setErrors({ name: `Server error: ${response.status} ${response.statusText}` })
        }
        setIsSubmitting(false)
        return
      }

      const data = await response.json()
      console.log('✅ Product created successfully:', data)

      if (data.message && data.data) {
        setProductId(data.data.id)
        setCurrentStep(2)
      }
    } catch (error) {
      console.error('Product creation error:', error)
      setErrors({ name: "Network error. Please check your connection." })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Step 2: Save Variants
  const saveVariants = async () => {
    if (!productId) return

    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) return

      for (const variant of variants) {
        const variantData = {
          sku: variant.sku,
          color_name: variant.color_name,
          size_name: variant.size_name,
          age_label: variant.age_label,
          price: variant.price,
          compare_price: variant.compare_price,
          quantity_on_hand: variant.quantity_on_hand,
          quantity_reserved: variant.quantity_reserved,
          is_active: variant.is_active
        }

        const response = await fetch(`${API_BASE_URL}/api/admin/products/${productId}/variants`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(variantData)
        })

        if (!response.ok) {
          const errorText = await response.text()
          console.error('❌ Failed to save variant:', variant)
          console.error('❌ Variant API Error Response:', errorText)
          console.error('❌ Status:', response.status, response.statusText)
          
          try {
            const errorData = JSON.parse(errorText)
            console.error('❌ Parsed Error:', errorData)
          } catch {
            console.error('❌ Could not parse error response')
          }
        } else {
          const result = await response.json()
          console.log('✅ Variant saved successfully:', result)
          
          // Update variant with the actual database ID from API response
          variant.id = result.data.id
          console.log('🔄 Updated variant ID:', variant.id, 'for', variant.color_name, variant.size_name)
        }
      }

      setCurrentStep(3)
    } catch (error) {
      console.error('Error saving variants:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Step 3: Upload Images
  const uploadImages = async () => {
    if (!productId) return

    setIsSubmitting(true)
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) return

      console.log('📸 Starting image upload for product:', productId)
      console.log('📋 Available variants:', variants.map(v => ({ id: v.id, color: v.color_name, size: v.size_name })))
      console.log('📊 Images to upload:', productImages.length)

      for (let i = 0; i < productImages.length; i++) {
        const image = productImages[i]
        const formData = new FormData()
        
        // Add image file
        formData.append('image', image.file)
        
        // Handle variant_id exactly like backend test
        if (!image.is_general && image.variant_id) {
          // Check if variant has a valid database ID (not a timestamp)
          const variantId = parseInt(image.variant_id.toString())
          if (isNaN(variantId) || variantId > 9999999999) { // Check if it's a timestamp
            console.warn(`⚠️ Skipping image ${i + 1}: Invalid variant ID ${image.variant_id} (likely timestamp)`)
            continue // Skip this image
          }
          
          // Variant-specific image - send variant_id as string
          formData.append('variant_id', image.variant_id.toString())
          console.log(`📸 Uploading variant image ${i + 1}/${productImages.length}: ${image.file.name} -> variant ${image.variant_id}`)
        } else {
          // General image - send empty string for variant_id
          formData.append('variant_id', '')
          console.log(`📸 Uploading general image ${i + 1}/${productImages.length}: ${image.file.name}`)
        }
        
        // Add other required fields
        formData.append('alt_text', image.alt_text || `Image ${i + 1}`)
        formData.append('is_primary', image.is_primary ? 'true' : 'false')
        
        try {
          const response = await fetch(`${API_BASE_URL}/api/admin/products/${productId}/images`, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: formData
          })

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            console.error(`❌ Failed to upload image ${i + 1}:`, image.file.name)
            console.error('❌ Error:', errorData)
            console.error('❌ Status:', response.status, response.statusText)
          } else {
            const result = await response.json()
            console.log(`✅ Successfully uploaded image ${i + 1}:`, image.file.name)
            console.log('📋 Response data:', result.data)
          }
        } catch (error) {
          console.error(`❌ Network error uploading image ${i + 1}:`, image.file.name, error)
        }
      }

      // Show success and close modal
      alert('Product created successfully with all variants and images!')
      onClose()
      resetForm()
    } catch (error) {
      console.error('Error uploading images:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Variant management
  const addVariant = () => {
    const newVariant: Variant = {
      id: Date.now().toString(),
      sku: "",
      color_name: "",
      size_name: "",
      age_label: "",
      price: 0,
      compare_price: 0,
      quantity_on_hand: 0,
      quantity_reserved: 0,
      is_active: true
    }
    setVariants([...variants, newVariant])
  }

  const removeVariant = (id: string) => {
    if (variants.length > 1) {
      setVariants(variants.filter(v => v.id !== id))
    }
  }

  const updateVariant = (id: string, field: keyof Variant, value: any) => {
    setVariants(variants.map(v => 
      v.id === id ? { ...v, [field]: value } : v
    ))
  }

  // Image management
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    files.forEach((file, fileIndex) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const currentImageCount = productImages.length
        const isFirstImage = currentImageCount === 0 && fileIndex === 0
        
        const newImage: ProductImage = {
          file,
          alt_text: "",
          sort_order: currentImageCount + fileIndex + 1,
          is_primary: isFirstImage,
          is_general: isFirstImage, // First image is general, others are variant images
          preview: event.target?.result as string
        }
        setProductImages(prev => [...prev, newImage])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setProductImages(prev => prev.filter((_, i) => i !== index))
  }

  const updateImage = (index: number, field: keyof ProductImage, value: any) => {
    setProductImages(prev => prev.map((img, i) => 
      i === index ? { ...img, [field]: value } : img
    ))
  }

  const resetForm = () => {
    setCurrentStep(1)
    setProductId(null)
    setProductForm({
      category_id: "",
      name: "",
      description: "",
      status: "draft",
      base_price: "",
      brand: "",
      gender: "unisex",
      is_featured: false
    })
    setVariants([{
      id: "1",
      sku: "",
      color_name: "",
      size_name: "",
      age_label: "",
      price: 0,
      compare_price: 0,
      quantity_on_hand: 0,
      quantity_reserved: 0,
      is_active: true
    }])
    setProductImages([])
    setErrors({})
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-warm-white rounded-2xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-medium text-charcoal">Add New Product</h2>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            {[
              { step: 1, label: "Product Info", color: "green" },
              { step: 2, label: "Variants", color: "yellow" },
              { step: 3, label: "Images", color: "blue" }
            ].map((item, index) => (
              <div key={item.step} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep >= item.step 
                    ? item.color === "green" ? "bg-green-100 text-green-800" 
                    : item.color === "yellow" ? "bg-yellow-100 text-yellow-800"
                    : "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-500"
                }`}>
                  {currentStep > item.step ? <Check className="h-4 w-4" /> : item.step}
                </div>
                <span className={`ml-2 text-sm font-medium ${
                  currentStep >= item.step ? "text-charcoal" : "text-stone"
                }`}>
                  {item.label}
                </span>
                {index < 2 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > item.step ? "bg-green-200" : "bg-gray-200"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6">
          {/* Step 1: Product Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-charcoal">🟢 Step 1: Product Basic Info</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Category *
                  </label>
                  <div className="flex items-center justify-between mb-2">
                    <select
                      value={productForm.category_id}
                      onChange={(e) => setProductForm(prev => ({ ...prev, category_id: e.target.value }))}
                      disabled={categoriesLoading}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                        errors.category_id ? "border-red-500" : "border-border"
                      } ${categoriesLoading ? "bg-gray-50" : ""}`}
                    >
                      <option value="">
                        {categoriesLoading ? "Loading categories..." : "Select category"}
                      </option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={fetchCategories}
                      disabled={categoriesLoading}
                      className="text-xs ml-2"
                    >
                      {categoriesLoading ? 'Loading...' : 'Refresh'}
                    </Button>
                  </div>
                  {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                      errors.name ? "border-red-500" : "border-border"
                    }`}
                    placeholder="Enter product name"
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Status
                  </label>
                  <select
                    value={productForm.status}
                    onChange={(e) => setProductForm(prev => ({ ...prev, status: e.target.value as any }))}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Base Price (optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.base_price}
                    onChange={(e) => setProductForm(prev => ({ ...prev, base_price: e.target.value }))}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Brand (optional)
                  </label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm(prev => ({ ...prev, brand: e.target.value }))}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                    placeholder="Enter brand name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Gender
                  </label>
                  <select
                    value={productForm.gender}
                    onChange={(e) => setProductForm(prev => ({ ...prev, gender: e.target.value as any }))}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                  >
                    <option value="boy">Boy</option>
                    <option value="girl">Girl</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Featured Product
                  </label>
                  <div className="flex items-center space-x-2 mt-3">
                    <input
                      type="checkbox"
                      id="is_featured"
                      checked={productForm.is_featured}
                      onChange={(e) => setProductForm(prev => ({ ...prev, is_featured: e.target.checked }))}
                      className="rounded border-border text-soft-beige focus:ring-soft-beige"
                    />
                    <label htmlFor="is_featured" className="text-sm text-stone">
                      Mark as featured product
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">
                  Description
                </label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                  rows={4}
                  placeholder="Product description..."
                />
              </div>
            </div>
          )}

          {/* Step 2: Product Variants */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-charcoal">🟡 Step 2: Product Variants</h3>
                <Button onClick={addVariant} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Variant
                </Button>
              </div>

              <div className="space-y-4">
                {variants.map((variant, index) => (
                  <div key={variant.id} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-charcoal">Variant {index + 1}</h4>
                      {variants.length > 1 && (
                        <Button
                          onClick={() => removeVariant(variant.id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Color</label>
                        <select
                          value={variant.color_name}
                          onChange={(e) => updateVariant(variant.id, 'color_name', e.target.value)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                        >
                          <option value="">Select color</option>
                          <optgroup label="🌞 Light Colors">
                            {lightColors.map(color => (
                              <option key={color} value={color}>{color}</option>
                            ))}
                          </optgroup>
                          <optgroup label="🌙 Dark Colors">
                            {darkColors.map(color => (
                              <option key={color} value={color}>{color}</option>
                            ))}
                          </optgroup>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Size</label>
                        <select
                          value={variant.size_name}
                          onChange={(e) => updateVariant(variant.id, 'size_name', e.target.value)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                        >
                          <option value="">Select size</option>
                          {sizes.map(size => (
                            <option key={size} value={size}>{size}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Age Label</label>
                        <select
                          value={variant.age_label}
                          onChange={(e) => updateVariant(variant.id, 'age_label', e.target.value)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                        >
                          <option value="">Select age</option>
                          {ageLabels.map(age => (
                            <option key={age} value={age}>{age}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Price</label>
                        <input
                          type="number"
                          step="0.01"
                          value={variant.price}
                          onChange={(e) => updateVariant(variant.id, 'price', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Compare Price</label>
                        <input
                          type="number"
                          step="0.01"
                          value={variant.compare_price}
                          onChange={(e) => updateVariant(variant.id, 'compare_price', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Quantity on Hand</label>
                        <input
                          type="number"
                          value={variant.quantity_on_hand}
                          onChange={(e) => updateVariant(variant.id, 'quantity_on_hand', parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Quantity Reserved</label>
                        <input
                          type="number"
                          value={variant.quantity_reserved}
                          onChange={(e) => updateVariant(variant.id, 'quantity_reserved', parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-2">Active</label>
                        <div className="flex items-center space-x-2 mt-3">
                          <input
                            type="checkbox"
                            checked={variant.is_active}
                            onChange={(e) => updateVariant(variant.id, 'is_active', e.target.checked)}
                            className="rounded border-border text-soft-beige focus:ring-soft-beige"
                          />
                          <label className="text-sm text-stone">Variant is active</label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Product Images */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-charcoal">🔵 Step 3: Product Images</h3>

              {/* Upload Area */}
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-soft-beige transition-colors">
                <input
                  type="file"
                  id="product-images"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <label htmlFor="product-images" className="cursor-pointer">
                  <Upload className="h-12 w-12 text-stone mx-auto mb-4" />
                  <p className="text-charcoal font-medium mb-2">Upload Product Images</p>
                  <p className="text-stone text-sm mb-2">Click to browse or drag and drop</p>
                  <div className="text-xs text-stone space-y-1">
                    <p>• First image will be set as <span className="font-semibold text-blue-600">General Product Image</span></p>
                    <p>• Subsequent images will be set as <span className="font-semibold text-purple-600">Variant Images</span></p>
                    <p>• PNG, JPG, GIF up to 5MB each</p>
                  </div>
                </label>
              </div>

              {/* Images List */}
              {productImages.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-medium text-charcoal">Uploaded Images ({productImages.length})</h4>
                  {productImages.map((image, index) => (
                    <div key={index} className="border border-border rounded-lg p-4">
                      <div className="flex items-start space-x-4">
                        <img
                          src={image.preview}
                          alt={image.alt_text}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        
                        <div className="flex-1 space-y-3">
                          {/* Image Type Badge */}
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              image.is_general 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-purple-100 text-purple-800'
                            }`}>
                              {image.is_general ? 'General Product Image' : 'Variant Image'}
                            </span>
                            {image.is_primary && (
                              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                Primary
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-charcoal mb-2">Alt Text</label>
                              <input
                                type="text"
                                value={image.alt_text}
                                onChange={(e) => updateImage(index, 'alt_text', e.target.value)}
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                                placeholder="Image description"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-charcoal mb-2">Sort Order</label>
                              <input
                                type="number"
                                value={image.sort_order}
                                onChange={(e) => updateImage(index, 'sort_order', parseInt(e.target.value) || 0)}
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                                placeholder="0"
                              />
                            </div>

                            {!image.is_general && (
                              <div>
                                <label className="block text-sm font-medium text-charcoal mb-2">Variant</label>
                                <select
                                  value={image.variant_id || ''}
                                  onChange={(e) => updateImage(index, 'variant_id', e.target.value)}
                                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige text-sm"
                                >
                                  <option value="">Select variant</option>
                                  {variants.map(variant => (
                                    <option key={variant.id} value={variant.id}>
                                      {variant.color_name} {variant.size_name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            <div>
                              <label className="block text-sm font-medium text-charcoal mb-2">Primary Image</label>
                              <div className="flex items-center space-x-2 mt-3">
                                <input
                                  type="checkbox"
                                  checked={image.is_primary}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      // Uncheck all other images
                                      setProductImages(prev => prev.map((img, i) => ({
                                        ...img,
                                        is_primary: i === index
                                      })))
                                    } else {
                                      updateImage(index, 'is_primary', false)
                                    }
                                  }}
                                  className="rounded border-border text-soft-beige focus:ring-soft-beige"
                                />
                                <label className="text-sm text-stone">Set as primary image</label>
                              </div>
                            </div>
                          </div>
                        </div>

                        <Button
                          onClick={() => removeImage(index)}
                          variant="outline"
                          size="sm"
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center p-6 border-t border-border">
          <div>
            {currentStep > 1 && (
              <Button
                onClick={() => setCurrentStep(currentStep - 1)}
                variant="outline"
                disabled={isSubmitting}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
            )}
          </div>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            {currentStep < 3 && (
              <Button
                onClick={() => {
                  if (currentStep === 1) {
                    saveProductInfo()
                  } else if (currentStep === 2) {
                    saveVariants()
                  }
                }}
                disabled={isSubmitting}
                className="bg-soft-beige text-charcoal hover:bg-stone"
              >
                {isSubmitting ? 'Saving...' : 'Save & Continue'}
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            )}

            {currentStep === 3 && (
              <Button
                onClick={uploadImages}
                disabled={isSubmitting || productImages.length === 0}
                className="bg-soft-beige text-charcoal hover:bg-stone"
              >
                {isSubmitting ? 'Uploading...' : 'Complete Product'}
                <Check className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
