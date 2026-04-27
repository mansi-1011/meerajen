/** Server-only helpers (getServerSideProps / getStaticProps). No browser APIs. */
export function getServerApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.API_URL ||
    'http://localhost:5000/api'
  ).replace(/\/$/, '');
}

export async function serverFetchJson<T>(path: string): Promise<T> {
  const base = getServerApiBase();
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`;
  const res = await fetch(url);
  const data = (await res.json()) as T;
  if (!res.ok) {
    const msg = (data as any)?.error?.message || (data as any)?.message || res.statusText;
    throw new Error(msg);
  }
  return data;
}
