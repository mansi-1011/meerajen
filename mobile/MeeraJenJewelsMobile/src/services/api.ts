import { API_BASE_URL, endpoints } from '../config/api';
import { ApiResponse, AuthResponse, User, Product, Order } from '../types';

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
  }

  setToken(token: string) {
    this.token = token;
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Request failed');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Authentication
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>(endpoints.auth.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: any): Promise<AuthResponse> {
    return this.request<AuthResponse>(endpoints.auth.register, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Products
  async getProducts(params?: any): Promise<ApiResponse> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request(`${endpoints.products.all}${queryString}`);
  }

  async getProductById(id: string): Promise<ApiResponse> {
    return this.request(endpoints.products.byId(id));
  }

  // Shops
  async createShop(shopData: any): Promise<ApiResponse> {
    return this.request(endpoints.shops.create, {
      method: 'POST',
      body: JSON.stringify(shopData),
    });
  }

  async getMyShop(): Promise<ApiResponse> {
    return this.request(endpoints.shops.myShop);
  }

  // Orders
  async getMyOrders(): Promise<ApiResponse> {
    return this.request(endpoints.orders.myOrders);
  }

  async createOrder(orderData: any): Promise<ApiResponse> {
    return this.request(endpoints.orders.create, {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  // Categories
  async getCategories(): Promise<ApiResponse> {
    return this.request(endpoints.categories.all);
  }
}

export default new ApiService();
