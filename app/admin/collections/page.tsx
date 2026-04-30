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

      // Generate slug from name if not provided
      const slug = createFormData.slug.trim() || createFormData.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-')

      const requestData = {
        name: createFormData.name.trim(),
        slug: slug,
        description: createFormData.description.trim(),
        image_path: createFormData.image_path.trim(),
        is_active: createFormData.is_active,
        sort_order: createFormData.sort_order
      }

      const response = await fetch(`${API_BASE_URL}/api/admin/collections`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      })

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
                              src={`${API_BASE_URL}/${product.primary_image}`}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 text-gray-400" />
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

                {/* Image Path Field */}
                <div>
                  <label htmlFor="image_path" className="block text-sm font-medium text-gray-700 mb-1">
                    Image Path
                  </label>
                  <input
                    type="text"
                    id="image_path"
                    value={createFormData.image_path}
                    onChange={(e) => setCreateFormData({...createFormData, image_path: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="collections/image-name.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Path relative to storage directory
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
                                {product.primary_image ? (
                                  <img
                                    src={`${API_BASE_URL}/${product.primary_image}`}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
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

      {/* Edit Collection Modal Placeholder */}
      {showEditModal && editingCollection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Edit Collection</h2>
            <p className="text-gray-600 mb-4">Collection edit form will be implemented here.</p>
            <Button onClick={() => setShowEditModal(false)}>Close</Button>
          </div>
        </div>
      )}
    </div>
  )
}
