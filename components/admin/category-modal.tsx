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
        setErrors({ image: "يرجى اختيار ملف صورة" })
        return
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ image: "يجب أن يكون حجم الصورة أقل من 5MB" })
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
      newErrors.name = "اسم التصنيف مطلوب"
    }

    if (!formData.image) {
      newErrors.image = "صورة التصنيف مطلوبة"
    }

    if (!formData.sort_order || parseInt(formData.sort_order) < 0) {
      newErrors.sort_order = "ترتيب العرض يجب أن يكون رقماً موجباً"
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
        setErrors({ name: "يرجى تسجيل الدخول مرة أخرى للمتابعة." })
        setIsSubmitting(false)
        return
      }

      console.log('🔑 Using token:', token.substring(0, 20) + '...')
      
      // Test basic connection first
      const canConnect = await testConnection()
      if (!canConnect) {
        setErrors({ name: "تعذر الاتصال بالخادم. يرجى التأكد من:\n• تشغيل الخادم على 80.135.120.192:8000\n• استقرار اتصال الشبكة\n• عدم وجود جدار حماية يمنع الطلب" })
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
            setErrors({ name: `خطأ من الخادم: ${response.status} ${response.statusText}` })
          }
        } catch {
          setErrors({ name: `خطأ من الخادم: ${response.status} ${response.statusText}` })
        }
        setIsSubmitting(false)
        return
      }

      const data = await response.json()

      if (data.message) {
        alert(isEdit ? 'تم تحديث التصنيف بنجاح!' : 'تم إنشاء التصنيف بنجاح!')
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
        setErrors({ name: "استجابة غير متوقعة من الخادم." })
      }
    } catch (error) {
      console.error('Category creation error:', error)
      
      // Type guard for error handling
      const typedError = error as Error & { name?: string }
      
      if (typedError.name === 'AbortError') {
        setErrors({ name: "انتهت مهلة الطلب. تحقق من الاتصال وحاول مرة أخرى." })
      } else if (typedError.message && typedError.message.includes('Failed to fetch')) {
        setErrors({ name: "تعذر الاتصال بالخادم. تحقق من:\n1. تشغيل الخادم\n2. صحة رابط API\n3. استقرار اتصال الشبكة\n4. عدم وجود جدار حماية يمنع الطلب" })
      } else {
        setErrors({ name: `خطأ في الشبكة: ${typedError.message || 'حدث خطأ غير معروف'}` })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-warm-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-medium text-charcoal">
            {category ? 'تعديل التصنيف' : 'إنشاء تصنيف جديد'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category Name */}
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              اسم التصنيف *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                errors.name ? "border-red-500" : "border-border"
              }`}
              placeholder="أدخل اسم التصنيف"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Category Image */}
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              صورة التصنيف *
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
                    اضغط لرفع صورة التصنيف
                  </span>
                  <span className="text-xs text-stone">
                    PNG أو JPG أو GIF حتى 5MB
                  </span>
                </label>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative">
                  <div className="aspect-video rounded-lg overflow-hidden border border-border">
                    <img
                      src={imagePreview}
                      alt="معاينة التصنيف"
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
              ترتيب العرض
            </label>
            <input
              type="number"
              min="0"
              value={formData.sort_order}
              onChange={(e) => setFormData(prev => ({ ...prev, sort_order: e.target.value }))}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                errors.sort_order ? "border-red-500" : "border-border"
              }`}
              placeholder="أدخل ترتيب العرض"
            />
            {errors.sort_order && <p className="text-red-500 text-xs mt-1">{errors.sort_order}</p>}
          </div>

          {/* Active Status */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                className="w-4 h-4 text-soft-beige border-border rounded focus:ring-soft-beige"
              />
              <span className="text-sm text-charcoal">نشط</span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-soft-beige text-charcoal hover:bg-stone"
            >
              {isSubmitting ? (category ? "جاري التحديث..." : "جاري الإنشاء...") : (category ? "تحديث التصنيف" : "إنشاء التصنيف")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
