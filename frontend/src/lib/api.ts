export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * A wrapper around the native fetch API that automatically includes
 * the JWT Authorization header if it exists in localStorage.
 */
export const fetchAPI = async (endpoint: string, options: RequestInit = {}) => {
  // Safely grab the token from local storage (only on the client side)
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'An error occurred while fetching data');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// API endpoints
export const authAPI = {
  register: (userData: any) => fetchAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  login: (credentials: any) => fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
};

export const shopAPI = {
  create: (shopData: any) => fetchAPI('/shops', {
    method: 'POST',
    body: JSON.stringify(shopData),
  }),
  getMyShop: () => fetchAPI('/shops/my-shop'),
};

export const productAPI = {
  getAll: (params?: any) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetchAPI(`/products${queryString}`);
  },
  getById: (id: string) => fetchAPI(`/products/${id}`),
  create: (productData: any) => fetchAPI('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  }),
  update: (id: string, productData: any) => fetchAPI(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  }),
  delete: (id: string) => fetchAPI(`/products/${id}`, {
    method: 'DELETE',
  }),
  getMyProducts: (params?: any) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetchAPI(`/products/my-products${queryString}`);
  },
};

export const categoryAPI = {
  getAll: () => fetchAPI('/categories'),
  getBySlug: (slug: string) => fetchAPI(`/categories/${slug}`),
  create: (categoryData: any) => fetchAPI('/categories', {
    method: 'POST',
    body: JSON.stringify(categoryData),
  }),
};

export const paymentAPI = {
  getConfig: () => fetchAPI('/payments/config'),
  createRazorpayOrder: (orderId: number) =>
    fetchAPI('/payments/razorpay/order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    }),
  verifyRazorpay: (payload: {
    orderId: number;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    fetchAPI('/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const orderAPI = {
  create: (orderData: any) => fetchAPI('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  }),
  confirmPayment: (id: string) => fetchAPI(`/orders/${id}/confirm-payment`, {
    method: 'POST',
  }),
  getMyOrders: (params?: any) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetchAPI(`/orders/my-orders${queryString}`);
  },
  getSellerOrders: (params?: any) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetchAPI(`/orders/seller-orders${queryString}`);
  },
};

export const reviewAPI = {
  create: (reviewData: any) => fetchAPI('/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewData),
  }),
  getProductReviews: (productId: string, params?: any) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetchAPI(`/reviews/product/${productId}${queryString}`);
  },
  getMyReviews: (params?: any) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetchAPI(`/reviews/my-reviews${queryString}`);
  },
};

export const adminAPI = {
  dashboard: () => fetchAPI('/admin/dashboard'),
  shops: (filter?: 'pending' | 'approved' | 'all') => {
    const q = filter && filter !== 'all' ? `?filter=${filter}` : '';
    return fetchAPI(`/admin/shops${q}`);
  },
  approveShop: (id: number) =>
    fetchAPI(`/admin/shops/${id}/approve`, { method: 'PATCH' }),
  rejectShop: (id: number) =>
    fetchAPI(`/admin/shops/${id}/reject`, { method: 'PATCH' }),
  orders: (params?: Record<string, string | number>) => {
    const queryString = params
      ? `?${new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()}`
      : '';
    return fetchAPI(`/admin/orders${queryString}`);
  },
  updateOrderStatus: (id: number, status: string) =>
    fetchAPI(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  users: (params?: Record<string, string | number>) => {
    const queryString = params
      ? `?${new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()}`
      : '';
    return fetchAPI(`/admin/users${queryString}`);
  },
};

export const uploadAPI = {
  uploadImages: (formData: FormData) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    return fetch(`${API_BASE_URL}/upload/images`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Upload failed');
      }
      return data;
    });
  },
};
