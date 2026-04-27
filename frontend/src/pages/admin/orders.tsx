import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../lib/api';

const STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
] as const;

type OrderRow = {
  id: number;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  customer?: { email: string };
  items?: { product?: { title: string }; quantity: number }[];
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const data = await adminAPI.orders({ limit: 50, page: 1 });
    setOrders(data.orders || []);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!token || role !== 'SUPER_ADMIN') {
      router.replace('/login?next=/admin/orders');
      return;
    }
    load().catch((e) => toast.error(e?.message || 'Failed to load orders'));
  }, [token, role, loading, router, load]);

  const onStatus = async (id: number, status: string) => {
    setBusyId(id);
    try {
      await adminAPI.updateOrderStatus(id, status);
      toast.success('Order updated');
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
        <title>Admin — Orders</title>
      </Head>
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link href="/admin" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Overview
            </Link>
            <Link href="/admin/shops" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Shops
            </Link>
            <Link href="/admin/orders" className="rounded-md bg-slate-900 text-white px-3 py-1.5">
              Orders
            </Link>
            <Link href="/admin/users" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Users
            </Link>
          </nav>
        </div>

        <div className="mt-8 space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold">{o.orderNumber}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(o.createdAt).toLocaleString()} · {o.customer?.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">₹{o.totalAmount.toFixed(2)}</p>
                  <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                    Status
                    <select
                      disabled={busyId === o.id}
                      value={o.status}
                      onChange={(e) => onStatus(o.id, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-sm bg-white"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
              <ul className="mt-3 text-sm text-slate-600 border-t border-slate-100 pt-3 space-y-1">
                {o.items?.map((it, i) => (
                  <li key={i}>
                    {it.product?.title} × {it.quantity}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {orders.length === 0 && (
            <p className="text-slate-500 text-center py-12">No orders yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
