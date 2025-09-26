import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Image,
  Pressable,
  Icon,
  Button,
  useToast,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../contexts/CartContext';
import { THEME_CONFIG } from '../../config/constants';

export default function ProductCard({ product, onPress }) {
  const { addToCart, getItemQuantity, isInCart } = useCart();
  const toast = useToast();

  const handleAddToCart = async () => {
    try {
      const result = await addToCart(product, 1);
      if (result.success) {
        toast.show({
          title: 'Added to Cart',
          description: `${product.name} has been added to your cart`,
          status: 'success',
          duration: 2000,
        });
      } else {
        toast.show({
          title: 'Error',
          description: result.error,
          status: 'error',
          duration: 3000,
        });
      }
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to add item to cart',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const currentQuantity = getItemQuantity(product.id);
  const isOutOfStock = product.quantity <= 0 || !product.isActive;

  return (
    <Pressable onPress={onPress} w="48%" mb={4}>
      <VStack
        bg="white"
        rounded="lg"
        shadow={2}
        overflow="hidden"
        position="relative"
      >
        {/* Product Image */}
        <Box position="relative">
          <Image
            source={{
              uri: product.imageUrl || product.mainImage || 'https://via.placeholder.com/200'
            }}
            alt={product.name}
            height={120}
            width="100%"
            resizeMode="cover"
            bg={THEME_CONFIG.lightColor}
          />

          {/* Badges */}
          <HStack position="absolute" top={2} left={2} space={1}>
            {product.isFeatured && (
              <Box bg={THEME_CONFIG.primaryColor} px={2} py={1} rounded="sm">
                <Text fontSize="xs" color="white" fontWeight="bold">
                  Featured
                </Text>
              </Box>
            )}
            {product.quantity <= product.lowStockThreshold && product.quantity > 0 && (
              <Box bg={THEME_CONFIG.warningColor} px={2} py={1} rounded="sm">
                <Text fontSize="xs" color="white" fontWeight="bold">
                  Low Stock
                </Text>
              </Box>
            )}
          </HStack>

          {isOutOfStock && (
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
              bg="black"
              opacity={0.6}
              justifyContent="center"
              alignItems="center"
            >
              <Text fontSize="sm" color="white" fontWeight="bold">
                Out of Stock
              </Text>
            </Box>
          )}
        </Box>

        {/* Product Info */}
        <VStack p={3} space={2} flex={1}>
          <VStack space={1} flex={1}>
            <Text
              fontSize="sm"
              fontWeight="medium"
              numberOfLines={2}
              color={THEME_CONFIG.textColor}
            >
              {product.name}
            </Text>

            <Text
              fontSize="xs"
              color={THEME_CONFIG.textSecondaryColor}
              numberOfLines={1}
            >
              {product.brandName || 'No brand'}
            </Text>
          </VStack>

          {/* Price */}
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text
                fontSize="md"
                fontWeight="bold"
                color={THEME_CONFIG.primaryColor}
              >
                ₦{product.price?.toLocaleString() || '0'}
              </Text>
              {product.comparePrice && product.comparePrice > product.price && (
                <Text
                  fontSize="xs"
                  color={THEME_CONFIG.textSecondaryColor}
                  textDecorationLine="line-through"
                >
                  ₦{product.comparePrice.toLocaleString()}
                </Text>
              )}
            </VStack>

            {/* Discount Badge */}
            {product.comparePrice && product.comparePrice > product.price && (
              <Box bg={THEME_CONFIG.successColor} px={1} py={0.5} rounded="sm">
                <Text fontSize="xs" color="white" fontWeight="bold">
                  {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}% OFF
                </Text>
              </Box>
            )}
          </HStack>

          {/* Add to Cart Button */}
          <Button
            size="sm"
            onPress={handleAddToCart}
            isDisabled={isOutOfStock}
            bg={isInCart(product.id) ? THEME_CONFIG.successColor : THEME_CONFIG.primaryColor}
            _pressed={{ bg: isInCart(product.id) ? `${THEME_CONFIG.successColor}dd` : `${THEME_CONFIG.primaryColor}dd` }}
            leftIcon={
              <Icon
                as={Ionicons}
                name={isInCart(product.id) ? "checkmark" : "bag-add-outline"}
                size="xs"
                color="white"
              />
            }
            _text={{
              fontSize: "xs",
              fontWeight: "medium"
            }}
          >
            {isInCart(product.id) ? 'Added' : 'Add to Cart'}
          </Button>
        </VStack>
      </VStack>
    </Pressable>
  );
}
