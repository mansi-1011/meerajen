import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../lib/api';

type ShopRow = {
  id: number;
  name: string;
  isApproved: boolean;
  seller?: { email: string };
  _count?: { products: number };
};

export default function AdminShopsPage() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [shops, setShops] = useState<ShopRow[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const f = filter === 'all' ? undefined : filter;
    const data = await adminAPI.shops(f);
    setShops(data.shops || []);
  }, [filter]);

  useEffect(() => {
    if (loading) return;
    if (!token || role !== 'SUPER_ADMIN') {
      router.replace('/login?next=/admin/shops');
      return;
    }
    load().catch((e) => toast.error(e?.message || 'Failed to load shops'));
  }, [token, role, loading, router, load]);

  const approve = async (id: number) => {
    setBusyId(id);
    try {
      await adminAPI.approveShop(id);
      toast.success('Shop approved');
      await load();
    } catch (e: any) {
      toast.error(e?.message || 'Approve failed');
    } finally {
      setBusyId(null);
    }
  };

  const reject = async (id: number) => {
    setBusyId(id);
    try {
      await adminAPI.rejectShop(id);
      toast.success('Shop unlisted / rejected');
      await load();
    } catch (e: any) {
      toast.error(e?.message || 'Update failed');
    } finally {
      setBusyId(null);
    }
  };

  if (loading || !token || role !== 'SUPER_ADMIN') {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">…</div>;
  }

  return (
    <>
      <Head>
        <title>Admin — Shops</title>
      </Head>
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Seller shops</h1>
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link href="/admin" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Overview
            </Link>
            <Link href="/admin/shops" className="rounded-md bg-slate-900 text-white px-3 py-1.5">
              Shops
            </Link>
            <Link href="/admin/orders" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Orders
            </Link>
            <Link href="/admin/users" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Users
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex gap-2">
          {(['pending', 'approved', 'all'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium border ${
                filter === f
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Shop</th>
                <th className="px-4 py-3 font-semibold">Seller</th>
                <th className="px-4 py-3 font-semibold">Products</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shops.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{s.name}</td>
                  <td className="px-4 py-3 text-slate-600">{s.seller?.email}</td>
                  <td className="px-4 py-3">{s._count?.products ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        s.isApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {s.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    {!s.isApproved ? (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => approve(s.id)}
                        className="text-emerald-700 font-medium hover:underline disabled:opacity-50"
                      >
                        Approve
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => reject(s.id)}
                        className="text-red-600 font-medium hover:underline disabled:opacity-50"
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {shops.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No shops in this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
