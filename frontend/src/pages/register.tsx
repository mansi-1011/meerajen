import Link from 'next/link';
import { useRouter } from 'next/router';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register, token, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'CUSTOMER' | 'SELLER'>('CUSTOMER');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({ email, password, role: accountType });
      toast.success('Account created. Signing you in…');
      await login(email, password);
      if (accountType === 'SELLER') await router.push('/seller/register-shop');
      else await router.push('/products');
    } catch (err: any) {
      toast.error(err?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (token) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-slate-600">
        You already have a session.{' '}
        <Link href="/products" className="text-amber-700 font-medium">
          Go to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
      <p className="mt-2 text-slate-600 text-sm">
        Shop as a customer or open a seller storefront (requires admin approval before listing).
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">Account type</span>
          <div className="flex rounded-md border border-slate-200 p-1 bg-slate-50">
            <button
              type="button"
              onClick={() => setAccountType('CUSTOMER')}
              className={`flex-1 rounded py-2 text-sm font-medium ${
                accountType === 'CUSTOMER'
                  ? 'bg-white shadow text-slate-900'
                  : 'text-slate-600'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setAccountType('SELLER')}
              className={`flex-1 rounded py-2 text-sm font-medium ${
                accountType === 'SELLER'
                  ? 'bg-white shadow text-slate-900'
                  : 'text-slate-600'
              }`}
            >
              Seller
            </button>
          </div>
        </div>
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
            autoComplete="new-password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {submitting ? 'Creating…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already registered?{' '}
        <Link href="/login" className="text-amber-700 font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
