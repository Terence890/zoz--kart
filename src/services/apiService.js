import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../config/constants';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  async getAuthHeaders() {
    const token = await SecureStore.getItemAsync('accessToken');
    if (token) {
      return {
        ...this.defaultHeaders,
        Authorization: `Bearer ${token}`,
      };
    }
    return this.defaultHeaders;
  }

  async handleResponse(response) {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  async handleTokenRefresh() {
    try {
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${this.baseURL}/api/auth/refresh`, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify({ refreshToken }),
      });

      const data = await this.handleResponse(response);

      // Store new tokens
      await SecureStore.setItemAsync('accessToken', data.accessToken);
      await SecureStore.setItemAsync('refreshToken', data.refreshToken);

      return data.accessToken;
    } catch (error) {
      // If refresh fails, logout user
      await this.logout();
      throw error;
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = await this.getAuthHeaders();

    // Add authorization header if token exists
    const token = await SecureStore.getItemAsync('accessToken');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const config = {
      headers,
      ...options,
    };

    try {
      const response = await fetch(url, config);
      return await this.handleResponse(response);
    } catch (error) {
      // If unauthorized, try to refresh token
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        try {
          const newToken = await this.handleTokenRefresh();
          config.headers.Authorization = `Bearer ${newToken}`;

          const retryResponse = await fetch(url, config);
          return await this.handleResponse(retryResponse);
        } catch (refreshError) {
          throw refreshError;
        }
      }
      throw error;
    }
  }

  // Authentication endpoints
  async login(credentials) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
    await AsyncStorage.clear();
  }

  async resetPassword(email) {
    return this.request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Product endpoints
  async getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/api/products?${queryString}`);
  }

  async getProductById(id) {
    return this.request(`/api/products/${id}`);
  }

  async searchProducts(query) {
    return this.request(`/api/products/search?q=${encodeURIComponent(query)}`);
  }

  async getProductRecommendations(userId, limit = 10) {
    return this.request(`/api/recommendations/${userId}?limit=${limit}`);
  }

  // Cart endpoints
  async getCart() {
    return this.request('/api/cart');
  }

  async addToCart(productId, quantity = 1) {
    return this.request('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  async updateCartItem(productId, quantity) {
    return this.request(`/api/cart/items/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(productId) {
    return this.request(`/api/cart/items/${productId}`, {
      method: 'DELETE',
    });
  }

  async clearCart() {
    return this.request('/api/cart', {
      method: 'DELETE',
    });
  }

  // Order endpoints
  async createOrder(orderData) {
    return this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getOrders(status = null) {
    const queryString = status ? `?status=${status}` : '';
    return this.request(`/api/orders${queryString}`);
  }

  async getOrderById(id) {
    return this.request(`/api/orders/${id}`);
  }

  async trackOrder(id) {
    return this.request(`/api/orders/${id}/track`);
  }

  async updateOrderStatus(id, status) {
    return this.request(`/api/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Address endpoints
  async getAddresses() {
    return this.request('/api/addresses');
  }

  async createAddress(addressData) {
    return this.request('/api/addresses', {
      method: 'POST',
      body: JSON.stringify(addressData),
    });
  }

  async updateAddress(id, addressData) {
    return this.request(`/api/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(addressData),
    });
  }

  async deleteAddress(id) {
    return this.request(`/api/addresses/${id}`, {
      method: 'DELETE',
    });
  }

  async calculateDistance(addressId, shopId) {
    return this.request(`/api/addresses/${addressId}/distance?shopId=${shopId}`);
  }

  // User endpoints
  async getUserProfile() {
    return this.request('/api/users/profile');
  }

  async updateUserProfile(userData) {
    return this.request('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async updatePassword(passwordData) {
    return this.request('/api/users/password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  }
}

export const apiService = new ApiService();
