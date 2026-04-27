import Link from 'next/link';
import Head from 'next/head';
import { useCart } from '../contexts/CartContext';

export default function CartPage() {
  const { lines, setQuantity, removeItem, count } = useCart();

  const subtotal = lines.reduce(
    (s, l) => s + (l.product?.price ?? 0) * l.quantity,
    0
  );

  return (
    <>
      <Head>
        <title>Cart — Meera Jen</title>
      </Head>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-slate-900">Shopping cart</h1>
        <p className="text-sm text-slate-600 mt-1">{count} items</p>

        {lines.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
            Your cart is empty.{' '}
            <Link href="/products" className="text-amber-700 font-medium">
              Browse products
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {lines.map((line) => (
              <div
                key={line.productId}
                className="flex gap-4 bg-white rounded-xl border border-slate-200 p-4"
              >
                <div className="w-24 h-24 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                  {line.product?.images?.[0] ? (
                    <img
                      src={line.product.images[0]}
                      alt={line.product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${line.product?.slug || line.productId}`}
                    className="font-semibold text-slate-900 hover:text-amber-800 line-clamp-2"
                  >
                    {line.product?.title || `Product #${line.productId}`}
                  </Link>
                  <p className="text-sm text-slate-600 mt-1">
                    ₹{(line.product?.price ?? 0).toFixed(2)} each
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <label className="text-sm text-slate-700 flex items-center gap-2">
                      Qty
                      <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(e) =>
                          setQuantity(line.productId, Math.max(1, parseInt(e.target.value, 10) || 1))
                        }
                        className="w-16 rounded border border-slate-300 px-2 py-1 text-sm"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeItem(line.productId)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    ₹{((line.product?.price ?? 0) * line.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}

            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
              <span className="text-slate-700">Subtotal</span>
              <span className="text-xl font-bold text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="block w-full text-center rounded-md bg-amber-600 py-3 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Proceed to checkout
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
