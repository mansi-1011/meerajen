export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'CUSTOMER' | 'SELLER' | 'SUPER_ADMIN';
  avatar?: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  comparePrice?: number;
  images: string[];
  tags: string[];
  shopId: number;
  shop?: Shop;
  categoryId: number;
  category?: Category;
  averageRating?: number;
  reviewCount?: number;
}

export interface Shop {
  id: number;
  name: string;
  description?: string;
  logo?: string;
  isApproved: boolean;
  sellerId: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  items?: OrderItem[];
  createdAt: string;
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  total: number;
  productId: number;
  product?: Product;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message: string;
  };
}
