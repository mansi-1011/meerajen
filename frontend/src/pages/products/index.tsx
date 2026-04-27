import Link from 'next/link';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Category, Product } from '../../types';
import { getServerApiBase } from '../../lib/serverApi';

type Props = {
  products: Product[];
  categories: Category[];
  pagination: { page: number; limit: number; total: number; pages: number };
  filters: { search?: string; category?: string; page: number };
};

export default function ProductsPage({ products, categories, pagination, filters }: Props) {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>Browse products — Meera Jen Marketplace</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-56 shrink-0 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
              Categories
            </h2>
            <ul className="space-y-1 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    router.push({
                      pathname: '/products',
                      query: { ...router.query, category: undefined, page: 1 },
                    })
                  }
                  className={`text-left w-full hover:text-amber-800 ${
                    !filters.category ? 'font-semibold text-amber-900' : 'text-slate-600'
                  }`}
                >
                  All
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() =>
                      router.push({
                        pathname: '/products',
                        query: { ...router.query, category: c.slug, page: 1 },
                      })
                    }
                    className={`text-left w-full hover:text-amber-800 ${
                      filters.category === c.slug
                        ? 'font-semibold text-amber-900'
                        : 'text-slate-600'
                    }`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Shop</h1>
                {filters.search && (
                  <p className="text-sm text-slate-600 mt-1">
                    Results for “{filters.search}”
                  </p>
                )}
              </div>
              <p className="text-sm text-slate-500">
                {pagination.total} products · Page {pagination.page} of {pagination.pages || 1}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group block bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] bg-slate-100">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h2 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-amber-800">
                      {product.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">{product.shop?.name}</p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-slate-900">
                        ₹{product.price.toFixed(2)}
                      </span>
                      {product.comparePrice && product.comparePrice > product.price && (
                        <span className="text-sm text-slate-400 line-through">
                          ₹{product.comparePrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {products.length === 0 && (
              <div className="mt-12 text-center text-slate-600">
                No products match your filters yet.
              </div>
            )}

            {pagination.pages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                {pagination.page > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      router.push({
                        pathname: '/products',
                        query: { ...router.query, page: pagination.page - 1 },
                      })
                    }
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                  >
                    Previous
                  </button>
                )}
                {pagination.page < pagination.pages && (
                  <button
                    type="button"
                    onClick={() =>
                      router.push({
                        pathname: '/products',
                        query: { ...router.query, page: pagination.page + 1 },
                      })
                    }
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                  >
                    Next
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const base = getServerApiBase();
  const page = Math.max(1, parseInt(String(ctx.query.page || '1'), 10) || 1);
  const search = ctx.query.search ? String(ctx.query.search) : undefined;
  const category = ctx.query.category ? String(ctx.query.category) : undefined;

  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('limit', '12');
  qs.set('sortBy', 'createdAt');
  qs.set('sortOrder', 'desc');
  if (search) qs.set('search', search);
  if (category) qs.set('category', category);

  const [prodRes, catRes] = await Promise.all([
    fetch(`${base}/products?${qs.toString()}`),
    fetch(`${base}/categories`),
  ]);

  const prodJson: any = await prodRes.json().catch(() => ({}));
  const catJson: any = await catRes.json().catch(() => ({}));

  if (!prodRes.ok) {
    return {
      props: {
        products: [],
        categories: catJson.categories || [],
        pagination: { page: 1, limit: 12, total: 0, pages: 0 },
        filters: { search, category, page: 1 },
      },
    };
  }

  return {
    props: {
      products: prodJson.products || [],
      categories: catJson.categories || [],
      pagination: prodJson.pagination || { page, limit: 12, total: 0, pages: 1 },
      filters: { search, category, page },
    },
  };
};
