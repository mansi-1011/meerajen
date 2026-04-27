import React, { useState } from 'react';
import Head from 'next/head';
import { useCart } from '../hooks/useCart';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { orderAPI } from '../lib/api';

const CheckoutPage = () => {
  const {
    cartItems,
    clearCart,
    getSubtotal,
    getTax,
    getShipping,
    getTotal,
  } = useCart();

  const [formData, setFormData] = useState({
    shippingAddress: {
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
    paymentMethod: 'credit_card',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });

  const [isProcessing, setIsProcessing] = useState(false);

  const handleInputChange = (section: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setIsProcessing(true);

    try {
      // Create order from cart items
      const orderItems = cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product?.price || 0,
      }));
      
      const orderData = {
        items: orderItems,
        totalAmount: getTotal(),
        shippingAddress: formData.shippingAddress,
        paymentMethod: formData.paymentMethod,
      };

      const response = await orderAPI.create(orderData);

      if (response.success) {
        // Clear cart and redirect to order confirmation
        clearCart();
        alert('Order placed successfully!');
        // In a real app, redirect to order confirmation page
        window.location.href = `/order-confirmation/${response.data?.id}`;
      } else {
        alert(response.message || 'Order failed');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred while processing your order');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Head>
        <title>Checkout - Meera Jen Jewels</title>
        <meta name="description" content="Complete your jewelry purchase" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              
              {cartItems.length === 0 ? (
                <p className="text-gray-500">Your cart is empty</p>
              ) : (
                <div className="space-y-3">
                  {cartItems.map(item => (
                    <div key={item.productId} className="flex justify-between items-center py-3 border-b">
                      <div className="flex-1">
                        <h3 className="text-sm font-medium">{item.product?.title}</h3>
                        <p className="text-xs text-gray-500">{item.product?.shop?.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">${(item.product?.price || 0).toFixed(2)} × {item.quantity}</p>
                        <p className="font-semibold">${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Price Breakdown */}
              {cartItems.length > 0 && (
                <div className="mt-6 pt-6 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span>${getSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span>${getTax().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span>${getShipping().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold pt-2 border-t">
                    <span>Total</span>
                    <span className="text-indigo-600">${getTotal().toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Checkout Form */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-6">Shipping & Payment</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Shipping Address */}
                <div>
                  <h3 className="text-lg font-medium mb-4">Shipping Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="First Name"
                      value={formData.shippingAddress.firstName}
                      onChange={(e) => handleInputChange('shippingAddress', 'firstName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={formData.shippingAddress.lastName}
                      onChange={(e) => handleInputChange('shippingAddress', 'lastName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Address"
                    value={formData.shippingAddress.address}
                    onChange={(e) => handleInputChange('shippingAddress', 'address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="City"
                      value={formData.shippingAddress.city}
                      onChange={(e) => handleInputChange('shippingAddress', 'city', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                      required
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={formData.shippingAddress.state}
                      onChange={(e) => handleInputChange('shippingAddress', 'state', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                      required
                    />
                    <input
                      type="text"
                      placeholder="ZIP Code"
                      value={formData.shippingAddress.zipCode}
                      onChange={(e) => handleInputChange('shippingAddress', 'zipCode', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                      required
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <h3 className="text-lg font-medium mb-4">Payment Method</h3>
                  <div className="space-y-4">
                    <select
                      value={formData.paymentMethod}
                      onChange={(e) => handleInputChange('paymentMethod', 'paymentMethod', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                    >
                      <option value="credit_card">Credit Card</option>
                      <option value="debit_card">Debit Card</option>
                      <option value="paypal">PayPal</option>
                    </select>
                    
                    {formData.paymentMethod === 'credit_card' && (
                      <div className="space-y-4">
                        <input
                          type="text"
                          placeholder="Card Number"
                          value={formData.cardNumber}
                          onChange={(e) => handleInputChange('paymentMethod', 'cardNumber', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                          required
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input
                            type="text"
                            placeholder="MM/YY"
                            value={formData.expiryDate}
                            onChange={(e) => handleInputChange('paymentMethod', 'expiryDate', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                            required
                          />
                          <input
                            type="text"
                            placeholder="CVV"
                            value={formData.cvv}
                            onChange={(e) => handleInputChange('paymentMethod', 'cvv', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                            required
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isProcessing || cartItems.length === 0}
                  className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isProcessing ? 'Processing...' : `Place Order - $${getTotal().toFixed(2)}`}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
