import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  FlatList,
  Image,
  Pressable,
  Icon,
  Button,
  useToast,
  Spinner,
  Center,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../contexts/CartContext';
import { THEME_CONFIG } from '../../config/constants';

export default function CartScreen({ navigation }) {
  const {
    cartItems,
    totalItems,
    totalPrice,
    isLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const toast = useToast();

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity <= 0) {
      await handleRemoveItem(productId);
      return;
    }

    try {
      await updateQuantity(productId, newQuantity);
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to update quantity',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await removeFromCart(productId);
      toast.show({
        title: 'Removed',
        description: 'Item removed from cart',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to remove item',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.show({
        title: 'Cart Cleared',
        description: 'All items removed from cart',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to clear cart',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  const renderCartItem = ({ item }) => (
    <HStack
      space={3}
      p={4}
      alignItems="center"
      bg="white"
      rounded="lg"
      shadow={1}
      mb={2}
    >
      {/* Product Image */}
      <Image
        source={{ uri: item.imageUrl || 'https://via.placeholder.com/80' }}
        alt={item.name}
        width={20}
        height={20}
        rounded="md"
        bg={THEME_CONFIG.lightColor}
      />

      {/* Product Info */}
      <VStack flex={1} space={1}>
        <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
          {item.name}
        </Text>
        <Text fontSize="sm" color={THEME_CONFIG.primaryColor} fontWeight="bold">
          ₦{item.price?.toLocaleString()}
        </Text>
      </VStack>

      {/* Quantity Controls */}
      <HStack alignItems="center" space={3}>
        <Pressable
          onPress={() => handleQuantityChange(item.id, item.quantity - 1)}
          disabled={isLoading}
        >
          <Box
            width={8}
            height={8}
            rounded="full"
            bg={THEME_CONFIG.lightColor}
            alignItems="center"
            justifyContent="center"
            borderWidth={1}
            borderColor={THEME_CONFIG.borderColor}
          >
            <Icon as={Ionicons} name="remove" size="xs" color={THEME_CONFIG.textColor} />
          </Box>
        </Pressable>

        <Text fontSize="md" fontWeight="bold" minW={8} textAlign="center">
          {item.quantity}
        </Text>

        <Pressable
          onPress={() => handleQuantityChange(item.id, item.quantity + 1)}
          disabled={isLoading}
        >
          <Box
            width={8}
            height={8}
            rounded="full"
            bg={THEME_CONFIG.primaryColor}
            alignItems="center"
            justifyContent="center"
          >
            <Icon as={Ionicons} name="add" size="xs" color="white" />
          </Box>
        </Pressable>

        {/* Remove Button */}
        <Pressable onPress={() => handleRemoveItem(item.id)} disabled={isLoading}>
          <Icon as={Ionicons} name="trash-outline" size="sm" color={THEME_CONFIG.dangerColor} />
        </Pressable>
      </HStack>
    </HStack>
  );

  const renderEmptyCart = () => (
    <Center flex={1} py={16}>
      <Icon as={Ionicons} name="bag-outline" size="6xl" color={THEME_CONFIG.lightColor} />
      <Text fontSize="lg" fontWeight="medium" color={THEME_CONFIG.textSecondaryColor} mt={4}>
        Your cart is empty
      </Text>
      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor} mt={2}>
        Add some products to get started
      </Text>
      <Button
        mt={6}
        onPress={() => navigation.navigate('Home')}
        bg={THEME_CONFIG.primaryColor}
        _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
      >
        Continue Shopping
      </Button>
    </Center>
  );

  return (
    <Box flex={1} bg={THEME_CONFIG.backgroundColor}>
      {/* Header */}
      <HStack
        px={4}
        py={3}
        bg={THEME_CONFIG.backgroundColor}
        alignItems="center"
        justifyContent="space-between"
        shadow={2}
      >
        <HStack alignItems="center" space={2}>
          <Pressable onPress={() => navigation.goBack()}>
            <Icon as={Ionicons} name="arrow-back" size="lg" color={THEME_CONFIG.primaryColor} />
          </Pressable>
          <Text fontSize="lg" fontWeight="bold" color={THEME_CONFIG.textColor}>
            Shopping Cart
          </Text>
        </HStack>

        {cartItems.length > 0 && (
          <Pressable onPress={handleClearCart} disabled={isLoading}>
            <Text fontSize="sm" color={THEME_CONFIG.dangerColor}>
              Clear All
            </Text>
          </Pressable>
        )}
      </HStack>

      {/* Cart Content */}
      {cartItems.length === 0 ? (
        renderEmptyCart()
      ) : (
        <VStack flex={1} space={4}>
          {/* Cart Items */}
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ px: 4, py: 4 }}
            showsVerticalScrollIndicator={false}
          />

          {/* Order Summary */}
          <VStack space={4} px={4} pb={6}>
            <Divider />

            <VStack space={3}>
              <HStack justifyContent="space-between">
                <Text fontSize="md" color={THEME_CONFIG.textSecondaryColor}>
                  Subtotal ({totalItems} items)
                </Text>
                <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                  ₦{totalPrice?.toLocaleString()}
                </Text>
              </HStack>

              <HStack justifyContent="space-between">
                <Text fontSize="md" color={THEME_CONFIG.textSecondaryColor}>
                  Delivery Fee
                </Text>
                <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                  ₦2,500
                </Text>
              </HStack>

              <Divider />

              <HStack justifyContent="space-between">
                <Text fontSize="lg" fontWeight="bold" color={THEME_CONFIG.textColor}>
                  Total
                </Text>
                <Text fontSize="lg" fontWeight="bold" color={THEME_CONFIG.primaryColor}>
                  ₦{(totalPrice + 2500)?.toLocaleString()}
                </Text>
              </HStack>
            </VStack>

            {/* Checkout Button */}
            <Button
              onPress={handleCheckout}
              isDisabled={isLoading}
              bg={THEME_CONFIG.primaryColor}
              _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
              size="lg"
              isLoading={isLoading}
              isLoadingText="Processing..."
            >
              Proceed to Checkout
            </Button>
          </VStack>
        </VStack>
      )}
    </Box>
  );
}
