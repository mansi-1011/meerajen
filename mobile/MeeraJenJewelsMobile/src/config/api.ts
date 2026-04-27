export const API_BASE_URL = __DEV__ 
  ? 'http://localhost:5002/api' 
  : 'https://your-production-api.com/api';

export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },
  products: {
    all: '/products',
    byId: (id: string) => `/products/${id}`,
  },
  shops: {
    create: '/shops',
    myShop: '/shops/my-shop',
  },
  orders: {
    myOrders: '/orders/my-orders',
    create: '/orders',
  },
  categories: {
    all: '/categories',
  },
};
