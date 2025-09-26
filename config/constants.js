import Constants from 'expo-constants';

// API Configuration
export const API_BASE_URL = __DEV__
  ? 'http://localhost:3000'
  : 'https://your-production-api.com';

// Socket Configuration
export const SOCKET_URL = __DEV__
  ? 'http://localhost:3000'
  : 'https://your-production-socket.com';

// App Configuration
export const APP_CONFIG = {
  name: 'PDR User Client',
  version: '1.0.0',
  supportEmail: 'support@pdr.com',
  privacyPolicyUrl: 'https://pdr.com/privacy',
  termsOfServiceUrl: 'https://pdr.com/terms',
};

// Storage Keys
export const STORAGE_KEYS = {
  USER_PROFILE: 'user_profile',
  CART_ITEMS: 'cart_items',
  FAVORITE_PRODUCTS: 'favorite_products',
  RECENT_SEARCHES: 'recent_searches',
  APP_SETTINGS: 'app_settings',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  ORDER_ASSIGNED: 'order_assigned',
  ORDER_IN_TRANSIT: 'order_in_transit',
  ORDER_DELIVERED: 'order_delivered',
  PROMOTION: 'promotion',
  GENERAL: 'general',
};

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY_FOR_PICKUP: 'ready_for_pickup',
  ASSIGNED: 'assigned',
  IN_TRANSIT: 'in_transit',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

// Payment Methods
export const PAYMENT_METHODS = {
  CARD: 'card',
  CASH_ON_DELIVERY: 'cash_on_delivery',
  MOBILE_MONEY: 'mobile_money',
  PAYPAL: 'paypal',
};

// Delivery Types
export const DELIVERY_TYPES = {
  STANDARD: 'standard',
  EXPRESS: 'express',
  SCHEDULED: 'scheduled',
};

// User Roles
export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
  DELIVERY_PARTNER: 'delivery_partner',
};

// Map Configuration
export const MAP_CONFIG = {
  defaultRegion: {
    latitude: 6.5244, // Lagos, Nigeria
    longitude: 3.3792,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  zoomLevel: 15,
  markerColors: {
    user: '#007AFF',
    shop: '#FF3B30',
    deliveryAgent: '#34C759',
  },
};

// Cache Configuration
export const CACHE_CONFIG = {
  products: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  },
  user: {
    staleTime: 10 * 60 * 1000, // 10 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
  },
  orders: {
    staleTime: 30 * 1000, // 30 seconds
    cacheTime: 5 * 60 * 1000, // 5 minutes
  },
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Please login to continue.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  LOCATION_PERMISSION_DENIED: 'Location permission is required for this feature.',
  NOTIFICATION_PERMISSION_DENIED: 'Notification permission is required for updates.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Welcome back!',
  REGISTER_SUCCESS: 'Account created successfully!',
  ORDER_PLACED: 'Order placed successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!',
};

// Theme Configuration
export const THEME_CONFIG = {
  primaryColor: '#007AFF',
  secondaryColor: '#FF9500',
  successColor: '#34C759',
  dangerColor: '#FF3B30',
  warningColor: '#FFCC00',
  infoColor: '#5AC8FA',
  lightColor: '#F2F2F7',
  darkColor: '#1C1C1E',
  textColor: '#000000',
  textSecondaryColor: '#3C3C4399',
  backgroundColor: '#FFFFFF',
  borderColor: '#C6C6C8',
};

// Animation Configuration
export const ANIMATION_CONFIG = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    easeInOut: 'ease-in-out',
    easeOut: 'ease-out',
    easeIn: 'ease-in',
  },
};
