import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, token } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nextPath =
    typeof router.query.next === 'string' ? router.query.next : null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const r = await login(email, password);
      toast.success('Signed in');
      if (nextPath) {
        await router.push(nextPath);
        return;
      }
      if (r === 'SELLER') await router.push('/seller-dashboard');
      else if (r === 'SUPER_ADMIN') await router.push('/admin');
      else await router.push('/products');
    } catch (err: any) {
      toast.error(err?.message || 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (token) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-600">
        You are already signed in.{' '}
        <Link href="/products" className="text-amber-700 font-medium">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
      <p className="mt-2 text-slate-600 text-sm">
        Use your customer or seller account. Platform admins use the same login.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        No account?{' '}
        <Link href="/register" className="text-amber-700 font-medium">
          Create one
        </Link>
      </p>
    </div>
  );
}
