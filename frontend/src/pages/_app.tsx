import type { AppProps } from 'next';
import Head from 'next/head';
import { Toaster } from 'react-hot-toast';
import Layout from '../components/Layout';
import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../contexts/CartContext';
import '../styles/globals.css';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Meera Jen Jewels — Marketplace</title>
        <meta
          name="description"
          content="Jewelry-only multi-vendor marketplace: shop fine jewelry, manage your boutique, or run platform operations."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <AuthProvider>
        <CartProvider>
          <Layout>
            <Component {...pageProps} />
          </Layout>
          <Toaster position="top-center" />
        </CartProvider>
      </AuthProvider>
    </>
  );
}

export default MyApp;
