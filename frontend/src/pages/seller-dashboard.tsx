import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { productAPI, shopAPI } from '../lib/api';
import type { Product } from '../types';

export default function SellerDashboard() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [shopApproved, setShopApproved] = useState<boolean | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;

    if (!token || role !== 'SELLER') {
      router.replace('/login?next=/seller-dashboard');
      return;
    }

    (async () => {
      try {
        try {
          const shopData = await shopAPI.getMyShop();
          setShopApproved(shopData.shop?.isApproved ?? false);
          setShopName(shopData.shop?.name ?? null);
        } catch {
          setShopApproved(null);
          setShopName(null);
        }

        const data = await productAPI.getMyProducts();
        setProducts(data.products || []);
      } catch (err: any) {
        setError(err?.message || 'Failed to load products');
        toast.error(err?.message || 'Failed to load products');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [router, token, role, loading]);

  if (loading || !token || role !== 'SELLER') {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-slate-500">
        Loading seller workspace…
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Seller dashboard — Meera Jen</title>
      </Head>
      <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Seller dashboard</h1>
              {shopName && (
                <p className="text-sm text-slate-600 mt-1">
                  Store: <span className="font-semibold text-slate-800">{shopName}</span>
                  {shopApproved === false && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
                      Pending approval
                    </span>
                  )}
                  {shopApproved === true && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
                      Live
                    </span>
                  )}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {!shopName && (
                <Link
                  href="/seller/register-shop"
                  className="inline-flex justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Register shop
                </Link>
              )}
              <button
                type="button"
                onClick={() => router.push('/seller/add-product')}
                className="inline-flex justify-center rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700"
              >
                + Add product
              </button>
            </div>
          </div>

          {shopApproved === false && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Your shop is pending super-admin approval. Buyers will not see your products until it is approved.
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-100 text-sm">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-12 text-slate-500 font-medium">Loading your catalog…</div>
          ) : products.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl shadow-sm border border-slate-100">
              <p className="text-slate-600 mb-4">You have not listed any products yet.</p>
              <button
                type="button"
                onClick={() => router.push('/seller/add-product')}
                className="text-amber-700 font-semibold hover:underline"
              >
                Create your first product
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Product
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/80">
                      <td className="px-6 py-4">
                        <Link
                          href={`/products/${product.slug}`}
                          className="text-sm font-semibold text-slate-900 hover:text-amber-800"
                        >
                          {product.title}
                        </Link>
                        <div className="text-sm text-slate-500 mt-1 line-clamp-2">
                          {product.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
                        ₹{product.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                        {product.stockCount} units
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
