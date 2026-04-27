import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../lib/api';

type UserRow = {
  id: number;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  shop?: { name: string; isApproved: boolean } | null;
};

export default function AdminUsersPage() {
  const router = useRouter();
  const { token, role, loading } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('');

  const load = useCallback(async () => {
    const params: Record<string, string | number> = { limit: 50, page: 1 };
    if (roleFilter) params.role = roleFilter;
    const data = await adminAPI.users(params);
    setUsers(data.users || []);
  }, [roleFilter]);

  useEffect(() => {
    if (loading) return;
    if (!token || role !== 'SUPER_ADMIN') {
      router.replace('/login?next=/admin/users');
      return;
    }
    load().catch((e) => toast.error(e?.message || 'Failed to load users'));
  }, [token, role, loading, router, load]);

  if (loading || !token || role !== 'SUPER_ADMIN') {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">…</div>;
  }

  return (
    <>
      <Head>
        <title>Admin — Users</title>
      </Head>
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link href="/admin" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Overview
            </Link>
            <Link href="/admin/shops" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Shops
            </Link>
            <Link href="/admin/orders" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              Orders
            </Link>
            <Link href="/admin/users" className="rounded-md bg-slate-900 text-white px-3 py-1.5">
              Users
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 items-center">
          <span className="text-sm text-slate-600">Filter:</span>
          {['', 'CUSTOMER', 'SELLER', 'SUPER_ADMIN'].map((r) => (
            <button
              key={r || 'all'}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                roleFilter === r
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              {r || 'All'}
            </button>
          ))}
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Shop</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-slate-900">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {u.shop ? (
                      <>
                        {u.shop.name}{' '}
                        <span className="text-xs">
                          ({u.shop.isApproved ? 'approved' : 'pending'})
                        </span>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center text-slate-500">
                    No users.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-xs text-slate-500">
          SUPER_ADMIN accounts must be promoted in the database; public registration cannot create them.
        </p>
      </div>
    </>
  );
}
