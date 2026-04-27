import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { orderAPI, paymentAPI } from '../lib/api';

type PaymentMode = 'demo' | 'razorpay' | null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-razorpay-checkout]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.setAttribute('data-razorpay-checkout', '1');
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { token, role, loading: authLoading } = useAuth();
  const { lines, clear, count } = useCart();
  const [busy, setBusy] = useState(false);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(null);

  const subtotal = lines.reduce(
    (s, l) => s + (l.product?.price ?? 0) * l.quantity,
    0
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cfg = await paymentAPI.getConfig();
        if (cancelled) return;
        setPaymentMode(cfg.mode === 'razorpay' && cfg.keyId ? 'razorpay' : 'demo');
      } catch {
        if (!cancelled) setPaymentMode('demo');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const placeOrder = async () => {
    if (!token) {
      await router.push(`/login?next=${encodeURIComponent('/checkout')}`);
      return;
    }
    if (role !== 'CUSTOMER') {
      toast.error('Checkout requires a customer account. Sign in as a shopper.');
      return;
    }
    if (lines.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setBusy(true);
    let razorpayOpened = false;
    try {
      const payload = {
        items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      };
      const created = await orderAPI.create(payload);
      const orderId = created.order?.id as number | undefined;
      if (!orderId) throw new Error('Order created but no id returned');

      const mode = paymentMode || 'demo';

      if (mode === 'razorpay') {
        const scriptOk = await loadRazorpayScript();
        if (!scriptOk || !window.Razorpay) {
          throw new Error('Could not load Razorpay checkout');
        }

        const rzp = await paymentAPI.createRazorpayOrder(orderId);

        const instance = new window.Razorpay({
          key: rzp.keyId,
          order_id: rzp.razorpayOrderId,
          amount: rzp.amount,
          currency: rzp.currency || 'INR',
          name: 'Meera Jen Jewels',
          description: 'Jewelry order',
          theme: { color: '#d97706' },
          modal: {
            ondismiss: () => setBusy(false),
          },
          handler: async (response) => {
            try {
              await paymentAPI.verifyRazorpay({
                orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              clear();
              toast.success('Payment successful');
              await router.push('/orders');
            } catch (e: any) {
              toast.error(e?.message || 'Payment verification failed');
            } finally {
              setBusy(false);
            }
          },
        });

        razorpayOpened = true;
        instance.open();
        return;
      }

      await orderAPI.confirmPayment(String(orderId));
      clear();
      toast.success('Order placed (demo payment)');
      await router.push('/orders');
    } catch (e: any) {
      toast.error(e?.message || 'Checkout failed');
    } finally {
      if (!razorpayOpened) setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-500">Loading…</div>
    );
  }

  return (
    <>
      <Head>
        <title>Checkout — Meera Jen</title>
      </Head>

      <div className="max-w-xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-600 mt-2">
          Jewelry marketplace checkout.{' '}
          {paymentMode === 'razorpay'
            ? 'Secured payments via Razorpay (INR).'
            : 'Demo mode: no real charge until you add Razorpay keys on the API.'}
        </p>

        {!token && (
          <div className="mt-6 rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
            <Link href={`/login?next=${encodeURIComponent('/checkout')}`} className="font-semibold underline">
              Sign in
            </Link>{' '}
            with a customer account to place an order.
          </div>
        )}

        {token && role !== 'CUSTOMER' && (
          <div className="mt-6 rounded-lg bg-slate-100 p-4 text-sm text-slate-700">
            You are signed in as {role}. Register a separate customer account to shop, or extend the API for
            seller purchases.
          </div>
        )}

        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Items</span>
            <span className="font-medium">{count}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-100">
            <span>Total</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Backend env: set <code className="font-mono">RAZORPAY_KEY_ID</code> and{' '}
          <code className="font-mono">RAZORPAY_KEY_SECRET</code>, then run{' '}
          <code className="font-mono">npx prisma migrate dev</code> (or{' '}
          <code className="font-mono">db push</code>) so <code className="font-mono">razorpayOrderId</code>{' '}
          exists on orders.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link
            href="/cart"
            className="flex-1 text-center rounded-md border border-slate-300 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to cart
          </Link>
          <button
            type="button"
            onClick={placeOrder}
            disabled={busy || lines.length === 0 || paymentMode === null}
            className="flex-1 rounded-md bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {busy
              ? 'Processing…'
              : paymentMode === 'razorpay'
                ? 'Pay with Razorpay'
                : 'Place order (demo)'}
          </button>
        </div>
      </div>
    </>
  );
}
