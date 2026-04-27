// User types
export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  role: 'CUSTOMER' | 'SELLER' | 'SUPER_ADMIN';
  createdAt: string;
  updatedAt: string;
}

// Shop types
export interface Shop {
  id: number;
  name: string;
  description?: string;
  logo?: string;
  banner?: string;
  isApproved: boolean;
  sellerId: number;
  seller?: User;
  createdAt: string;
  updatedAt: string;
}

// Category types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  _count?: {
    products: number;
  };
  createdAt: string;
  updatedAt: string;
}

// Product types
export interface Product {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  costPerItem?: number;
  weight?: number;
  sku?: string;
  trackQuantity: boolean;
  stockCount: number;
  images: string[];
  tags: string[];
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  shopId: number;
  shop?: Shop;
  categoryId: number;
  category?: Category;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

// Order types
export interface Order {
  id: number;
  orderNumber: string;
  totalAmount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentMethod?: string;
  customerId: number;
  customer?: User;
  items?: OrderItem[];
  shippingAddress?: any;
  billingAddress?: any;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  total: number;
  orderId: number;
  productId: number;
  product?: Product;
}

// Review types
export interface Review {
  id: number;
  rating: number;
  title?: string;
  content?: string;
  images: string[];
  isVerified: boolean;
  userId: number;
  user?: User;
  shopId: number;
  shop?: Shop;
  productId: number;
  product?: Product;
  createdAt: string;
  updatedAt: string;
}

// Wishlist types
export interface Wishlist {
  id: number;
  userId: number;
  user?: User;
  productId: number;
  product?: Product;
  createdAt: string;
}

// Cart types
export interface CartItem {
  productId: number;
  quantity: number;
  product?: Product;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    message: string;
  };
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data?: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Form types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: 'CUSTOMER' | 'SELLER';
}

export interface ShopData {
  name: string;
  description?: string;
  logo?: string;
  banner?: string;
}

export interface ProductData {
  title: string;
  description: string;
  price: number;
  comparePrice?: number;
  costPerItem?: number;
  weight?: number;
  sku?: string;
  trackQuantity?: boolean;
  stockCount?: number;
  images?: string[];
  tags?: string[];
  categoryId: number;
}

export interface ReviewData {
  productId: number;
  rating: number;
  title?: string;
  content?: string;
  images?: string[];
}

// Cart types
export interface CartItem {
  productId: number;
  quantity: number;
  product?: Product;
}

export interface Cart {
  items: CartItem[];
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
}

// Jewelry specific types
export interface JewelrySpecs {
  metal?: 'GOLD' | 'SILVER' | 'PLATINUM' | 'BRASS' | 'STAINLESS_STEEL';
  karat?: 10 | 14 | 18 | 22 | 24;
  gemstone?: string;
  gemstoneType?: 'DIAMOND' | 'RUBY' | 'EMERALD' | 'SAPPHIRE' | 'PEARL' | 'TOPAZ' | 'OTHER';
  gemstoneClarity?: 'FL' | 'IF' | 'VVS1' | 'VVS2' | 'VS1' | 'VS2' | 'SI1' | 'SI2' | 'I1' | 'I2' | 'I3';
  gemstoneCarat?: number;
  chainLength?: number;
  ringSize?: number;
  earringsType?: 'STUD' | 'HOOP' | 'DANGLE' | 'CHANDLER' | 'CLIP_ON';
  necklaceType?: 'CHAIN' | 'PENDANT' | 'LOCKET' | 'CHOKER' | 'STATEMENT';
  braceletType?: 'CHAIN' | 'BEADED' | 'CHARM' | 'CUFF' | 'TENNIS';
}

// Filter types
export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  metal?: string;
  gemstone?: string;
  minCarat?: number;
  maxCarat?: number;
}

// Auth context type
export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
