import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { orderAPI } from '../lib/api';

type OrderRow = {
  id: number;
  orderNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items?: { quantity: number; product?: { title: string } }[];
};

export default function OrdersPage() {
  const { token, role, loading } = useAuth();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!token || role !== 'CUSTOMER') {
      setFetching(false);
      return;
    }
    (async () => {
      try {
        const data = await orderAPI.getMyOrders();
        setOrders(data.orders || []);
      } catch (e: any) {
        toast.error(e?.message || 'Could not load orders');
      } finally {
        setFetching(false);
      }
    })();
  }, [token, role, loading]);

  if (loading || fetching) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-500">Loading orders…</div>
    );
  }

  if (!token || role !== 'CUSTOMER') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <Head>
          <title>Orders — Meera Jen</title>
        </Head>
        <p className="text-slate-600">
          Order history is available for customer accounts.{' '}
          <Link href="/login" className="text-amber-800 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Your orders — Meera Jen</title>
      </Head>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-slate-900">Your orders</h1>

        {orders.length === 0 ? (
          <p className="mt-8 text-slate-600">
            No orders yet.{' '}
            <Link href="/products" className="text-amber-800 font-medium">
              Start shopping
            </Link>
          </p>
        ) : (
          <ul className="mt-8 space-y-4">
            {orders.map((o) => (
              <li key={o.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-sm text-slate-500">{new Date(o.createdAt).toLocaleString()}</p>
                    <p className="font-mono text-sm font-medium text-slate-800 mt-1">
                      {o.orderNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">₹{o.totalAmount.toFixed(2)}</p>
                    <p className="text-xs uppercase tracking-wide text-amber-800 mt-1">{o.status}</p>
                  </div>
                </div>
                <ul className="mt-4 text-sm text-slate-600 space-y-1 border-t border-slate-100 pt-3">
                  {o.items?.map((it, i) => (
                    <li key={i}>
                      {it.product?.title} × {it.quantity}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
