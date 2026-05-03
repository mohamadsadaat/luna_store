"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Package,
  Image as ImageIcon,
  ToggleLeft,
  ToggleRight
} from "lucide-react"
import { API_BASE_URL } from "@/config/api"

interface Collection {
  id: number
  name: string
  slug: string
  description: string
  image_path: string
  image_url: string
  is_active: boolean
  sort_order: number
  products_count: number
  created_at: string
  updated_at: string
}

interface CollectionWithProducts extends Collection {
  products: Array<{
    id: number
    name: string
    category: { id: number; name: string }
    base_price: number
    variants_count: number
    primary_image: string
    images: Array<{
      id: number
      image_url: string
      alt_text: string
      sort_order: number
      is_primary: boolean
    }>
  }>
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [selectedCollection, setSelectedCollection] = useState<CollectionWithProducts | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAddProductsModal, setShowAddProductsModal] = useState(false)
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null)
  const [availableProducts, setAvailableProducts] = useState<any[]>([])
  const [selectedProducts, setSelectedProducts] = useState<number[]>([])
  const [productsLoading, setProductsLoading] = useState(false)
  
  // Create collection form state
  const [createFormData, setCreateFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image_path: '',
    is_active: true,
    sort_order: 1
  })
  const [createLoading, setCreateLoading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  
  // Edit collection form state
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    is_active: true,
    sort_order: 1
  })
  const [editSelectedFile, setEditSelectedFile] = useState<File | null>(null)
  const [editLoading, setEditLoading] = useState(false)

  // Fetch collections
  const fetchCollections = useCallback(async () => {
    setLoading(true)
    setError("")
    
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/collections`, {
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
      console.log('Collections fetched successfully:', data)
      
      setCollections(data.data || [])
    } catch (error) {
      console.error('Error fetching collections:', error)
      setError('Failed to fetch collections. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch available products for adding to collection
  const fetchAvailableProducts = async () => {
    console.log('fetchAvailableProducts called!')
    setProductsLoading(true)
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/products`, {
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
      console.log('Available products data:', data.data)
      if (data.data && data.data.length > 0) {
        console.log('First product structure:', data.data[0])
        console.log('First product primary_image:', data.data[0].primary_image)
        console.log('All product fields:', Object.keys(data.data[0]))
        console.log('First product images:', data.data[0].images)
        console.log('First product image_url:', data.data[0].image_url)
        console.log('First product image:', data.data[0].image)
        console.log('First product image_path:', data.data[0].image_path)
      }
      setAvailableProducts(data.data || [])
    } catch (error) {
      console.error('Error fetching available products:', error)
      setError('Failed to fetch available products. Please try again.')
    } finally {
      setProductsLoading(false)
    }
  }

  // Fetch collection details with products
  const fetchCollectionDetails = async (collectionId: number) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/collections/${collectionId}/with-products`, {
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
      setSelectedCollection(data.data)
      setShowDetailsModal(true)
    } catch (error) {
      console.error('Error fetching collection details:', error)
      setError('Failed to fetch collection details. Please try again.')
    }
  }

  // Toggle collection active status
  const toggleCollectionStatus = async (collection: Collection) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/collections/${collection.id}`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...collection,
          is_active: !collection.is_active
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Refresh collections list
      fetchCollections()
    } catch (error) {
      console.error('Error toggling collection status:', error)
      setError('Failed to update collection status. Please try again.')
    }
  }

  // Edit collection
  const editCollection = async (collectionId: number) => {
    setEditLoading(true)
    setError("")

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      let response: Response

      if (editSelectedFile) {
        console.log('Using FormData format (with image)')
        console.log('Selected file details:', {
          name: editSelectedFile.name,
          type: editSelectedFile.type,
          size: editSelectedFile.size,
          lastModified: editSelectedFile.lastModified
        })
        
        // Use FormData when there's an image to upload
        const formData = new FormData()
        
        // Add text fields - try different field names and formats
        if (editFormData.name.trim()) {
          formData.append('name', editFormData.name.trim())
          console.log('Added name:', editFormData.name.trim())
        }
        
        if (editFormData.description.trim()) {
          formData.append('description', editFormData.description.trim())
          console.log('Added description:', editFormData.description.trim())
        }
        
        // Try both boolean and string formats for is_active
        formData.append('is_active', editFormData.is_active ? '1' : '0')
        console.log('Added is_active (as string):', editFormData.is_active ? '1' : '0')
        
        formData.append('sort_order', editFormData.sort_order.toString())
        console.log('Added sort_order:', editFormData.sort_order.toString())
        
        // Also try adding as _method for Laravel compatibility
        formData.append('_method', 'PUT')
        console.log('Added _method: PUT')
        
        // Validate and add image file
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp']
        if (!allowedTypes.includes(editSelectedFile.type)) {
          throw new Error('Invalid file type. Please upload a valid image file (jpeg, png, jpg, gif, webp)')
        }
        
        // Validate file size (10MB max)
        if (editSelectedFile.size > 10 * 1024 * 1024) {
          throw new Error('File size too large. Please upload an image smaller than 10MB')
        }
        
        formData.append('image', editSelectedFile)
        console.log('Added image file:', editSelectedFile.name)

        console.log('FormData contents:')
        for (let [key, value] of formData.entries()) {
          console.log(key, value instanceof File ? `File: ${value.name} (${(value.size / 1024 / 1024).toFixed(2)}MB)` : value)
        }

        const requestUrl = `${API_BASE_URL}/api/admin/collections/${collectionId}`
        console.log('Making FormData request to:', requestUrl)
        console.log('Request headers:', {
          'Authorization': `Bearer ${token.substring(0, 20)}...`
        })

        response = await fetch(requestUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
            // DO NOT set Content-Type for FormData - browser sets it automatically with boundary
          },
          body: formData
        })
      } else {
        console.log('Using JSON format (no image)')
        // Use JSON when no image is being uploaded
        const requestData = {
          name: editFormData.name.trim(),
          description: editFormData.description.trim() || null,
          is_active: editFormData.is_active,
          sort_order: editFormData.sort_order
        }

        console.log('Request data:', requestData)

        response = await fetch(`${API_BASE_URL}/api/admin/collections/${collectionId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
        })
      }

      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Edit collection error:', errorText)
        
        if (response.status === 422) {
          // Validation error
          const errorData = JSON.parse(errorText)
          if (errorData.errors) {
            const errorMessages = Object.values(errorData.errors).flat()
            throw new Error(errorMessages.join(', '))
          }
        }
        
        throw new Error(`Failed to edit collection: ${response.status}`)
      }

      const data = await response.json()
      console.log('Collection edited successfully:', data)
      console.log('Updated collection data:', data.data)
      console.log('Updated image_path:', data.data?.image_path)
      console.log('Full response structure:', JSON.stringify(data, null, 2))
      
      // Show success message
      alert('Collection updated successfully!')
      
      // Reset form
      setEditFormData({
        name: '',
        description: '',
        is_active: true,
        sort_order: 1
      })
      setEditSelectedFile(null)
      
      // Close modal
      setShowEditModal(false)
      setEditingCollection(null)
      
      // Refresh collections list
      await fetchCollections()
    } catch (error) {
      console.error('Error editing collection:', error)
      setError(error instanceof Error ? error.message : 'Failed to edit collection. Please try again.')
    } finally {
      setEditLoading(false)
    }
  }

  // Add products to collection
  const addProductsToCollection = async (collectionId: number, productIds: number[]) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/collections/${collectionId}/products/add`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          product_ids: productIds
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('Products added to collection successfully:', data)
      
      // Refresh collection details
      await fetchCollectionDetails(collectionId)
      
      // Show success message
      alert('Products added to collection successfully!')
    } catch (error) {
      console.error('Error adding products to collection:', error)
      setError('Failed to add products to collection. Please try again.')
    }
  }

  // Create collection
  const createCollection = async () => {
    if (!createFormData.name.trim()) {
      setError('Collection name is required')
      return
    }

    setCreateLoading(true)
    setError("")

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      let response: Response

      if (selectedFile) {
        console.log('Using FormData format (with image)')
        // Use FormData when there's an image to upload
        const formData = new FormData()
        
        // Generate slug from name if not provided
        const slug = createFormData.slug.trim() || createFormData.name
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim()

        formData.append('name', createFormData.name.trim())
        formData.append('slug', slug)
        
        if (createFormData.description.trim()) {
          formData.append('description', createFormData.description.trim())
        }
        
        formData.append('is_active', createFormData.is_active ? '1' : '0')
        formData.append('sort_order', createFormData.sort_order.toString())
        
        // Validate and add image file
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp']
        if (!allowedTypes.includes(selectedFile.type)) {
          throw new Error('Invalid file type. Please upload a valid image file (jpeg, png, jpg, gif, webp)')
        }
        
        // Validate file size (10MB max)
        if (selectedFile.size > 10 * 1024 * 1024) {
          throw new Error('File size too large. Please upload an image smaller than 10MB')
        }
        
        formData.append('image', selectedFile)

        console.log('FormData contents:')
        for (let [key, value] of formData.entries()) {
          console.log(key, value instanceof File ? `File: ${value.name} (${(value.size / 1024 / 1024).toFixed(2)}MB)` : value)
        }

        response = await fetch(`${API_BASE_URL}/api/admin/collections`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
            // DO NOT set Content-Type for FormData - browser sets it automatically with boundary
          },
          body: formData
        })
      } else {
        console.log('Using JSON format (no image)')
        // Use JSON when no image is being uploaded
        const slug = createFormData.slug.trim() || createFormData.name
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim()

        const requestData = {
          name: createFormData.name.trim(),
          slug: slug,
          description: createFormData.description.trim(),
          image_path: createFormData.image_path.trim(),
          is_active: createFormData.is_active,
          sort_order: createFormData.sort_order
        }

        console.log('Request data:', requestData)

        response = await fetch(`${API_BASE_URL}/api/admin/collections`, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
        })
      }

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Create collection error:', errorText)
        throw new Error(`Failed to create collection: ${response.status}`)
      }

      const data = await response.json()
      console.log('Collection created successfully:', data)
      
      // Reset form
      setCreateFormData({
        name: '',
        slug: '',
        description: '',
        image_path: '',
        is_active: true,
        sort_order: 1
      })
      setSelectedFile(null)
      
      // Close modal
      setShowCreateModal(false)
      
      // Refresh collections list
      await fetchCollections()
      
      // Show success message
      alert('Collection created successfully!')
    } catch (error) {
      console.error('Error creating collection:', error)
      setError('Failed to create collection. Please try again.')
    } finally {
      setCreateLoading(false)
    }
  }

  // Delete collection
  const deleteCollection = async (collectionId: number, collectionName: string) => {
    if (!confirm(`Are you sure you want to delete "${collectionName}"? This action cannot be undone.`)) {
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError("Please login to continue")
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/collections/${collectionId}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Refresh collections list
      fetchCollections()
    } catch (error) {
      console.error('Error deleting collection:', error)
      setError('Failed to delete collection. Please try again.')
    }
  }

  // Filter collections based on search
  const filteredCollections = collections.filter(collection =>
    collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collection.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  useEffect(() => {
    fetchCollections()
  }, [fetchCollections])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Collections</h1>
          <p className="text-gray-600">Manage your product collections</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Collection
        </Button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search collections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Collections Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading collections...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchCollections}>Try Again</Button>
        </div>
      ) : filteredCollections.length === 0 ? (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No collections found</p>
          <Button onClick={() => setShowCreateModal(true)} className="mt-4">
            Create your first collection
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCollections.map((collection) => (
            <div key={collection.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
              {/* Collection Image */}
              <div className="aspect-video bg-gray-100">
                {collection.image_path ? (
                  <img
                    src={`${API_BASE_URL}/storage/${collection.image_path}`}
                    alt={collection.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE4MCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0Ij5JbWFnZSBOb3QgQXZhaWxhYmxlPC90ZXh0Pgo8L3N2Zz4='
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="h-12 w-12 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Collection Info */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">{collection.name}</h3>
                  <div className="flex items-center gap-1">
                    {collection.is_active ? (
                      <ToggleRight className="h-5 w-5 text-green-500" />
                    ) : (
                      <ToggleLeft className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
                
                {collection.description && (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{collection.description}</p>
                )}
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                  <span>{collection.products_count} products</span>
                  <span>Order: {collection.sort_order}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchCollectionDetails(collection.id)}
                    className="flex items-center gap-1"
                  >
                    <Eye className="h-3 w-3" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingCollection(collection)
                      setEditFormData({
                        name: collection.name,
                        description: collection.description || '',
                        is_active: collection.is_active,
                        sort_order: collection.sort_order || 1
                      })
                      setEditSelectedFile(null)
                      setShowEditModal(true)
                    }}
                    className="flex items-center gap-1"
                  >
                    <Edit className="h-3 w-3" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleCollectionStatus(collection)}
                    className={`flex items-center gap-1 ${
                      collection.is_active ? 'text-yellow-600 hover:bg-yellow-50' : 'text-green-600 hover:bg-green-50'
                    }`}
                  >
                    {collection.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteCollection(collection.id, collection.name)}
                    className="flex items-center gap-1 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Collection Details Modal */}
      {showDetailsModal && selectedCollection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">{selectedCollection.name}</h2>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    fetchAvailableProducts()
                    setShowAddProductsModal(true)
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Products
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowDetailsModal(false)}
                >
                  ×
                </Button>
              </div>
            </div>

            {selectedCollection.description && (
              <p className="text-gray-600 mb-4">{selectedCollection.description}</p>
            )}

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Products ({selectedCollection.products_count})
              </h3>
              
              {selectedCollection.products.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No products in this collection</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedCollection.products.map((product) => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {product.primary_image ? (
                            <img
                              src={`${API_BASE_URL}/storage/${product.primary_image}`}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                console.log('Collection product image failed to load:', `${API_BASE_URL}/storage/${product.primary_image}`)
                                console.log('Product data:', product)
                                // Try alternative path or use first image from images array
                                if (product.images && product.images.length > 0 && product.images[0].image_url) {
                                  e.currentTarget.src = product.images[0].image_url
                                } else {
                                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiBmaWxsPSIjZjdmN2Y3Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTkiIGZvbnQtc2l6ZT0iMTAiPk5vIEltYWc8L3RleHQ+Cjwvc3ZnPg=='
                                }
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="h-4 w-4 text-gray-400" />
                            </div>
                          )}
                        </div>
                        
                        {/* Product Info */}
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 truncate">{product.name}</h4>
                          <p className="text-sm text-gray-600">{product.category.name}</p>
                          <p className="text-sm font-medium text-gray-900">${product.base_price}</p>
                          <p className="text-xs text-gray-500">{product.variants_count} variants</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Collection Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Create New Collection</h2>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false)
                  setCreateFormData({
                    name: '',
                    slug: '',
                    description: '',
                    image_path: '',
                    is_active: true,
                    sort_order: 1
                  })
                  setError("")
                }}
              >
                ×
              </Button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault()
              createCollection()
            }}>
              <div className="space-y-4">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Collection Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={createFormData.name}
                    onChange={(e) => setCreateFormData({...createFormData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter collection name"
                    required
                  />
                </div>

                {/* Slug Field */}
                <div>
                  <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">
                    Slug (URL-friendly name)
                  </label>
                  <input
                    type="text"
                    id="slug"
                    value={createFormData.slug}
                    onChange={(e) => setCreateFormData({...createFormData, slug: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="collection-slug (auto-generated if empty)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave empty to auto-generate from name
                  </p>
                </div>

                {/* Description Field */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={createFormData.description}
                    onChange={(e) => setCreateFormData({...createFormData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Describe this collection..."
                  />
                </div>

                {/* Image Upload Field */}
                <div>
                  <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                    Collection Image
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 transition-colors">
                    <div className="space-y-1 text-center">
                      {selectedFile ? (
                        <div className="space-y-2">
                          <div className="w-32 h-32 mx-auto bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={URL.createObjectURL(selectedFile)}
                              alt="Selected image"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="text-sm text-gray-600">{selectedFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedFile(null)}
                          >
                            Remove Image
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <label
                              htmlFor="image"
                              className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                            >
                              <span>Upload a file</span>
                              <input
                                id="image"
                                name="image"
                                type="file"
                                className="sr-only"
                                accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) {
                                    setSelectedFile(file)
                                  }
                                }}
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            PNG, JPG, GIF, WEBP up to 10MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* OR Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">OR</span>
                  </div>
                </div>

                {/* Image Path Field (Alternative) */}
                <div>
                  <label htmlFor="image_path" className="block text-sm font-medium text-gray-700 mb-1">
                    Image Path (Alternative)
                  </label>
                  <input
                    type="text"
                    id="image_path"
                    value={createFormData.image_path}
                    onChange={(e) => setCreateFormData({...createFormData, image_path: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="collections/image-name.jpg"
                    disabled={!!selectedFile}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Path relative to storage directory (disabled when image is selected)
                  </p>
                </div>

                {/* Sort Order Field */}
                <div>
                  <label htmlFor="sort_order" className="block text-sm font-medium text-gray-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    id="sort_order"
                    value={createFormData.sort_order}
                    onChange={(e) => setCreateFormData({...createFormData, sort_order: parseInt(e.target.value) || 1})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                  />
                </div>

                {/* Active Status */}
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={createFormData.is_active}
                    onChange={(e) => setCreateFormData({...createFormData, is_active: e.target.checked})}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                    Active (visible to customers)
                  </label>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false)
                    setCreateFormData({
                      name: '',
                      slug: '',
                      description: '',
                      image_path: '',
                      is_active: true,
                      sort_order: 1
                    })
                    setSelectedFile(null)
                    setError("")
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createLoading || !createFormData.name.trim()}
                >
                  {createLoading ? 'Creating...' : 'Create Collection'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Products Modal */}
      {showAddProductsModal && selectedCollection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Add Products to {selectedCollection.name}</h2>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddProductsModal(false)
                  setSelectedProducts([])
                }}
              >
                ×
              </Button>
            </div>

            {productsLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading products...</p>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Select products to add to this collection. {selectedProducts.length} product(s) selected.
                  </p>
                </div>

                <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                  {availableProducts.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No available products found</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {availableProducts.map((product) => {
                        const isInCollection = selectedCollection.products.some(p => p.id === product.id)
                        const isSelected = selectedProducts.includes(product.id)
                        
                        return (
                          <div key={product.id} className="p-4 hover:bg-gray-50">
                            <div className="flex items-center gap-4">
                              <input
                                type="checkbox"
                                id={`product-${product.id}`}
                                checked={isSelected}
                                disabled={isInCollection}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedProducts([...selectedProducts, product.id])
                                  } else {
                                    setSelectedProducts(selectedProducts.filter(id => id !== product.id))
                                  }
                                }}
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              
                              {/* Product Image */}
                              <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                {product.primary_image_url ? (
                                  <img
                                    src={product.primary_image_url}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      console.log('Product image failed to load:', product.primary_image_url)
                                      console.log('Product data:', product)
                                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiBmaWxsPSIjZjdmN2Y3Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTkiIGZvbnQtc2l6ZT0iMTAiPk5vIEltYWc8L3RleHQ+Cjwvc3ZnPg=='
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon className="h-4 w-4 text-gray-400" />
                                  </div>
                                )}
                              </div>
                              
                              {/* Product Info */}
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{product.name}</h4>
                                <p className="text-sm text-gray-600">{product.category?.name || 'No category'}</p>
                                <p className="text-sm font-medium text-gray-900">${product.base_price}</p>
                              </div>
                              
                              {/* Status */}
                              <div className="text-sm">
                                {isInCollection ? (
                                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                    In Collection
                                  </span>
                                ) : isSelected ? (
                                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                    Selected
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                                    Available
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddProductsModal(false)
                      setSelectedProducts([])
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedProducts.length > 0) {
                        addProductsToCollection(selectedCollection.id, selectedProducts)
                        setShowAddProductsModal(false)
                        setSelectedProducts([])
                      } else {
                        alert('Please select at least one product to add.')
                      }
                    }}
                    disabled={selectedProducts.length === 0}
                  >
                    Add {selectedProducts.length} Product(s)
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Edit Collection Modal */}
      {showEditModal && editingCollection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Edit Collection</h2>
              <Button
                variant="outline"
                onClick={() => {
                  setShowEditModal(false)
                  setEditFormData({
                    name: '',
                    description: '',
                    is_active: true,
                    sort_order: 1
                  })
                  setEditSelectedFile(null)
                  setEditingCollection(null)
                  setError("")
                }}
              >
                ×
              </Button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault()
              editCollection(editingCollection.id)
            }}>
              <div className="space-y-4">
                {/* Name Field */}
                <div>
                  <label htmlFor="edit_name" className="block text-sm font-medium text-gray-700 mb-1">
                    Collection Name
                  </label>
                  <input
                    type="text"
                    id="edit_name"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter collection name"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Required field
                  </p>
                </div>

                {/* Description Field */}
                <div>
                  <label htmlFor="edit_description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="edit_description"
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Describe this collection..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Optional field
                  </p>
                </div>

                {/* Sort Order Field */}
                <div>
                  <label htmlFor="edit_sort_order" className="block text-sm font-medium text-gray-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    id="edit_sort_order"
                    value={editFormData.sort_order}
                    onChange={(e) => setEditFormData({...editFormData, sort_order: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum value: 0
                  </p>
                </div>

                {/* Image Upload Field */}
                <div>
                  <label htmlFor="edit_image" className="block text-sm font-medium text-gray-700 mb-1">
                    Collection Image (Optional)
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 transition-colors">
                    <div className="space-y-1 text-center">
                      {editSelectedFile ? (
                        <div className="space-y-2">
                          <div className="w-32 h-32 mx-auto bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={URL.createObjectURL(editSelectedFile)}
                              alt="Selected image"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="text-sm text-gray-600">{editSelectedFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(editSelectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditSelectedFile(null)}
                          >
                            Remove Image
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {editingCollection.image_path && (
                            <div className="mb-4">
                              <p className="text-sm text-gray-600 mb-2">Current image:</p>
                              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-lg overflow-hidden">
                                <img
                                  src={`${API_BASE_URL}/storage/${editingCollection.image_path}`}
                                  alt="Current collection image"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE4MCIgZmlsbD0iI2Y3ZjdmNyIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0Ij5JbWFnZSBOb3QgQXZhaWxhYmxlPC90ZXh0Pgo8L3N2Zz4='
                                  }}
                                />
                              </div>
                            </div>
                          )}
                          <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <label
                              htmlFor="edit_image"
                              className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                            >
                              <span>Upload a new image</span>
                              <input
                                id="edit_image"
                                name="edit_image"
                                type="file"
                                className="sr-only"
                                accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) {
                                    setEditSelectedFile(file)
                                  }
                                }}
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            PNG, JPG, GIF, WEBP up to 10MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Upload new image to replace the current one
                  </p>
                </div>

                {/* Active Status */}
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="edit_is_active"
                    checked={editFormData.is_active}
                    onChange={(e) => setEditFormData({...editFormData, is_active: e.target.checked})}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="edit_is_active" className="text-sm font-medium text-gray-700">
                    Active (visible to customers)
                  </label>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditFormData({
                      name: '',
                      description: '',
                      is_active: true,
                      sort_order: 1
                    })
                    setEditSelectedFile(null)
                    setEditingCollection(null)
                    setError("")
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={editLoading || !editFormData.name.trim()}
                >
                  {editLoading ? 'Updating...' : 'Update Collection'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
