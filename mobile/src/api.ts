import Constants from 'expo-constants';

/** Set `extra.apiUrl` in app.json, or EXPO_PUBLIC_API_URL in .env for your machine LAN IP. */
export function getApiBase(): string {
  const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;
  return (extra?.apiUrl || 'http://localhost:5000/api').replace(/\/$/, '');
}

export async function fetchProducts(params?: Record<string, string>) {
  const base = getApiBase();
  const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
  const res = await fetch(`${base}/products${qs}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || data?.message || 'Products request failed');
  return data.products as any[];
}
