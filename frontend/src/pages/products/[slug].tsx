import Head from 'next/head';
import Link from 'next/link';
import { GetServerSideProps } from 'next';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useCart } from '../../contexts/CartContext';
import type { Product } from '../../types';
import { getServerApiBase } from '../../lib/serverApi';

type Props = { product: Product };

export default function ProductDetailPage({ product }: Props) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  const onAdd = () => {
    if (product.stockCount < qty) {
      toast.error('Not enough stock available');
      return;
    }
    addItem(product as Product, qty);
    toast.success('Added to cart');
  };

  const mainImage = product.images?.[0];

  return (
    <>
      <Head>
        <title>{product.title} — Meera Jen</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-sm text-slate-500 mb-6">
          <Link href="/products" className="hover:text-amber-800">
            Shop
          </Link>
          {product.category?.slug && (
            <>
              <span className="mx-2">/</span>
              <Link
                href={`/products?category=${product.category.slug}`}
                className="hover:text-amber-800"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span className="mx-2">/</span>
          <span className="text-slate-800">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden aspect-square lg:aspect-auto lg:min-h-[420px]">
            {mainImage ? (
              <img src={mainImage} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                No image
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-slate-900">{product.title}</h1>
            <p className="mt-2 text-sm text-slate-500">
              Sold by{' '}
              <span className="font-medium text-slate-700">{product.shop?.name}</span>
            </p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-slate-900">
                ₹{product.price.toFixed(2)}
              </span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-lg text-slate-400 line-through">
                  ₹{product.comparePrice.toFixed(2)}
                </span>
              )}
            </div>

            {(product as any).averageRating > 0 && (
              <p className="mt-3 text-sm text-amber-800">
                ★ {(product as any).averageRating?.toFixed?.(1)} ({(product as any).reviewCount}{' '}
                reviews)
              </p>
            )}

            <p className="mt-6 text-slate-700 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>

            <p className="mt-4 text-sm text-slate-600">
              Stock:{' '}
              <span className="font-medium">
                {product.stockCount > 0 ? `${product.stockCount} available` : 'Out of stock'}
              </span>
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                Qty
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stockCount)}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-20 rounded-md border border-slate-300 px-2 py-1"
                />
              </label>
              <button
                type="button"
                onClick={onAdd}
                disabled={product.stockCount <= 0}
                className="rounded-md bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                Add to cart
              </button>
              <Link
                href="/cart"
                className="text-sm font-medium text-amber-800 hover:underline"
              >
                View cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const slug = ctx.params?.slug;
  if (!slug || Array.isArray(slug)) {
    return { notFound: true };
  }

  const base = getServerApiBase();
  const res = await fetch(`${base}/products/${encodeURIComponent(slug)}`);
  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.product) {
    return { notFound: true };
  }

  return { props: { product: json.product } };
};
