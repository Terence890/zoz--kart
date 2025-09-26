import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config/constants';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.userId = null;
    this.eventListeners = new Map();
  }

  connect(userId) {
    if (this.socket && this.isConnected) {
      return;
    }

    this.userId = userId;
    this.socket = io(SOCKET_URL, {
      auth: {
        userId: userId,
      },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
    });

    // Set up default event listeners
    this.setupDefaultListeners();
  }

  setupDefaultListeners() {
    // Order updates
    this.socket.on('order:updated', (orderData) => {
      this.emit('orderUpdate', orderData);
    });

    // Delivery agent location updates
    this.socket.on('delivery:location', (locationData) => {
      this.emit('deliveryLocation', locationData);
    });

    // New order notifications
    this.socket.on('order:assigned', (orderData) => {
      this.emit('orderAssigned', orderData);
    });

    // Order status changes
    this.socket.on('order:status_changed', (statusData) => {
      this.emit('orderStatusChanged', statusData);
    });

    // Chat messages (for customer support)
    this.socket.on('message:new', (messageData) => {
      this.emit('newMessage', messageData);
    });

    // Promotional notifications
    this.socket.on('promotion:received', (promotionData) => {
      this.emit('promotion', promotionData);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.userId = null;
    }
    this.eventListeners.clear();
  }

  // Event listener management
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Specific event handlers
  onOrderUpdate(callback) {
    this.on('orderUpdate', callback);
  }

  onDeliveryLocation(callback) {
    this.on('deliveryLocation', callback);
  }

  onOrderAssigned(callback) {
    this.on('orderAssigned', callback);
  }

  onOrderStatusChanged(callback) {
    this.on('orderStatusChanged', callback);
  }

  onNewMessage(callback) {
    this.on('newMessage', callback);
  }

  onPromotion(callback) {
    this.on('promotion', callback);
  }

  // Socket room management
  joinOrderRoom(orderId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join:order', orderId);
    }
  }

  leaveOrderRoom(orderId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave:order', orderId);
    }
  }

  joinUserRoom(userId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join:user', userId);
    }
  }

  leaveUserRoom(userId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave:user', userId);
    }
  }

  // Send messages
  sendMessage(messageData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('message:send', messageData);
    }
  }

  // Request delivery location
  requestDeliveryLocation(orderId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('delivery:location:request', { orderId });
    }
  }

  // Mark message as read
  markMessageAsRead(messageId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('message:read', { messageId });
    }
  }

  // Get connection status
  isConnected() {
    return this.socket && this.isConnected;
  }

  getSocketId() {
    return this.socket?.id || null;
  }

  getUserId() {
    return this.userId;
  }
}

export const socketService = new SocketService();
