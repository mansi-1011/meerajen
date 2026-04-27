import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { shopAPI } from '../../lib/api';

export default function RegisterShopPage() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || role !== 'SELLER') {
      toast.error('Seller account required');
      return;
    }
    setSubmitting(true);
    try {
      await shopAPI.create({ name, description });
      toast.success('Shop submitted for approval');
      await router.push('/seller-dashboard');
    } catch (err: any) {
      toast.error(err?.message || 'Could not create shop');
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
          <title>Open a shop — Meera Jen</title>
        </Head>
        <p>
          <Link href="/register" className="text-amber-800 font-medium">
            Register as a seller
          </Link>{' '}
          or{' '}
          <Link href="/login" className="text-amber-800 font-medium">
            sign in
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Open your shop — Meera Jen</title>
      </Head>
      <div className="max-w-lg mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-slate-900">Create your storefront</h1>
        <p className="text-sm text-slate-600 mt-2">
          After submission, a super-admin approves your shop before products appear in the public catalog.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4 bg-white p-6 rounded-xl border border-slate-200">
          <div>
            <label className="block text-sm font-medium text-slate-700">Shop name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit for approval'}
          </button>
        </form>
      </div>
    </>
  );
}
