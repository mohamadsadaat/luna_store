"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Upload, Image as ImageIcon } from "lucide-react"
import { API_BASE_URL } from "@/config/api"

interface CategoryModalProps {
  isOpen: boolean
  onClose: () => void
  category?: any // For edit mode
}

interface CategoryData {
  name: string
  image: File | null
  is_active: boolean
  sort_order: string
}

export function CategoryModal({ isOpen, onClose, category }: CategoryModalProps) {
  const [formData, setFormData] = useState<CategoryData>({
    name: "",
    image: null,
    is_active: true,
    sort_order: "1"
  })
  
  const [imagePreview, setImagePreview] = useState<string>("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize form data when category changes (for edit mode)
  React.useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        image: null,
        is_active: category.is_active ?? true,
        sort_order: category.sort_order?.toString() || "1"
      })
      setImagePreview(category.image_url?.replace('http://127.0.0.1:8000', API_BASE_URL) || "")
    } else {
      // Reset form for create mode
      setFormData({
        name: "",
        image: null,
        is_active: true,
        sort_order: "1"
      })
      setImagePreview("")
    }
    setErrors({})
  }, [category, isOpen])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors({ image: "Please select an image file" })
        return
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ image: "Image size must be less than 5MB" })
        return
      }
      
      setFormData(prev => ({ ...prev, image: file }))
      setErrors(prev => ({ ...prev, image: "" }))
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setFormData(prev => ({ ...prev, image: null }))
    setImagePreview("")
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = "Category name is required"
    }

    if (!formData.image) {
      newErrors.image = "Category image is required"
    }

    if (!formData.sort_order || parseInt(formData.sort_order) < 0) {
      newErrors.sort_order = "Sort order must be a positive number"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const testConnection = async () => {
    console.log('🔍 Testing API connection...')
    
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        console.error('❌ No token found for connection test')
        return false
      }
      
      // Simple GET request to test basic connectivity with authorization
      const testResponse = await fetch(`${API_BASE_URL}/api/admin/categories`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal: AbortSignal.timeout(5000) // 5 second timeout for test
      })
      
      console.log('✅ Basic connection successful:', testResponse.status)
      return true
    } catch (testError) {
      console.error('❌ Connection test failed:', testError)
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      // Get auth token
      const token = localStorage.getItem('auth_token')
      
      if (!token) {
        setErrors({ name: "Please login again to continue." })
        setIsSubmitting(false)
        return
      }

      console.log('🔑 Using token:', token.substring(0, 20) + '...')
      
      // Test basic connection first
      const canConnect = await testConnection()
      if (!canConnect) {
        setErrors({ name: "Cannot connect to server. Please verify:\n• Server is running on 80.135.120.192:8000\n• Network connection is stable\n• No firewall is blocking the request" })
        setIsSubmitting(false)
        return
      }
      
      // Create FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      if (formData.image) {
        formDataToSend.append('image', formData.image)
        console.log('📁 Uploading image:', formData.image.name, 'Size:', formData.image.size)
      }
      formDataToSend.append('is_active', formData.is_active ? '1' : '0')
      formDataToSend.append('sort_order', formData.sort_order)

      // Create AbortController for timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

      const isEdit = category !== undefined
      let url: string
      if (isEdit && category) {
        url = `${API_BASE_URL}/api/admin/categories/${category.id}?_method=PUT`
      } else {
        url = `${API_BASE_URL}/api/admin/categories`
      }

      console.log('📤 Sending request to', isEdit ? 'update' : 'create', 'category:', formData.name)
      
      const response = await fetch(url, {
        method: 'POST', // Always POST for FormData with _method=PUT
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend,
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      console.log('📥 Response received:', response.status, response.statusText)

      // Check if response exists and has content
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error Response:', errorText)
        
        try {
          const data = JSON.parse(errorText)
          if (data.message) {
            setErrors({ name: data.message })
          } else if (data.errors) {
            const apiErrors: Record<string, string> = {}
            Object.keys(data.errors).forEach(key => {
              apiErrors[key] = data.errors[key][0]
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

      if (data.message) {
        alert(`Category ${isEdit ? 'updated' : 'created'} successfully!`)
        onClose()
        // Reset form
        setFormData({
          name: "",
          image: null,
          is_active: true,
          sort_order: "1"
        })
        setImagePreview("")
        setErrors({})
        
        // Refresh categories list in parent component
        window.dispatchEvent(new CustomEvent(isEdit ? 'categoryUpdated' : 'categoryCreated'))
      } else {
        setErrors({ name: "Unexpected response from server." })
      }
    } catch (error) {
      console.error('Category creation error:', error)
      
      // Type guard for error handling
      const typedError = error as Error & { name?: string }
      
      if (typedError.name === 'AbortError') {
        setErrors({ name: "Request timed out. Please check your connection and try again." })
      } else if (typedError.message && typedError.message.includes('Failed to fetch')) {
        setErrors({ name: "Cannot connect to server. Please check:\n1. Server is running\n2. API URL is correct\n3. Network connection is stable\n4. No firewall blocking the request" })
      } else {
        setErrors({ name: `Network error: ${typedError.message || 'Unknown error occurred'}` })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-warm-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-medium text-charcoal">
            {category ? 'Edit Category' : 'Create New Category'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category Name */}
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              Category Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                errors.name ? "border-red-500" : "border-border"
              }`}
              placeholder="Enter category name"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Category Image */}
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              Category Image *
            </label>
            <div className="space-y-4">
              {/* Upload Area */}
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-soft-beige transition-colors">
                <input
                  type="file"
                  id="category-image"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <label
                  htmlFor="category-image"
                  className="cursor-pointer flex flex-col items-center space-y-2"
                >
                  <Upload className="h-8 w-8 text-stone" />
                  <span className="text-sm text-charcoal font-medium">
                    Click to upload category image
                  </span>
                  <span className="text-xs text-stone">
                    PNG, JPG, GIF up to 5MB
                  </span>
                </label>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative">
                  <div className="aspect-video rounded-lg overflow-hidden border border-border">
                    <img
                      src={imagePreview}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
            </div>
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              Sort Order
            </label>
            <input
              type="number"
              min="0"
              value={formData.sort_order}
              onChange={(e) => setFormData(prev => ({ ...prev, sort_order: e.target.value }))}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                errors.sort_order ? "border-red-500" : "border-border"
              }`}
              placeholder="Enter sort order"
            />
            {errors.sort_order && <p className="text-red-500 text-xs mt-1">{errors.sort_order}</p>}
          </div>

          {/* Active Status */}
          <div>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                className="w-4 h-4 text-soft-beige border-border rounded focus:ring-soft-beige"
              />
              <span className="text-sm text-charcoal">Active</span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-soft-beige text-charcoal hover:bg-stone"
            >
              {isSubmitting ? (category ? "Updating..." : "Creating...") : (category ? "Update Category" : "Create Category")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
