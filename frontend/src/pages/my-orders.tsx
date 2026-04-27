import { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { orderAPI } from '../lib/api';
import { Order } from '../types';

interface OrdersPageProps {
  orders: Order[];
}

export default function OrdersPage({ orders }: OrdersPageProps) {
  const [selectedStatus, setSelectedStatus] = useState('');

  const filteredOrders = selectedStatus
    ? orders.filter(order => order.status === selectedStatus)
    : orders;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-100';
      case 'CONFIRMED':
        return 'text-blue-600 bg-blue-100';
      case 'PROCESSING':
        return 'text-indigo-600 bg-indigo-100';
      case 'SHIPPED':
        return 'text-purple-600 bg-purple-100';
      case 'DELIVERED':
        return 'text-green-600 bg-green-100';
      case 'CANCELLED':
        return 'text-red-600 bg-red-100';
      case 'REFUNDED':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <>
      <Head>
        <title>My Orders - Meera Jen Jewels</title>
        <meta name="description" content="Track your jewelry orders" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-8">My Orders</h1>

          {/* Status Filter */}
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedStatus('')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedStatus === '' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                All Orders
              </button>
              <button
                onClick={() => setSelectedStatus('PENDING')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedStatus === 'PENDING' 
                    ? 'bg-yellow-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setSelectedStatus('CONFIRMED')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedStatus === 'CONFIRMED' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                Confirmed
              </button>
              <button
                onClick={() => setSelectedStatus('PROCESSING')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedStatus === 'PROCESSING' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                Processing
              </button>
              <button
                onClick={() => setSelectedStatus('SHIPPED')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedStatus === 'SHIPPED' 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                Shipped
              </button>
              <button
                onClick={() => setSelectedStatus('DELIVERED')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedStatus === 'DELIVERED' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                Delivered
              </button>
            </div>
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                <p className="text-gray-500">You haven't placed any orders yet.</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.id} className="bg-white p-6 rounded-lg shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Order Details</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Total Amount:</span>
                            <span className="font-semibold">${order.totalAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Payment Status:</span>
                            <span className="font-semibold">{order.paymentStatus || 'PENDING'}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Shipping Address</h4>
                        <div className="text-sm text-gray-600">
                          {order.shippingAddress && typeof order.shippingAddress === 'object' ? (
                            <>
                              {order.shippingAddress.firstName} {order.shippingAddress.lastName}<br />
                              {order.shippingAddress.address}<br />
                              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                            </>
                          ) : (
                            <span>No shipping address provided</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Order Items</h4>
                      <div className="space-y-3">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex items-center space-x-4 pb-3 border-b last:border-b-0">
                            <div className="flex-1">
                              <h5 className="font-medium text-gray-900">
                                {item.product?.title}
                              </h5>
                              <p className="text-sm text-gray-500">
                                {item.product?.shop?.name}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                              <span className="font-semibold ml-2">${(item.price || 0).toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<OrdersPageProps> = async (context) => {
  // Get user token from cookies or session
  const token = context.req.cookies.token;

  if (!token) {
    return {
      props: {
        orders: [],
      },
    };
  }

  try {
    const response = await orderAPI.getMyOrders();
    
    if (response.success && response.data) {
      return {
        props: {
          orders: response.data.orders || [],
        },
      };
    }
  } catch (error) {
    return {
      props: {
        orders: [],
      },
    };
  }
};
