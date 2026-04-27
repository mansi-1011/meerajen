import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../lib/api';

type Stats = {
  totalUsers: number;
  totalSellers: number;
  totalCustomers: number;
  shopsPending: number;
  shopsApproved: number;
  totalOrders: number;
  revenue: number;
  totalProducts: number;
};

export default function AdminHomePage() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!token || role !== 'SUPER_ADMIN') {
      router.replace('/login?next=/admin');
      return;
    }
    (async () => {
      try {
        const data = await adminAPI.dashboard();
        setStats(data.stats);
      } catch (e: any) {
        toast.error(e?.message || 'Could not load admin dashboard');
      }
    })();
  }, [token, role, loading, router]);

  if (loading || !token || role !== 'SUPER_ADMIN') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">
        Checking access…
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Super admin — Meera Jen</title>
      </Head>
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Operations dashboard</h1>
            <p className="text-sm text-slate-600 mt-1">
              Amazon / Myntra-style control plane for users, sellers, catalog, and orders.
            </p>
          </div>
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link
              href="/admin"
              className="rounded-md bg-slate-900 text-white px-3 py-1.5 font-medium"
            >
              Overview
            </Link>
            <Link
              href="/admin/shops"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              Shops
            </Link>
            <Link
              href="/admin/orders"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              Orders
            </Link>
            <Link
              href="/admin/users"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              Users
            </Link>
          </nav>
        </div>

        {stats && (
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Users', stats.totalUsers],
              ['Sellers', stats.totalSellers],
              ['Shops pending', stats.shopsPending],
              ['Live shops', stats.shopsApproved],
              ['Orders', stats.totalOrders],
              ['GMV (confirmed+)', `₹${stats.revenue.toFixed(2)}`],
              ['Active SKUs', stats.totalProducts],
              ['Customers', stats.totalCustomers],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
