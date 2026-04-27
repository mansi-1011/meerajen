import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { categoryAPI, productAPI } from '../../lib/api';
import type { Category } from '../../types';

export default function AddProductPage() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [stockCount, setStockCount] = useState('10');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrls, setImageUrls] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading || !token || role !== 'SELLER') return;
    (async () => {
      try {
        const data = await categoryAPI.getAll();
        setCategories(data.categories || []);
        if (data.categories?.[0]) setCategoryId(String(data.categories[0].id));
      } catch {
        toast.error('Could not load categories');
      }
    })();
  }, [token, role, loading]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || role !== 'SELLER') return;

    const images = imageUrls
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await productAPI.create({
        title,
        description,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : undefined,
        stockCount: parseInt(stockCount, 10),
        categoryId: parseInt(categoryId, 10),
        images,
        tags: [],
      });
      toast.success('Product created');
      await router.push('/seller-dashboard');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-500">Loading…</div>;
  }

  if (!token || role !== 'SELLER') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-600">
        <Head>
          <title>Add product — Meera Jen</title>
        </Head>
        Seller access only.{' '}
        <Link href="/login" className="text-amber-800 font-medium">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Add product — Seller</title>
      </Head>
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">New product</h1>
          <Link href="/seller-dashboard" className="text-sm text-amber-800 hover:underline">
            Back to dashboard
          </Link>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-4 bg-white p-6 rounded-xl border border-slate-200">
          <div>
            <label className="block text-sm font-medium text-slate-700">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Price (₹)</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Compare-at (optional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Stock</label>
              <input
                required
                type="number"
                min="0"
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Category</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {categories.length === 0 && <option value="">No categories — create one as admin</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Image URLs (comma or newline separated)
            </label>
            <textarea
              value={imageUrls}
              onChange={(e) => setImageUrls(e.target.value)}
              rows={3}
              placeholder="https://…"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <p className="text-xs text-slate-500 mt-1">
              Use your CDN or upload via API; paste direct image links here for a quick listing.
            </p>
          </div>
          <button
            type="submit"
            disabled={submitting || !categoryId}
            className="w-full rounded-md bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? 'Saving…' : 'Publish product'}
          </button>
        </form>
      </div>
    </>
  );
}
