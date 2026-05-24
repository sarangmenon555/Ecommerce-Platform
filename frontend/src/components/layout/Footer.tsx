import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-primary-900 text-primary-300 mt-auto">
      <div className="container-xl py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1">
            <span className="font-display text-xl font-bold text-white tracking-tight">ShopCo</span>
            <p className="mt-3 text-sm leading-relaxed">
              Curated products for discerning customers. Quality, authenticity, and exceptional service.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-primary-400 mb-4">Shop</h4>
            <ul className="space-y-2.5">
              {['All Products', 'Featured', 'New Arrivals', 'Sale'].map((item) => (
                <li key={item}>
                  <Link href="/products" className="text-sm hover:text-white transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-primary-400 mb-4">Account</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'My Account', href: '/dashboard' },
                { label: 'Orders', href: '/orders' },
                { label: 'Cart', href: '/cart' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-primary-400 mb-4">Support</h4>
            <ul className="space-y-2.5">
              {['Help Center', 'Shipping Policy', 'Returns', 'Contact Us'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm hover:text-white transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-800 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-primary-500">
            {new Date().getFullYear()} ShopCo. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-primary-500">
            <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
