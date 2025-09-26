# 🚀 PDR Frontend Quick Setup Guide

## ✅ Fixed Installation Issues

The following issues have been resolved:

1. ✅ **eslint-config-expo version**: Updated to `^7.0.0` (valid version)
2. ✅ **expo-secure-store plugin**: Removed invalid plugin configuration
3. ✅ **expo-image-picker plugin**: Simplified plugin configuration
4. ✅ **expo-font plugin**: Removed problematic plugin causing module resolution errors
5. ✅ **Windows compatibility**: Fixed scripts for Windows environment
6. ✅ **Postinstall script**: Removed problematic Unix commands

## 📋 Quick Start Instructions

### 1. Navigate to Frontend Directory
```bash
cd "C:\Users\Terence\Documents\Projecto_de_Doghers\frontend"
```

### 2. Clean Up Installation (If you have issues)
```bash
# Run the cleanup script
.\cleanup.bat
```

### 3. Emergency Fix (For TypeScript errors)
```bash
# Option A: Run the emergency fix script (Most comprehensive)
.\emergency-fix.bat

# Option B: Quick start (Bypasses TypeScript checking)
.\quick-start.bat

# Option C: Use npm script
npm run start:safe
```

### 4. Validate Configuration (Optional)
```bash
# On Windows
.\validate.bat

# On Linux/Mac
./validate.sh
```

### 5. Install Dependencies
**Option A: Using the installation script (Recommended)**
```bash
# On Windows
.\install.bat

# On Linux/Mac
./install.sh
```

**Option B: Manual installation**
```bash
npm install --legacy-peer-deps
```

### 6. Start the Development Server
```bash
npm start
```

### 7. Run on Device/Emulator
- **iOS Simulator**: Press `i` in terminal
- **Android Emulator**: Press `a` in terminal
- **Physical Device**: Scan QR code with Expo Go app
- **Web Browser**: Press `w` in terminal

## 🔧 Troubleshooting

### Common Issues:

#### 1. Port Already in Use
```bash
# Kill process using port 19000
npx kill-port 19000
```

#### 2. Metro Bundler Issues
```bash
# Clear Metro cache
npx react-native start --reset-cache
```

#### 3. Permission Errors
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rmdir /s /q node_modules
npm install --legacy-peer-deps
```

#### 4. TypeScript/Module Errors
```bash
# EMERGENCY SOLUTION 1: Run the emergency fix script (Most comprehensive)
.\emergency-fix.bat

# EMERGENCY SOLUTION 2: Quick start (Bypasses TypeScript checking)
.\quick-start.bat

# EMERGENCY SOLUTION 3: Use npm script
npm run start:safe

# EMERGENCY SOLUTION 4: Manual bypass
SET EXPO_NO_TYPESCRIPT_SETUP=1 && npx expo start --no-dev --minify
```

#### 5. Expo CLI Issues
```bash
# Update Expo CLI
npm install -g @expo/cli

# Clear Expo cache
expo start -c
```
```

## ⚙️ Configuration

### Backend Connection
Make sure your backend is running and update the API URL in `config/constants.js`:

```javascript
export const API_BASE_URL = __DEV__
  ? 'http://localhost:3000'  // Your backend URL
  : 'https://your-production-api.com';
```

### Environment Variables
Create a `.env` file if needed:
```env
API_BASE_URL=http://localhost:3000
SOCKET_URL=http://localhost:3000
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## 📱 Testing the App

### 1. Authentication Flow
- Try registering with a new account
- Test login with existing credentials
- Verify phone number validation works

### 2. Product Browsing
- Browse products by category
- Search for specific items
- View product details and images

### 3. Shopping Cart
- Add items to cart
- Update quantities
- Remove items

### 4. Checkout Process
- Select delivery address
- Choose payment method
- Place an order

### 5. Order Tracking
- View order status updates
- Track delivery on map
- Receive real-time notifications

## 🔌 Backend Integration

The frontend is designed to work with your existing PDR backend:

### ✅ Connected Endpoints:
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/products` - Product catalog
- `GET /api/products/search` - Product search
- `POST /api/cart/items` - Add to cart
- `GET /api/orders` - Order management
- `GET /api/orders/:id/track` - Order tracking
- `GET /api/addresses` - Address management
- `POST /api/addresses` - Add address

### 🔄 Real-Time Features:
- Socket.io connection for live order updates
- Real-time delivery tracking
- Push notifications for order status changes

## 🎯 Development Tips

### Hot Reload
- Save files to see changes instantly
- Shake device or press `r` in terminal for reload

### Debug Mode
```bash
# Enable debug mode
npm start --debug
```

### Performance Monitoring
- Use React DevTools for component inspection
- Monitor network requests in browser dev tools
- Check console logs for errors

## 📞 Support

If you encounter issues:

1. **Check the console**: Look for error messages
2. **Verify backend**: Ensure your backend is running
3. **Check permissions**: Grant location and notification permissions
4. **Clear cache**: Use the troubleshooting commands above

## 🎉 You're Ready!

Your PDR frontend is now properly configured and ready to run! The installation script should resolve all dependency conflicts.

**Happy coding!** 🚀📱
