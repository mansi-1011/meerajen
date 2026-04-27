import { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ShoppingBagIcon, UserIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { productAPI, categoryAPI } from '../lib/api';
import { Product, Category } from '../types';
import { useCart } from '../hooks/useCart';
import Cart from '../components/Cart';

interface HomePageProps {
  featuredProducts: Product[];
  categories: Category[];
}

export default function HomePage({ featuredProducts, categories }: HomePageProps) {
  const { cartItems, addToCart, getTotalItems, isOpen, setIsOpen } = useCart();

  return (
    <>
      <Head>
        <title>Meera Jen Jewels - Exquisite Jewelry Collection</title>
        <meta name="description" content="Discover stunning handcrafted jewelry at Meera Jen Jewels. Shop our collection of rings, necklaces, earrings, and more." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <Link href="/" className="flex items-center">
                <h1 className="text-2xl font-bold text-indigo-600">
                  Meera Jen <span className="text-indigo-400">Jewels</span>
                </h1>
              </Link>

              {/* Search Bar */}
              <div className="hidden md:flex flex-1 max-w-md mx-8">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products, categories..."
                    className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="hidden md:flex space-x-8">
                <Link href="/products" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  Shop
                </Link>
                <Link href="/categories" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  Categories
                </Link>
                <Link href="/orders" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  Orders
                </Link>
              </nav>

              {/* User Account */}
              <div className="flex items-center space-x-4">
                <Link href="/login" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                  <UserIcon className="h-5 w-5 inline-block mr-2" />
                  Sign In
                </Link>
                <Link href="/register" className="bg-indigo-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
                  Register
                </Link>
              </div>

              {/* Cart */}
              <div className="relative">
                <button
                  onClick={() => setIsOpen(true)}
                  className="flex items-center p-2 text-gray-700 hover:text-indigo-600"
                >
                  <ShoppingBagIcon className="h-6 w-6" />
                  {getTotalItems() > 0 && (
                    <span className="ml-2 bg-indigo-600 text-white text-xs rounded-full px-2 py-1">
                      {getTotalItems()}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-purple-900 to-indigo-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
                Exquisite Jewelry for
                <span className="block text-indigo-200">Every Occasion</span>
              </h1>
              <p className="mt-3 max-w-md mx-auto text-base text-indigo-200 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                Discover handcrafted pieces that blend traditional craftsmanship with contemporary design
              </p>
              <div className="mt-8 flex justify-center">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10"
                >
                  Shop Collection
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-gray-900">Shop by Category</h2>
              <p className="mt-4 max-w-2xl text-xl text-gray-600 mx-auto">
                Find the perfect piece from our curated collections
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="group block p-6 border border-gray-200 rounded-lg hover:border-indigo-500 transition-colors"
                >
                  <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600">
                      {category.name}
                    </h3>
                    <p className="mt-2 text-sm text-gray-600">
                      {category.description}
                    </p>
                    {category._count && (
                      <p className="mt-1 text-xs text-gray-500">
                        {category._count.products} items
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-extrabold text-gray-900">Featured Products</h2>
                <p className="mt-4 max-w-2xl text-xl text-gray-600 mx-auto">
                  Handpicked pieces from our finest collection
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <div key={product.id} className="group">
                    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
                      <div className="p-4">
                        {product.images && product.images.length > 0 && (
                          <div className="aspect-w-1 aspect-h-1 w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
                            <img
                              src={product.images[0]}
                              alt={product.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <div className="mt-4">
                          <div className="flex justify-between items-start">
                            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600">
                              {product.title}
                            </h3>
                            {product.shop && (
                              <p className="mt-1 text-xs text-gray-500">
                                {product.shop.name}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-lg font-bold text-gray-900">
                              ${product.price.toFixed(2)}
                            </span>
                            {product.comparePrice && product.comparePrice > product.price && (
                              <span className="ml-2 text-sm text-gray-500 line-through">
                                ${product.comparePrice.toFixed(2)}
                              </span>
                            )}
                            <button
                              onClick={() => addToCart(product)}
                              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 text-sm font-medium"
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center mt-12">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200 md:py-4 md:text-lg md:px-10"
                >
                  View All Products
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="md:flex md:justify-between">
              <div className="mb-4 md:mb-0">
                <span className="text-sm text-gray-500">
                  © {new Date().getFullYear()} Meera Jen Jewels
                </span>
              </div>
              <div className="flex space-x-6">
                <Link href="/seller/register" className="text-gray-700 hover:text-indigo-600">
                  Sell on Marketplace
                </Link>
                <Link href="/about" className="text-gray-700 hover:text-indigo-600">
                  About Us
                </Link>
                <Link href="/contact" className="text-gray-700 hover:text-indigo-600">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </footer>

        {/* Cart Component */}
        <Cart />
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  try {
    // Fetch categories
    const categoriesResponse = await categoryAPI.getAll();
    const categories = categoriesResponse.categories || [];

    // Fetch featured products (latest 8 products)
    const productsResponse = await productAPI.getAll({ limit: 8, sortBy: 'createdAt', sortOrder: 'desc' });
    const featuredProducts = productsResponse.products || [];

    return {
      props: {
        featuredProducts,
        categories,
      },
      revalidate: 60, // Revalidate every minute
    };
  } catch (error) {
    return {
      props: {
        featuredProducts: [],
        categories: [],
      },
      revalidate: 60,
    };
  }
};
