'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export function Header() {
  const pathname = usePathname()
  const { user } = useAuthStore()
  const { cart, toggleCart } = useCartStore()
  const { logoutMutation } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const navLinks = [
    { href: '/products', label: 'Products' },
    { href: '/products?featured=true', label: 'Featured' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-primary-200">
      <div className="container-xl">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="font-display text-xl font-bold text-primary-900 tracking-tight">
              ShopCo
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'text-sm font-medium transition-colors',
                    pathname === link.href
                      ? 'text-primary-900'
                      : 'text-primary-500 hover:text-primary-900'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={toggleCart}
                  className="relative p-2 text-primary-600 hover:text-primary-900 transition-colors"
                  aria-label="Cart"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                  </svg>
                  {(cart?.total_items ?? 0) > 0 && (
                    <span className="absolute -top-1 -right-1 bg-accent-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full font-medium">
                      {cart?.total_items}
                    </span>
                  )}
                </button>

                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 text-sm text-primary-700 hover:text-primary-900 transition-colors"
                  >
                    <div className="w-7 h-7 bg-primary-900 text-white flex items-center justify-center text-xs font-semibold">
                      {user.first_name?.[0]?.toUpperCase()}
                    </div>
                    <span className="hidden md:block font-medium">{user.first_name}</span>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-primary-200 shadow-lg z-10 animate-slide-down">
                      <Link href="/dashboard" className="block px-4 py-2.5 text-sm text-primary-700 hover:bg-primary-50" onClick={() => setUserMenuOpen(false)}>
                        Dashboard
                      </Link>
                      <Link href="/orders" className="block px-4 py-2.5 text-sm text-primary-700 hover:bg-primary-50" onClick={() => setUserMenuOpen(false)}>
                        My Orders
                      </Link>
                      {(user.role === 'admin' || user.role === 'vendor') && (
                        <Link href="/admin/products" className="block px-4 py-2.5 text-sm text-primary-700 hover:bg-primary-50" onClick={() => setUserMenuOpen(false)}>
                          Admin
                        </Link>
                      )}
                      <div className="border-t border-primary-100 mt-1">
                        <button
                          onClick={() => {
                            setUserMenuOpen(false)
                            logoutMutation.mutate()
                          }}
                          className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-secondary py-2 px-4 text-sm">
                  Login
                </Link>
                <Link href="/register" className="btn-primary py-2 px-4 text-sm">
                  Sign Up
                </Link>
              </div>
            )}

            <button
              className="md:hidden p-2 text-primary-600"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-primary-100 animate-slide-down">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 text-sm text-primary-700 hover:text-primary-900"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
