"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Mail, Lock, ArrowRight, Check } from "lucide-react"
import { API_BASE_URL } from "@/config/api"

export default function AuthPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })

      const data = await response.json()

      if (response.ok && data.token) {
        // Store the token and user data
        localStorage.setItem('auth_token', data.token)
        localStorage.setItem('user_data', JSON.stringify(data.user))
        
        setIsSubmitting(false)
        
        // Check if user is admin and redirect accordingly
        if (data.user.role === 'admin') {
          window.location.href = "/admin"
        } else {
          alert('Access denied. Admin privileges required.')
        }
      } else {
        setIsSubmitting(false)
        // Handle different error scenarios
        if (data.message) {
          setErrors({ email: data.message })
        } else if (response.status === 401) {
          setErrors({ email: "Invalid credentials" })
        } else {
          setErrors({ email: "Login failed. Please try again." })
        }
      }
    } catch (error) {
      setIsSubmitting(false)
      console.error('Login error:', error)
      setErrors({ email: "Network error. Please check your connection." })
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  return (
    <div className="min-h-screen bg-warm-white flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-cream to-soft-beige p-12 flex-col justify-center">
        <div className="max-w-md mx-auto">
          <div className="flex items-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-soft-beige rounded-full flex items-center justify-center">
              <span className="text-charcoal font-bold">LL</span>
            </div>
            <span className="text-2xl font-light text-charcoal">Little Luxury</span>
          </div>
          
          <h1 className="text-4xl font-light text-charcoal mb-6">
            Admin Portal
          </h1>
          
          <p className="text-stone mb-8 leading-relaxed">
            Access the administrative dashboard to manage inventory, process orders, and monitor business performance.
          </p>

          <div className="space-y-6">
            <div className="flex items-start space-x-3">
              <Check className="h-5 w-5 text-soft-beige mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-charcoal">Inventory Management</h3>
                <p className="text-sm text-stone">Complete control over product variants and stock levels</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <Check className="h-5 w-5 text-soft-beige mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-charcoal">Order Processing</h3>
                <p className="text-sm text-stone">Streamlined workflow for managing customer orders</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <Check className="h-5 w-5 text-soft-beige mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-charcoal">Analytics Dashboard</h3>
                <p className="text-sm text-stone">Real-time metrics and business insights</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          {/* Mobile Header */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-soft-beige rounded-full flex items-center justify-center">
                <span className="text-charcoal font-bold text-sm">LL</span>
              </div>
              <span className="text-xl font-light text-charcoal">Little Luxury</span>
            </div>
            <h1 className="text-2xl font-light text-charcoal">Admin Login</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                    errors.email ? "border-red-500" : "border-border"
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige ${
                    errors.password ? "border-red-500" : "border-border"
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-stone hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-soft-beige text-charcoal hover:bg-stone py-3"
            >
              {isSubmitting ? (
                "Processing..."
              ) : (
                <>
                  Sign In to Admin Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-stone">
              Admin access required to continue
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
