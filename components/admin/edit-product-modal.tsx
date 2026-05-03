'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { X, Save, Package, Tag, DollarSign, Star, Plus, Trash2, Upload, Image as ImageIcon, Edit } from 'lucide-react'
import { API_BASE_URL } from '@/config/api'

interface Product {
  id: number
  name: string
  slug: string
  description: string
  status: 'draft' | 'active' | 'archived'
  base_price: number | null
  brand: string | null
  gender: 'boy' | 'girl' | 'unisex'
  is_featured: boolean
  category_id: number
  category?: {
    id: number
    name: string
    slug: string
  }
  variants?: {
    id: number
    product_id: number
    sku: string
    color_name: string
    size_name: string
    age_label: string
    price: string
    compare_price: string | null
    quantity_on_hand: number
    quantity_reserved: number
    available_quantity: number
    is_active: boolean
    images_count: number
    stock_movements_count: number
    created_at: string
    updated_at: string
  }[]
}

interface EditProductModalProps {
  isOpen: boolean
  onClose: () => void
  product: Product | null
  onUpdate: (updatedProduct: Product) => void
}

// Predefined options for dropdowns - Categorized colors
const LIGHT_COLORS = [
  "White", "Cream", "Beige", "Ivory", "Pearl", "Vanilla", "Almond", "Latte", "Champagne", "Bone",
  "Pink", "Rose", "Blush", "Peach", "Coral", "Salmon", "Magenta", "Fuchsia", "Lavender", "Lilac",
  "Yellow", "Gold", "Mustard", "Lemon", "Butter", "Honey", "Amber", "Saffron", "Apricot", "Citrine",
  "Light Blue", "Sky Blue", "Baby Blue", "Powder Blue", "Periwinkle", "Turquoise", "Mint", "Seafoam", "Aqua", "Teal Light",
  "Light Gray", "Silver", "Platinum", "Charcoal Light", "Ash", "Stone", "Sage", "Olive Light", "Khaki", "Taupe",
  "Light Green", "Mint Green", "Pistachio", "Lime Light", "Chartreuse", "Jade Light", "Emerald Light", "Sea Green", "Celery", "Pale Green",
  "Light Purple", "Orchid", "Violet Light", "Plum Light", "Mauve", "Heather", "Wisteria", "Thistle", "Lavender Light", "Periwinkle Purple",
  "Floral", "Star", "Moon", "Cloud", "Rainbow", "Pastel", "Multi Light", "Pattern Light", "Polka Dot Light", "Striped Light"
]

const DARK_COLORS = [
  "Black", "Navy", "Dark Blue", "Royal Blue", "Midnight Blue", "Indigo", "Cobalt", "Sapphire", "Teal", "Dark Teal",
  "Dark Gray", "Charcoal", "Slate", "Graphite", "Anthracite", "Gunmetal", "Steel", "Iron", "Lead", "Dark Silver",
  "Brown", "Dark Brown", "Chocolate", "Coffee", "Espresso", "Chestnut", "Walnut", "Mahogany", "Ebony", "Dark Wood",
  "Dark Green", "Forest Green", "Hunter Green", "Olive Dark", "Army Green", "Pine", "Emerald Dark", "Jade Dark", "Bottle Green", "Moss",
  "Dark Purple", "Royal Purple", "Violet Dark", "Plum Dark", "Eggplant", "Grape", "Berry", "Wine", "Burgundy", "Maroon",
  "Dark Red", "Crimson", "Ruby", "Garnet", "Blood Red", "Fire Engine", "Cherry", "Brick", "Rust", "Mahogany Red",
  "Orange", "Dark Orange", "Burnt Orange", "Terracotta", "Copper", "Bronze", "Rust Orange", "Pumpkin", "Carrot", "Tangerine",
  "Multi Dark", "Pattern Dark", "Striped Dark", "Polka Dot Dark", "Camouflage", "Leopard", "Zebra", "Tiger", "Snake", "Animal Print"
]

// Keep the old COLOR_OPTIONS for backward compatibility
const COLOR_OPTIONS = [...LIGHT_COLORS, ...DARK_COLORS]

const SIZE_OPTIONS = [
  'Newborn', '0-3m', '3-6m', '6-9m', '9-12m', '12-18m', '18-24m', '2T', '3T', '4T', '5T',
  'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL',
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16'
]

const AGE_LABEL_OPTIONS = [
  'Newborn', '0-3 months', '3-6 months', '6-9 months', '9-12 months', '12-18 months', '18-24 months',
  '2 years', '3 years', '4 years', '5 years', '6 years', '7 years', '8 years', '9 years', '10 years',
  '11 years', '12 years', '13 years', '14 years', '15 years', '16 years', 'Toddler', 'Kids', 'Youth'
]

export function EditProductModal({ isOpen, onClose, product, onUpdate }: EditProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    base_price: '',
    is_featured: false
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showAddVariant, setShowAddVariant] = useState(false)
  const [newVariant, setNewVariant] = useState({
    sku: '',
    color_name: '',
    size_name: '',
    age_label: '',
    price: '',
    compare_price: '',
    quantity_on_hand: '',
    quantity_reserved: '0',
    is_active: true
  })
  const [variantErrors, setVariantErrors] = useState<Record<string, string>>({})
  const [variantImages, setVariantImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  
  // Variant management state
  const [variants, setVariants] = useState<any[]>([])
  const [variantsLoading, setVariantsLoading] = useState(false)
  const [variantsError, setVariantsError] = useState<string | null>(null)
  const [variantSearch, setVariantSearch] = useState('')
  const [variantPagination, setVariantPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  })

  // Edit variant state
  const [editingVariant, setEditingVariant] = useState<any | null>(null)
  const [showEditVariant, setShowEditVariant] = useState(false)
  const [editVariantForm, setEditVariantForm] = useState({
    price: '',
    compare_price: '',
    quantity_on_hand: '',
    quantity_reserved: '0',
    is_active: true
  })
  const [editVariantErrors, setEditVariantErrors] = useState<Record<string, string>>({})

  // Delete variant state
  const [deletingVariant, setDeletingVariant] = useState<any | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showDeleteWarning, setShowDeleteWarning] = useState(false)

  // Fetch variants for a product
  const fetchVariants = useCallback(async (search: string = '', page: number = 1) => {
    if (!product) return

    setVariantsLoading(true)
    setVariantsError(null)

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setVariantsError('Please login to continue')
        return
      }

      const searchParams = new URLSearchParams({
        per_page: '10',
        page: page.toString()
      })
      
      if (search.trim()) {
        searchParams.append('search', search.trim())
      }

      console.log('🔍 Fetching variants:', searchParams.toString())

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants?${searchParams}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('✅ Variants fetched successfully:', data)

      setVariants(data.data || [])
      setVariantPagination({
        current_page: data.current_page || 1,
        last_page: data.last_page || 1,
        per_page: data.per_page || 10,
        total: data.total || 0
      })

    } catch (error) {
      console.error('❌ Error fetching variants:', error)
      setVariantsError('Failed to fetch variants. Please try again.')
    } finally {
      setVariantsLoading(false)
    }
  }, [product])

  // Initialize form data and fetch variants when product changes
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        base_price: product.base_price?.toString() || '',
        is_featured: product.is_featured
      })
      // Reset variant state
      setVariantSearch('')
      setVariantPagination({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0
      })
      // Fetch variants
      fetchVariants('', 1)
    }
  }, [product, fetchVariants])

  // Fetch variants when search or pagination changes
  useEffect(() => {
    if (product && isOpen) {
      const timer = setTimeout(() => {
        fetchVariants(variantSearch, variantPagination.current_page)
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [variantSearch, variantPagination.current_page, product, isOpen, fetchVariants])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!product) return

    setIsSubmitting(true)
    setErrors({})

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      // If add variant form is open, create the variant first
      if (showAddVariant) {
        await createVariant()
        return // Don't update product if we just created a variant
      }

      const updateData = {
        name: formData.name,
        base_price: formData.base_price ? parseFloat(formData.base_price) : null,
        is_featured: formData.is_featured
      }

      console.log('📤 Updating product:', product.id, updateData)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      })

      console.log('📥 Response status:', response.status, response.statusText)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to update product:', errorText)
        
        try {
          const errorData = JSON.parse(errorText)
          console.error('❌ Parsed Error:', errorData)
          
          // Handle validation errors
          if (errorData.errors) {
            const newErrors: Record<string, string> = {}
            Object.keys(errorData.errors).forEach(key => {
              newErrors[key] = errorData.errors[key][0]
            })
            setErrors(newErrors)
          }
        } catch {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const updatedProduct = await response.json()
      console.log('✅ Product updated successfully:', updatedProduct)

      // Save all variants after product update
      if (variants.length > 0) {
        try {
          await saveAllVariants()
        } catch (error) {
          console.error('Failed to save variants:', error)
          // Continue with product update even if variants fail
        }
      }

      // Update the product in the parent component
      onUpdate({
        ...product,
        ...updateData
      })

      onClose()
    } catch (error) {
      console.error('Error updating product:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleVariantInputChange = (field: string, value: string | boolean) => {
    setNewVariant(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (variantErrors[field]) {
      setVariantErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleEditVariantInputChange = (field: string, value: string | boolean) => {
    setEditVariantForm(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (editVariantErrors[field]) {
      setEditVariantErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const startEditVariant = (variant: any) => {
    setEditingVariant(variant)
    setEditVariantForm({
      price: variant.price,
      compare_price: '', // Not used in update API
      quantity_on_hand: variant.quantity_on_hand.toString(),
      quantity_reserved: '0', // Not used in update API
      is_active: variant.is_active
    })
    setEditVariantErrors({})
    setShowEditVariant(true)
    setShowAddVariant(false)
  }

  const updateVariantField = (variantId: number, field: string, value: any) => {
    setVariants(prev => prev.map(variant => 
      variant.id === variantId 
        ? { ...variant, [field]: field === 'price' || field === 'quantity_on_hand' ? 
            (field === 'price' ? parseFloat(value) || 0 : parseInt(value) || 0) : 
            value }
        : variant
    ))
  }

  const saveAllVariants = async () => {
    if (!product) return

    const token = localStorage.getItem('auth_token')
    if (!token) {
      throw new Error('No auth token found')
    }

    console.log('💾 Saving all variants...')

    // Save all variants concurrently
    const variantPromises = variants.map(async (variant) => {
      const variantData = {
        price: parseFloat(variant.price),
        quantity_on_hand: parseInt(variant.quantity_on_hand),
        is_active: variant.is_active
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants/${variant.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(variantData)
      })

      if (!response.ok) {
        console.error(`❌ Failed to save variant ${variant.id}:`, response.status)
        throw new Error(`Failed to save variant ${variant.id}`)
      }

      return await response.json()
    })

    try {
      const results = await Promise.all(variantPromises)
      console.log('✅ All variants saved successfully:', results)
      return results
    } catch (error) {
      console.error('❌ Error saving variants:', error)
      throw error
    }
  }

  const checkVariantDeletionEligibility = async (variant: any) => {
    if (!product) return false

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) return false

      console.log('🔍 Checking variant deletion eligibility:', variant.id)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants/${variant.id}/can-delete`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        console.error('❌ Failed to check deletion eligibility:', response.status)
        return false
      }

      const result = await response.json()
      console.log('✅ Deletion eligibility check result:', result)
      
      return result.can_delete || false
    } catch (error) {
      console.error('Error checking deletion eligibility:', error)
      return false
    }
  }

  const startDeleteVariant = async (variant: any) => {
    // First check if variant can be deleted
    const canDelete = await checkVariantDeletionEligibility(variant)
    
    if (!canDelete) {
      // Show warning dialog for variants that cannot be deleted
      setDeletingVariant(variant)
      setShowDeleteWarning(true)
    } else {
      // Show delete confirmation for eligible variants
      setDeletingVariant(variant)
      setShowDeleteConfirm(true)
    }
  }

  const confirmDeleteVariant = async () => {
    if (!deletingVariant || !product) return

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      console.log('🗑️ Deleting variant:', deletingVariant.id)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants/${deletingVariant.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to delete variant:', response.status, errorText)
        
        // Check for foreign key constraint violation
        if (response.status === 500 && errorText.includes('foreign key constraint')) {
          throw new Error('Cannot delete this variant because it has been used in orders. To maintain order history, variants with order history cannot be deleted.')
        }
        
        throw new Error(`Failed to delete variant: ${response.status}`)
      }

      const result = await response.json()
      console.log('✅ Variant deleted successfully:', result)
      
      // Close dialog
      setShowDeleteConfirm(false)
      setDeletingVariant(null)
      
      // Refresh variants list to get latest data
      await fetchVariants(variantSearch, variantPagination.current_page)
      
      // Update parent product data
      if (onUpdate) {
        onUpdate({
          ...product,
          variants: variants.filter(v => v.id !== deletingVariant.id)
        })
      }
      
      // Show success message
      alert('Product variant deleted successfully!')

    } catch (error) {
      console.error('Error deleting variant:', error)
      alert(`Failed to delete variant: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const cancelDeleteVariant = () => {
    setShowDeleteConfirm(false)
    setDeletingVariant(null)
  }

  const closeDeleteWarning = () => {
    setShowDeleteWarning(false)
    setDeletingVariant(null)
  }

  const deleteVariant = async (variantId: number) => {
    if (!product) return

    const variant = variants.find(v => v.id === variantId)
    if (!variant) return

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      console.log('🗑️ Deleting variant:', variantId)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants/${variantId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        console.error('❌ Failed to delete variant:', response.status)
        throw new Error(`Failed to delete variant: ${response.status}`)
      }

      const result = await response.json()
      console.log('✅ Variant deleted successfully:', result)
      
      // Refresh variants list to get latest data
      fetchVariants(variantSearch, variantPagination.current_page)
      
      // Show success message
      alert('Product variant deleted successfully!')

    } catch (error) {
      console.error('Error deleting variant:', error)
      alert('Failed to delete variant. Please try again.')
    }
  }

  const saveVariant = async (variantId: number) => {
    if (!product) return

    const variant = variants.find(v => v.id === variantId)
    if (!variant) return

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      const variantData = {
        price: parseFloat(variant.price),
        quantity_on_hand: parseInt(variant.quantity_on_hand),
        is_active: variant.is_active
      }

      console.log('💾 Saving variant:', variantId, variantData)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants/${variantId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(variantData)
      })

      if (!response.ok) {
        console.error('❌ Failed to save variant:', response.status)
        // Revert the change on error
        fetchVariants(variantSearch, variantPagination.current_page)
        return
      }

      const updatedVariant = await response.json()
      console.log('✅ Variant saved successfully:', updatedVariant)
      
      // Refresh variants list to get latest data
      fetchVariants(variantSearch, variantPagination.current_page)
      
      // Call onUpdate to refresh product data
      if (updatedVariant.data?.product) {
        onUpdate(updatedVariant.data.product)
      }

    } catch (error) {
      console.error('Error saving variant:', error)
      // Revert the change on error
      fetchVariants(variantSearch, variantPagination.current_page)
    }
  }

  const updateVariant = async () => {
    if (!product || !editingVariant) return

    setEditVariantErrors({})
    
    // Basic validation
    const newErrors: Record<string, string> = {}
    if (!editVariantForm.price.trim()) newErrors.price = 'Price is required'
    if (!editVariantForm.quantity_on_hand.trim()) newErrors.quantity_on_hand = 'Quantity is required'

    if (Object.keys(newErrors).length > 0) {
      setEditVariantErrors(newErrors)
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      const variantData = {
        price: parseFloat(editVariantForm.price),
        quantity_on_hand: parseInt(editVariantForm.quantity_on_hand),
        is_active: editVariantForm.is_active
      }

      console.log('📝 Updating variant:', editingVariant.id, variantData)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants/${editingVariant.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(variantData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Failed to update variant:', errorText)
        
        try {
          const errorData = JSON.parse(errorText)
          if (errorData.errors) {
            const apiErrors: Record<string, string> = {}
            Object.keys(errorData.errors).forEach(key => {
              apiErrors[key] = errorData.errors[key][0]
            })
            setEditVariantErrors(apiErrors)
            return
          }
        } catch {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const updatedVariant = await response.json()
      console.log('✅ Variant updated successfully:', updatedVariant)

      // Reset form
      setShowEditVariant(false)
      setEditingVariant(null)
      setEditVariantForm({
        price: '',
        compare_price: '',
        quantity_on_hand: '',
        quantity_reserved: '0',
        is_active: true
      })

      // Show success message
      alert('Variant updated successfully!')
      
      // Refresh variants list
      fetchVariants(variantSearch, variantPagination.current_page)
      
      // Call onUpdate to refresh product data
      onUpdate(updatedVariant.data.product)

    } catch (error) {
      console.error('Error updating variant:', error)
      alert('Failed to update variant. Please try again.')
    }
  }

  const handleVariantImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setVariantImages(files)
    
    // Create previews
    const previews = files.map(file => URL.createObjectURL(file))
    setImagePreviews(previews)
  }

  const removeVariantImage = (index: number) => {
    const newImages = variantImages.filter((_, i) => i !== index)
    const newPreviews = imagePreviews.filter((_, i) => i !== index)
    setVariantImages(newImages)
    setImagePreviews(newPreviews)
  }

  const uploadVariantImages = async (variantId: number) => {
    if (variantImages.length === 0) return

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      // Use the product images endpoint with variant_id parameter
      const productId = product?.id
      if (!productId) {
        console.error('❌ Product ID not found')
        return
      }

      console.log('📸 Starting variant image upload for product:', productId)
      console.log('🎯 Target variant ID:', variantId)
      console.log('📊 Images to upload:', variantImages.length)

      for (let i = 0; i < variantImages.length; i++) {
        const image = variantImages[i]
        const formData = new FormData()
        
        // Add image file
        formData.append('image', image)
        
        // Handle variant_id exactly like backend test - always send variant_id for variant images
        formData.append('variant_id', variantId.toString())
        
        // Add other required fields
        formData.append('alt_text', `${newVariant.color_name} ${newVariant.size_name} - Image ${i + 1}`)
        formData.append('is_primary', i === 0 ? 'true' : 'false') // First image is primary
        
        console.log(`📸 Uploading variant image ${i + 1}/${variantImages.length}: ${image.name} -> variant ${variantId}`)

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
            console.error(`❌ Failed to upload image ${i + 1}:`, image.name)
            console.error('❌ Error:', errorData)
            console.error('❌ Status:', response.status, response.statusText)
          } else {
            const result = await response.json()
            console.log(`✅ Successfully uploaded image ${i + 1}:`, image.name)
            console.log('📋 Response data:', result.data)
          }
        } catch (error) {
          console.error(`❌ Network error uploading image ${i + 1}:`, image.name, error)
        }
      }
    } catch (error) {
      console.error('Error uploading images:', error)
    }
  }

  const createVariant = async () => {
    if (!product) return

    setVariantErrors({})
    
    // Basic validation (removed SKU requirement)
    const newErrors: Record<string, string> = {}
    if (!newVariant.color_name.trim()) newErrors.color_name = 'Color is required'
    if (!newVariant.size_name.trim()) newErrors.size_name = 'Size is required'
    if (!newVariant.price.trim()) newErrors.price = 'Price is required'
    if (!newVariant.quantity_on_hand.trim()) newErrors.quantity_on_hand = 'Quantity is required'

    if (Object.keys(newErrors).length > 0) {
      setVariantErrors(newErrors)
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No auth token found')
      }

      const variantData = {
        sku: '', // Empty SKU - will be auto-generated by backend
        color_name: newVariant.color_name,
        size_name: newVariant.size_name,
        age_label: newVariant.age_label || '',
        price: parseFloat(newVariant.price),
        compare_price: newVariant.compare_price ? parseFloat(newVariant.compare_price) : null,
        quantity_on_hand: parseInt(newVariant.quantity_on_hand),
        quantity_reserved: parseInt(newVariant.quantity_reserved),
        is_active: newVariant.is_active
      }

      console.log('📤 Creating variant:', variantData)

      const response = await fetch(`${API_BASE_URL}/api/admin/products/${product.id}/variants`, {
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
        console.error('❌ Failed to create variant:', errorText)
        
        try {
          const errorData = JSON.parse(errorText)
          if (errorData.errors) {
            const apiErrors: Record<string, string> = {}
            Object.keys(errorData.errors).forEach(key => {
              apiErrors[key] = errorData.errors[key][0]
            })
            setVariantErrors(apiErrors)
            return
          }
        } catch {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const createdVariant = await response.json()
      console.log('✅ Variant created successfully:', createdVariant)

      // Upload images if any
      if (variantImages.length > 0) {
        await uploadVariantImages(createdVariant.data.id)
      }

      // Reset form
      setNewVariant({
        sku: '',
        color_name: '',
        size_name: '',
        age_label: '',
        price: '',
        compare_price: '',
        quantity_on_hand: '',
        quantity_reserved: '0',
        is_active: true
      })
      setVariantImages([])
      setImagePreviews([])
      setShowAddVariant(false)

      // Show success message
      alert('Variant created successfully!')
      
      // Refresh variants list
      fetchVariants(variantSearch, variantPagination.current_page)
      
      // Call onUpdate to refresh product data
      onUpdate(createdVariant.data.product)

    } catch (error) {
      console.error('Error creating variant:', error)
      alert('Failed to create variant. Please try again.')
    }
  }

  if (!isOpen || !product) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Package className="h-6 w-6 text-amber-600" />
            <h2 className="text-xl font-semibold text-gray-900">Edit Product</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900 p-2 hover:bg-gray-100 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Product Info */}
        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2 mb-4">
              <Tag className="h-5 w-5 text-amber-600" />
              Current Product Info
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">ID:</span>
                <span className="text-sm font-medium">{product.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Category:</span>
                <span className="text-sm font-medium">{product.category?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  product.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {product.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Gender:</span>
                <span className="text-sm font-medium capitalize">{product.gender}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Brand:</span>
                <span className="text-sm font-medium">{product.brand || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-900">
                  Product Name *
                </label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('name', e.target.value)}
                  placeholder="Enter product name"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Base Price */}
              <div className="space-y-2">
                <label htmlFor="base_price" className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Base Price
                </label>
                <input
                  id="base_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.base_price}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('base_price', e.target.value)}
                  placeholder="0.00"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    errors.base_price ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.base_price && (
                  <p className="text-sm text-red-500">{errors.base_price}</p>
                )}
              </div>
            </div>

            {/* Featured Product */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="is_featured"
                checked={formData.is_featured}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('is_featured', e.target.checked)}
                className="h-4 w-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
              />
              <label htmlFor="is_featured" className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <Star className="h-4 w-4" />
                Featured Product
              </label>
            </div>

            {/* Variants Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Product Variants</h3>
              <Button
                type="button"
                onClick={() => setShowAddVariant(!showAddVariant)}
                variant="outline"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Variant
              </Button>
            </div>

            {/* Variant Search */}
            <div className="mb-4">
              <input
                type="text"
                value={variantSearch}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVariantSearch(e.target.value)}
                placeholder="Search variants by SKU, color, or size..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Variants List */}
            {variantsLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading variants...</p>
              </div>
            ) : variantsError ? (
              <div className="p-8 text-center">
                <p className="text-red-500 mb-4">{variantsError}</p>
                <Button onClick={() => fetchVariants(variantSearch, variantPagination.current_page)}>
                  Try Again
                </Button>
              </div>
            ) : variants.length === 0 ? (
              <div className="p-8 text-center">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {variantSearch ? 'No Variants Found' : 'No Variants Yet'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {variantSearch ? 'Try adjusting your search' : 'Create your first variant to get started'}
                </p>
                {!variantSearch && (
                  <Button 
                    onClick={() => setShowAddVariant(true)}
                    className="bg-amber-600 text-white hover:bg-amber-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Variant
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  {variants.map((variant) => (
                    <div key={variant.id} className={`p-3 rounded-lg border ${variant.is_active ? 'bg-gray-50 border-gray-200' : 'bg-red-50 border-red-200'}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{variant.sku}</p>
                            <p className="text-xs text-gray-600">
                              {variant.color_name} / {variant.size_name}
                            </p>
                          </div>
                          {!variant.is_active && (
                            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                              Inactive
                            </span>
                          )}
                        </div>
                                              </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Price</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={variant.price}
                            onChange={(e) => updateVariantField(variant.id, 'price', e.target.value)}
                            className={`w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 ${
                              variant.is_active 
                                ? 'border-gray-300 focus:ring-blue-500' 
                                : 'border-gray-200 bg-gray-100 text-gray-600 focus:ring-red-500'
                            }`}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Quantity</label>
                          <input
                            type="number"
                            min="0"
                            value={variant.quantity_on_hand}
                            onChange={(e) => updateVariantField(variant.id, 'quantity_on_hand', e.target.value)}
                            className={`w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 ${
                              variant.is_active 
                                ? 'border-gray-300 focus:ring-blue-500' 
                                : 'border-gray-200 bg-gray-100 text-gray-600 focus:ring-red-500'
                            }`}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                          <select
                            value={variant.is_active ? 'active' : 'inactive'}
                            onChange={(e) => updateVariantField(variant.id, 'is_active', e.target.value === 'active')}
                            className={`w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 ${
                              variant.is_active 
                                ? 'border-gray-300 focus:ring-blue-500' 
                                : 'border-gray-200 bg-gray-100 text-gray-600 focus:ring-red-500'
                            }`}
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </div>
                      </div>
                      
                      <div className="mt-2 text-right">
                        <p className={`text-xs ${
                          variant.available_quantity === 0 
                            ? 'text-red-600' 
                            : variant.available_quantity < 5 
                            ? 'text-yellow-600' 
                            : 'text-green-600'
                        }`}>
                          {variant.available_quantity === 0 ? 'Out of Stock' : 
                           variant.available_quantity < 5 ? 'Low Stock' : 'In Stock'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {variantPagination.last_page > 1 && (
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {variants.length} of {variantPagination.total} variants
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setVariantPagination(prev => ({ ...prev, current_page: prev.current_page - 1 }))}
                        disabled={variantPagination.current_page === 1}
                      >
                        Previous
                      </Button>
                      <span className="px-3 py-1 text-sm text-gray-600">
                        Page {variantPagination.current_page} of {variantPagination.last_page}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setVariantPagination(prev => ({ ...prev, current_page: prev.current_page + 1 }))}
                        disabled={variantPagination.current_page === variantPagination.last_page}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Add Variant Form */}
            {showAddVariant && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Create New Variant</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Color *</label>
                    <select
                      value={newVariant.color_name}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleVariantInputChange('color_name', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        variantErrors.color_name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select a color</option>
                      <optgroup label="🌞 Light Colors">
                        {LIGHT_COLORS.map(color => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </optgroup>
                      <optgroup label="🌙 Dark Colors">
                        {DARK_COLORS.map(color => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </optgroup>
                    </select>
                    {variantErrors.color_name && (
                      <p className="text-sm text-red-500">{variantErrors.color_name}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Size *</label>
                    <select
                      value={newVariant.size_name}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleVariantInputChange('size_name', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        variantErrors.size_name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select a size</option>
                      {SIZE_OPTIONS.map(size => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                    {variantErrors.size_name && (
                      <p className="text-sm text-red-500">{variantErrors.size_name}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Age Label</label>
                    <select
                      value={newVariant.age_label}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleVariantInputChange('age_label', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="">Select age label</option>
                      {AGE_LABEL_OPTIONS.map(age => (
                        <option key={age} value={age}>{age}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newVariant.price}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleVariantInputChange('price', e.target.value)}
                      placeholder="29.99"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        variantErrors.price ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {variantErrors.price && (
                      <p className="text-sm text-red-500">{variantErrors.price}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Compare Price</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newVariant.compare_price}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleVariantInputChange('compare_price', e.target.value)}
                      placeholder="35.00"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Quantity *</label>
                    <input
                      type="number"
                      min="0"
                      value={newVariant.quantity_on_hand}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleVariantInputChange('quantity_on_hand', e.target.value)}
                      placeholder="12"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        variantErrors.quantity_on_hand ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {variantErrors.quantity_on_hand && (
                      <p className="text-sm text-red-500">{variantErrors.quantity_on_hand}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">Reserved</label>
                    <input
                      type="number"
                      min="0"
                      value={newVariant.quantity_reserved}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleVariantInputChange('quantity_reserved', e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                {/* Image Upload Section */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-900">Variant Images</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    <div className="text-center">
                      <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-amber-600 hover:text-amber-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-amber-500">
                          <span>Upload images</span>
                          <input
                            type="file"
                            className="sr-only"
                            multiple
                            accept="image/*"
                            onChange={handleVariantImageChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB each</p>
                    </div>
                  </div>

                  {/* Image Previews */}
                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-4 gap-3">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="h-20 w-20 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => removeVariantImage(index)}
                            className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="variant_active"
                    checked={newVariant.is_active}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleVariantInputChange('is_active', e.target.checked)}
                    className="h-4 w-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                  />
                  <label htmlFor="variant_active" className="text-sm font-medium text-gray-900">
                    Active
                  </label>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={() => setShowAddVariant(false)}
                    variant="outline"
                    size="sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <Button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-600 text-white hover:bg-amber-700"
            >
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Updating...' : 'Update Product'}
            </Button>
          </div>
          </form>
        </div>
      </div>
    
    {/* Delete Variant Warning Dialog */}
    {showDeleteWarning && deletingVariant && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex items-center mb-4">
            <div className="h-6 w-6 bg-amber-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-amber-600 font-bold">!</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Cannot Delete Variant</h3>
          </div>
          
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-4">
              This variant cannot be deleted because it is linked to existing data. To maintain data integrity and statistics accuracy, variants with dependencies cannot be removed.
            </p>
            
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-md mb-4">
              <p className="text-sm text-amber-800 font-medium">
                This variant is linked to:
              </p>
              <ul className="text-sm text-amber-700 mt-2 ml-4 list-disc">
                <li>Order history</li>
                <li>Customer transactions</li>
                <li>Sales statistics</li>
              </ul>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-sm font-medium text-gray-900">
                {deletingVariant.color_name} - {deletingVariant.size_name} - {deletingVariant.age_label}
              </p>
              <p className="text-xs text-gray-500">
                SKU: {deletingVariant.sku || 'N/A'}
              </p>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 p-3 rounded-md mb-6">
            <p className="text-sm text-blue-800">
              <strong>Alternative:</strong> You can deactivate this variant instead by setting its status to inactive, which will prevent it from being used in new orders while preserving historical data.
            </p>
          </div>
          
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={closeDeleteWarning}
              variant="outline"
            >
              I Understand
            </Button>
          </div>
        </div>
      </div>
    )}

    {/* Delete Variant Confirmation Dialog */}
      {showDeleteConfirm && deletingVariant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <Trash2 className="h-6 w-6 text-red-500 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Delete Variant</h3>
            </div>
            
            <div className="mb-6">
              <p className="text-sm text-gray-600 mb-2">
                Are you sure you want to delete this variant?
              </p>
              <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-md mb-4">
                <p className="text-sm text-yellow-800 font-medium">
                  ⚠️ Note: Variants that have been used in orders cannot be deleted to maintain order history.
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-sm font-medium text-gray-900">
                  {deletingVariant.color_name} - {deletingVariant.size_name} - {deletingVariant.age_label}
                </p>
                <p className="text-xs text-gray-500">
                  SKU: {deletingVariant.sku || 'N/A'}
                </p>
              </div>
            </div>
            <p className="text-xs text-red-600 mt-2">
                This action cannot be undone.
              </p>
            
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                onClick={cancelDeleteVariant}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={confirmDeleteVariant}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                Delete Variant
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
