import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { role, logout, token } = useAuth();
  const { count } = useCart();
  const [q, setQ] = useState('');

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`/products?search=${encodeURIComponent(term)}`);
    else router.push('/products');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center gap-4 lg:gap-8">
            <Link href="/" className="text-lg font-bold tracking-tight text-amber-900 shrink-0">
              Meera Jen <span className="text-amber-600">Jewelry</span>
            </Link>

            <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-xl">
              <input
                type="search"
                placeholder="Search products, categories…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full rounded-l-md border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
              <button
                type="submit"
                className="rounded-r-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                Search
              </button>
            </form>

            <nav className="flex items-center gap-2 sm:gap-4 ml-auto text-sm">
              <Link href="/products" className="text-slate-700 hover:text-amber-800 hidden sm:inline">
                Shop
              </Link>
              <Link
                href="/cart"
                className="relative text-slate-700 hover:text-amber-800 font-medium"
              >
                Cart
                {count > 0 && (
                  <span className="absolute -top-2 -right-3 min-w-[1.25rem] rounded-full bg-amber-600 px-1 text-center text-[10px] text-white">
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </Link>

              {token && role === 'CUSTOMER' && (
                <Link href="/orders" className="text-slate-700 hover:text-amber-800 hidden sm:inline">
                  Orders
                </Link>
              )}

              {token && role === 'SELLER' && (
                <Link href="/seller-dashboard" className="text-slate-700 hover:text-amber-800">
                  Seller
                </Link>
              )}

              {token && role === 'SUPER_ADMIN' && (
                <Link href="/admin" className="text-slate-700 hover:text-amber-800 font-semibold">
                  Admin
                </Link>
              )}

              {!token ? (
                <>
                  <Link
                    href="/login"
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-800"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push('/');
                  }}
                  className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100"
                >
                  Sign out
                </button>
              )}
            </nav>
          </div>

          <form onSubmit={onSearch} className="md:hidden pb-3 flex gap-2">
            <input
              type="search"
              placeholder="Search…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-amber-600 px-3 py-2 text-sm text-white"
            >
              Go
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-8 text-sm text-slate-500 flex flex-wrap justify-between gap-4">
          <span>© {new Date().getFullYear()} Meera Jen Jewels</span>
          <div className="flex gap-4">
            <Link href="/seller/register-shop" className="hover:text-amber-800">
              Sell on marketplace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
