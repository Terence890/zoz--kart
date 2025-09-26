# 📱 PDR User Client Frontend

A modern React Native/Expo mobile application for the Product Delivery & Recommendation System (PDR). Built with cutting-edge technologies for a seamless shopping and delivery experience.

## 🚀 Features

### 🔐 Authentication & User Management
- JWT-based authentication with secure token storage
- User registration and login
- Profile management with editable information
- Password change functionality
- Secure logout with token cleanup

### 🛍️ Product Catalog & Shopping
- **Product Browsing**: Grid/list view with categories
- **Advanced Search**: Full-text search with filters
- **Product Details**: Image gallery, reviews, specifications
- **Shopping Cart**: Add/remove items, quantity management
- **Wishlist**: Save favorite products
- **Inventory Tracking**: Real-time stock updates

### 🎯 AI-Powered Recommendations
- **Personalized Suggestions**: Based on user behavior
- **Similar Products**: Content-based recommendations
- **Trending Items**: Popular products in user's area
- **Seasonal Offers**: Time-based promotions

### 📍 Geospatial Features
- **Location Services**: GPS-based delivery optimization
- **Address Management**: Save multiple delivery addresses
- **Map Integration**: Interactive maps for address selection
- **Distance Calculation**: Real-time delivery fee calculation
- **Nearby Shops**: Find closest stores and restaurants

### 🚚 Real-Time Order Tracking
- **Live Updates**: Socket.io-powered real-time tracking
- **Driver Location**: See delivery partner location on map
- **Status Updates**: Order status changes with notifications
- **ETA Predictions**: Estimated delivery times
- **Route Visualization**: Delivery route on interactive map

### 💳 Checkout & Payments
- **Multiple Payment Methods**: Cash on delivery, card, mobile money
- **Address Selection**: Choose from saved addresses
- **Delivery Options**: Standard/express/scheduled delivery
- **Order Notes**: Special delivery instructions
- **Payment Processing**: Secure payment integration

### 🔔 Push Notifications
- **Order Updates**: Status changes and delivery alerts
- **Promotional Offers**: Location-based deals
- **Delivery Reminders**: ETA and arrival notifications
- **System Alerts**: App updates and maintenance

## 🛠️ Technology Stack

### Core Framework
- **React Native**: Cross-platform mobile development
- **Expo SDK 49**: Development platform and build tools
- **React Navigation v6**: Navigation and routing

### UI & Styling
- **NativeBase**: Component library with theme support
- **React Native Vector Icons**: Icon library
- **Expo Image**: Optimized image handling
- **React Native Maps**: Map integration

### State Management & Data
- **React Query**: Server state management and caching
- **Context API**: Client state management
- **AsyncStorage**: Local data persistence
- **SecureStore**: Secure token storage

### Real-Time Communication
- **Socket.io Client**: Real-time bidirectional communication
- **Real-time Updates**: Live order tracking and notifications

### Location & Maps
- **Expo Location**: GPS and location services
- **Mapbox GL**: Advanced mapping capabilities
- **Geospatial Queries**: PostGIS integration

### Authentication & Security
- **JWT Tokens**: Secure authentication
- **SecureStore**: Encrypted token storage
- **Biometric Auth**: Fingerprint/Face ID support

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ProductCard.js   # Product display component
│   │   ├── CategoryList.js  # Category filtering
│   │   └── ...
│   ├── screens/             # Screen components
│   │   ├── AuthScreen.js    # Login/Register
│   │   ├── HomeScreen.js    # Product catalog
│   │   ├── ProductDetailsScreen.js
│   │   ├── CartScreen.js    # Shopping cart
│   │   ├── CheckoutScreen.js # Checkout process
│   │   ├── OrderTrackingScreen.js
│   │   ├── ProfileScreen.js # User profile
│   │   └── AddressScreen.js # Address management
│   ├── contexts/            # React contexts
│   │   ├── AuthContext.js   # Authentication state
│   │   └── CartContext.js   # Cart state
│   ├── services/            # API and external services
│   │   ├── apiService.js    # Backend API communication
│   │   └── socketService.js # Real-time socket connection
│   └── utils/               # Utility functions
├── config/
│   └── constants.js         # App configuration
├── App.js                   # Main app component
└── package.json            # Dependencies and scripts
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo CLI**: `npm install -g @expo/cli`
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, macOS only)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pdr-user-client/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   API_BASE_URL=http://localhost:3000
   SOCKET_URL=http://localhost:3000
   EXPO_PUBLIC_API_URL=http://localhost:3000
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

5. **Run on device/emulator**
   - **iOS**: Press `i` in terminal or scan QR code
   - **Android**: Press `a` in terminal or scan QR code
   - **Web**: Press `w` for web browser

## 🔧 Configuration

### API Configuration
Update the API endpoints in `config/constants.js`:
```javascript
export const API_BASE_URL = __DEV__
  ? 'http://localhost:3000'
  : 'https://your-production-api.com';
```

### Theme Customization
Modify the theme in `App.js`:
```javascript
const theme = extendTheme({
  colors: {
    primary: { 500: '#007AFF' },
    secondary: { 500: '#FF9500' },
    // Add your custom colors
  },
});
```

### Push Notifications Setup
1. Configure Firebase/FCM
2. Add notification service account key
3. Update notification handlers in app

## 🔌 API Integration

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/forgot-password` - Password reset

### Product Endpoints
- `GET /api/products` - Get products with filtering
- `GET /api/products/:id` - Get product details
- `GET /api/products/search` - Search products
- `GET /api/recommendations/:userId` - Get recommendations

### Cart & Orders
- `GET /api/cart` - Get user cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:productId` - Update cart item
- `DELETE /api/cart/items/:productId` - Remove from cart
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `GET /api/orders/:id/track` - Track order

### Address Management
- `GET /api/addresses` - Get user addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address

## 🎨 UI Components

### Core Components
- **ProductCard**: Displays product with image, price, and actions
- **CategoryList**: Horizontal scrollable category filter
- **OrderStatusCard**: Shows order status with progress
- **AddressCard**: Displays delivery address information

### Custom Hooks
- `useAuth`: Authentication state management
- `useCart`: Shopping cart state management
- `useLocation`: GPS location services
- `useNotifications`: Push notification management

## 🔄 Real-Time Features

### Socket Events
- **Order Updates**: Real-time order status changes
- **Delivery Tracking**: Live driver location updates
- **Chat Messages**: Customer support messaging
- **Promotions**: Location-based offers

### Event Listeners
```javascript
// Order status updates
socketService.onOrderUpdate((orderData) => {
  console.log('Order updated:', orderData);
});

// Delivery location updates
socketService.onDeliveryLocation((locationData) => {
  updateDriverLocation(locationData);
});
```

## 📱 Mobile Features

### Native Capabilities
- **Camera**: Product image capture
- **Location Services**: GPS tracking and maps
- **Push Notifications**: Real-time alerts
- **Biometric Auth**: Fingerprint/Face ID
- **Offline Support**: Cached data and sync

### Permissions Required
- **Location**: For delivery tracking and address selection
- **Notifications**: For order updates and promotions
- **Camera**: For profile pictures and product images
- **Storage**: For caching and offline data

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

### Test Coverage
- Component testing with Jest
- API integration tests
- End-to-end user flow tests

## 🚀 Deployment

### Development Build
```bash
expo build:development
```

### Production Build
```bash
expo build:production
```

### App Store Deployment
1. Configure app.json with store credentials
2. Build and submit to App Store/TestFlight
3. Configure push notifications
4. Set up crash reporting

## 🔒 Security

### Data Protection
- JWT tokens stored in SecureStore
- HTTPS for all API communications
- Input validation and sanitization
- Rate limiting for API endpoints

### Privacy
- Location data with user consent
- Optional notification permissions
- Data deletion on account removal
- GDPR compliance features

## 📊 Performance

### Optimization Features
- **Image Optimization**: Lazy loading and compression
- **Caching Strategy**: React Query with smart caching
- **Bundle Splitting**: Code splitting for faster loading
- **Background Sync**: Offline data synchronization

### Monitoring
- **Crash Reporting**: Error tracking and reporting
- **Performance Monitoring**: App performance metrics
- **User Analytics**: Usage patterns and insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- **Email**: support@pdr.com
- **Documentation**: [PDR Frontend Docs](https://docs.pdr.com)
- **GitHub Issues**: [Report Issues](https://github.com/pdr/issues)

---

**Built with ❤️ for the PDR Product Delivery & Recommendation System**

*Empowering customers with AI-driven shopping and real-time delivery tracking*
