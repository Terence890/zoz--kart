import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NativeBaseProvider, extendTheme } from 'native-base';
import { QueryClient, QueryClientProvider } from 'react-query';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import screens
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import OrderTrackingScreen from './src/screens/OrderTrackingScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AddressScreen from './src/screens/AddressScreen';

// Import context providers
import { AuthProvider } from './src/contexts/AuthContext';
import { CartProvider } from './src/contexts/CartContext';

// Import services
import { apiService } from './src/services/apiService';
import { socketService } from './src/services/socketService';

// Create theme
const theme = extendTheme({
  colors: {
    primary: {
      50: '#e6f3ff',
      100: '#b3d9ff',
      200: '#80bfff',
      300: '#4da6ff',
      400: '#1a8cff',
      500: '#0073e6',
      600: '#0059b3',
      700: '#004080',
      800: '#00264d',
      900: '#001a33',
    },
    secondary: {
      50: '#fff5e6',
      100: '#ffe6b3',
      200: '#ffd680',
      300: '#ffc64d',
      400: '#ffb61a',
      500: '#e69900',
      600: '#b37700',
      700: '#805500',
      800: '#4d3300',
      900: '#331f00',
    },
  },
  config: {
    initialColorMode: 'light',
  },
});

// Create QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

// Create stack navigator
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NativeBaseProvider theme={theme}>
          <AuthProvider>
            <CartProvider>
              <NavigationContainer>
                <Stack.Navigator
                  initialRouteName="Auth"
                  screenOptions={{
                    headerStyle: {
                      backgroundColor: theme.colors.primary[500],
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                      fontWeight: 'bold',
                    },
                  }}
                >
                  <Stack.Screen
                    name="Auth"
                    component={AuthScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{ title: 'PDR Shop' }}
                  />
                  <Stack.Screen
                    name="ProductDetails"
                    component={ProductDetailsScreen}
                    options={{ title: 'Product Details' }}
                  />
                  <Stack.Screen
                    name="Cart"
                    component={CartScreen}
                    options={{ title: 'Shopping Cart' }}
                  />
                  <Stack.Screen
                    name="Checkout"
                    component={CheckoutScreen}
                    options={{ title: 'Checkout' }}
                  />
                  <Stack.Screen
                    name="OrderTracking"
                    component={OrderTrackingScreen}
                    options={{ title: 'Track Order' }}
                  />
                  <Stack.Screen
                    name="Profile"
                    component={ProfileScreen}
                    options={{ title: 'Profile' }}
                  />
                  <Stack.Screen
                    name="Address"
                    component={AddressScreen}
                    options={{ title: 'Manage Addresses' }}
                  />
                </Stack.Navigator>
              </NavigationContainer>
              <StatusBar style="light" />
            </CartProvider>
          </AuthProvider>
        </NativeBaseProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
