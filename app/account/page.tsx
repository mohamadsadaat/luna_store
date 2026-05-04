"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { User, ShoppingBag, Heart, Settings, LogOut, ArrowRight } from "lucide-react"
import { formatMoney } from "@/lib/money"

export default function AccountPage() {
  const [isLogin, setIsLogin] = useState(true)

  const orders = [
    {
      id: "LL-2024-001",
      date: "2024-01-15",
      status: "Delivered",
      total: 156
    },
    {
      id: "LL-2024-002", 
      date: "2024-01-10",
      status: "Shipped",
      total: 89
    }
  ]

  if (isLogin) {
    return (
      <div className="min-h-screen bg-warm-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-light text-charcoal mb-2">My Account</h1>
            <p className="text-stone">Manage your account and view your orders</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-cream rounded-2xl p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 bg-soft-beige rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-charcoal" />
                  </div>
                  <div>
                    <h3 className="font-medium text-charcoal">Welcome Back!</h3>
                    <p className="text-sm text-stone">customer@example.com</p>
                  </div>
                </div>
                
                <nav className="space-y-2">
                  <Link href="/account/orders" className="flex items-center space-x-3 px-4 py-2 text-charcoal hover:bg-warm-white rounded-lg transition-colors">
                    <ShoppingBag className="h-4 w-4" />
                    <span>Order History</span>
                  </Link>
                  <Link href="/account/wishlist" className="flex items-center space-x-3 px-4 py-2 text-charcoal hover:bg-warm-white rounded-lg transition-colors">
                    <Heart className="h-4 w-4" />
                    <span>Wishlist</span>
                  </Link>
                  <Link href="/account/settings" className="flex items-center space-x-3 px-4 py-2 text-charcoal hover:bg-warm-white rounded-lg transition-colors">
                    <Settings className="h-4 w-4" />
                    <span>Account Settings</span>
                  </Link>
                  <button className="flex items-center space-x-3 px-4 py-2 text-stone hover:text-charcoal rounded-lg transition-colors w-full text-left">
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Recent Orders */}
              <div className="bg-warm-white rounded-2xl border border-border p-6">
                <h2 className="text-xl font-medium text-charcoal mb-4">Recent Orders</h2>
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border-b border-border pb-4 last:border-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-charcoal">{order.id}</p>
                          <p className="text-sm text-stone">{order.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-charcoal">{formatMoney(order.total)}</p>
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Link href="/account/orders">
                  <Button variant="outline" className="w-full mt-4">
                    View All Orders
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/wishlist">
                  <div className="bg-warm-white rounded-2xl border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <Heart className="h-8 w-8 text-soft-beige mb-3" />
                    <h3 className="font-medium text-charcoal mb-1">My Wishlist</h3>
                    <p className="text-sm text-stone">View and manage your saved items</p>
                  </div>
                </Link>
                
                <Link href="/account/settings">
                  <div className="bg-warm-white rounded-2xl border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <Settings className="h-8 w-8 text-soft-beige mb-3" />
                    <h3 className="font-medium text-charcoal mb-1">Account Settings</h3>
                    <p className="text-sm text-stone">Update your profile and preferences</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Login/Register Form
  return (
    <div className="min-h-screen bg-warm-white flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-light text-charcoal mb-2">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-stone">
            {isLogin ? "Sign in to your account to continue" : "Join us to start shopping"}
          </p>
        </div>

        <div className="bg-cream rounded-2xl p-8">
          <form className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                  placeholder="Enter your full name"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                Email Address
              </label>
              <input
                type="email"
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                placeholder="Enter your email"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                Password
              </label>
              <input
                type="password"
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-beige"
                placeholder="Enter your password"
              />
            </div>
            
            <Button type="submit" className="w-full bg-soft-beige text-charcoal hover:bg-stone">
              {isLogin ? "Sign In" : "Create Account"}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-soft-beige hover:text-stone transition-colors text-sm"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
