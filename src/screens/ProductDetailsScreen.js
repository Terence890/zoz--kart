import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Image,
  Button,
  useToast,
  Spinner,
  Center,
  FlatList,
  Pressable,
  Icon,
  Input,
  FormControl,
  WarningOutlineIcon,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'react-query';
import { useCart } from '../contexts/CartContext';
import { apiService } from '../services/apiService';
import { THEME_CONFIG } from '../../config/constants';

export default function ProductDetailsScreen({ route, navigation }) {
  const { product } = route.params;
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const { addToCart, getItemQuantity, isInCart } = useCart();
  const toast = useToast();

  // Fetch related products
  const {
    data: relatedProducts = [],
    isLoading: relatedLoading,
  } = useQuery(
    ['relatedProducts', product.id],
    () => apiService.getProducts({ categoryId: product.categoryId, limit: 6 }),
    {
      enabled: !!product.categoryId,
      select: (products) => products.filter(p => p.id !== product.id).slice(0, 4),
    }
  );

  const handleAddToCart = async () => {
    try {
      const result = await addToCart(product, quantity);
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

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= (product.quantity || 99)) {
      setQuantity(newQuantity);
    }
  };

  const handleRelatedProductPress = (relatedProduct) => {
    navigation.push('ProductDetails', { product: relatedProduct });
  };

  const isOutOfStock = product.quantity <= 0 || !product.isActive;
  const currentCartQuantity = getItemQuantity(product.id);
  const discountPercentage = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const images = [
    product.imageUrl || product.mainImage,
    ...(product.galleryImages || []),
    product.thumbnailImage,
  ].filter(Boolean);

  return (
    <Box flex={1} bg={THEME_CONFIG.backgroundColor}>
      <ScrollView>
        <VStack space={4}>
          {/* Image Gallery */}
          <Box>
            <Box height={300} position="relative">
              <Image
                source={{ uri: images[selectedImageIndex] || 'https://via.placeholder.com/400' }}
                alt={product.name}
                resizeMode="cover"
                width="100%"
                height="100%"
                bg={THEME_CONFIG.lightColor}
              />

              {/* Image Indicators */}
              {images.length > 1 && (
                <HStack
                  position="absolute"
                  bottom={4}
                  left={0}
                  right={0}
                  justifyContent="center"
                  space={2}
                >
                  {images.map((_, index) => (
                    <Pressable
                      key={index}
                      onPress={() => setSelectedImageIndex(index)}
                    >
                      <Box
                        width={2}
                        height={2}
                        rounded="full"
                        bg={selectedImageIndex === index ? 'white' : 'white:alpha.50'}
                      />
                    </Pressable>
                  ))}
                </HStack>
              )}
            </Box>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} py={2} px={4}>
                <HStack space={2}>
                  {images.map((image, index) => (
                    <Pressable
                      key={index}
                      onPress={() => setSelectedImageIndex(index)}
                    >
                      <Image
                        source={{ uri: image }}
                        alt={`${product.name} ${index + 1}`}
                        width={60}
                        height={60}
                        rounded="md"
                        bg={THEME_CONFIG.lightColor}
                        opacity={selectedImageIndex === index ? 1 : 0.6}
                      />
                    </Pressable>
                  ))}
                </HStack>
              </ScrollView>
            )}
          </Box>

          {/* Product Info */}
          <VStack space={4} px={4}>
            <VStack space={2}>
              <Text fontSize="2xl" fontWeight="bold" color={THEME_CONFIG.textColor}>
                {product.name}
              </Text>

              <HStack alignItems="center" space={2}>
                <Text fontSize="xl" fontWeight="bold" color={THEME_CONFIG.primaryColor}>
                  ₦{product.price?.toLocaleString() || '0'}
                </Text>

                {discountPercentage > 0 && (
                  <>
                    <Text
                      fontSize="lg"
                      color={THEME_CONFIG.textSecondaryColor}
                      textDecorationLine="line-through"
                    >
                      ₦{product.comparePrice?.toLocaleString()}
                    </Text>
                    <Box bg={THEME_CONFIG.successColor} px={2} py={1} rounded="sm">
                      <Text fontSize="xs" color="white" fontWeight="bold">
                        {discountPercentage}% OFF
                      </Text>
                    </Box>
                  </>
                )}
              </HStack>

              <HStack alignItems="center" space={4}>
                <HStack alignItems="center" space={1}>
                  <Icon as={Ionicons} name="star" size="sm" color="#FFD700" />
                  <Text fontSize="sm" color={THEME_CONFIG.textColor}>
                    {product.rating || '0'} ({product.reviewCount || 0} reviews)
                  </Text>
                </HStack>

                <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                  SKU: {product.sku || 'N/A'}
                </Text>
              </HStack>
            </VStack>

            {/* Stock Status */}
            <HStack alignItems="center" space={2}>
              <Icon
                as={Ionicons}
                name={isOutOfStock ? "close-circle" : "checkmark-circle"}
                size="sm"
                color={isOutOfStock ? THEME_CONFIG.dangerColor : THEME_CONFIG.successColor}
              />
              <Text
                fontSize="sm"
                color={isOutOfStock ? THEME_CONFIG.dangerColor : THEME_CONFIG.successColor}
                fontWeight="medium"
              >
                {isOutOfStock ? 'Out of Stock' : `In Stock (${product.quantity} available)`}
              </Text>
            </HStack>

            {/* Description */}
            {product.description && (
              <VStack space={2}>
                <Text fontSize="lg" fontWeight="semibold">
                  Description
                </Text>
                <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                  {product.description}
                </Text>
              </VStack>
            )}

            {/* Short Description */}
            {product.shortDescription && (
              <VStack space={2}>
                <Text fontSize="lg" fontWeight="semibold">
                  Overview
                </Text>
                <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                  {product.shortDescription}
                </Text>
              </VStack>
            )}

            {/* Quantity Selector */}
            <HStack alignItems="center" justifyContent="space-between">
              <Text fontSize="lg" fontWeight="semibold">
                Quantity
              </Text>

              <HStack alignItems="center" space={3}>
                <Pressable
                  onPress={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  <Box
                    width={10}
                    height={10}
                    rounded="full"
                    bg={quantity <= 1 ? THEME_CONFIG.lightColor : THEME_CONFIG.primaryColor}
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Icon
                      as={Ionicons}
                      name="remove"
                      size="xs"
                      color={quantity <= 1 ? THEME_CONFIG.textSecondaryColor : 'white'}
                    />
                  </Box>
                </Pressable>

                <Text fontSize="lg" fontWeight="bold" minW={12} textAlign="center">
                  {quantity}
                </Text>

                <Pressable
                  onPress={() => handleQuantityChange(1)}
                  disabled={quantity >= (product.quantity || 99)}
                >
                  <Box
                    width={10}
                    height={10}
                    rounded="full"
                    bg={quantity >= (product.quantity || 99) ? THEME_CONFIG.lightColor : THEME_CONFIG.primaryColor}
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Icon
                      as={Ionicons}
                      name="add"
                      size="xs"
                      color={quantity >= (product.quantity || 99) ? THEME_CONFIG.textSecondaryColor : 'white'}
                    />
                  </Box>
                </Pressable>
              </HStack>
            </HStack>

            {/* Add to Cart Button */}
            <Button
              onPress={handleAddToCart}
              isDisabled={isOutOfStock}
              bg={isInCart(product.id) ? THEME_CONFIG.successColor : THEME_CONFIG.primaryColor}
              _pressed={{ bg: isInCart(product.id) ? `${THEME_CONFIG.successColor}dd` : `${THEME_CONFIG.primaryColor}dd` }}
              leftIcon={
                <Icon
                  as={Ionicons}
                  name={isInCart(product.id) ? "checkmark" : "bag-add-outline"}
                  size="sm"
                  color="white"
                />
              }
              size="lg"
            >
              {isInCart(product.id) ? 'Added to Cart' : 'Add to Cart'}
            </Button>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <VStack space={3}>
                <Text fontSize="lg" fontWeight="semibold">
                  Related Products
                </Text>

                {relatedLoading ? (
                  <Center py={4}>
                    <Spinner size="small" color={THEME_CONFIG.primaryColor} />
                  </Center>
                ) : (
                  <FlatList
                    data={relatedProducts}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                      <Pressable onPress={() => handleRelatedProductPress(item)} mr={3}>
                        <VStack w={140} space={2}>
                          <Image
                            source={{ uri: item.imageUrl || item.mainImage }}
                            alt={item.name}
                            height={100}
                            width={140}
                            rounded="lg"
                            bg={THEME_CONFIG.lightColor}
                          />
                          <VStack space={1}>
                            <Text fontSize="xs" fontWeight="medium" numberOfLines={2}>
                              {item.name}
                            </Text>
                            <Text fontSize="xs" color={THEME_CONFIG.primaryColor} fontWeight="bold">
                              ₦{item.price?.toLocaleString()}
                            </Text>
                          </VStack>
                        </VStack>
                      </Pressable>
                    )}
                  />
                )}
              </VStack>
            )}
          </VStack>
        </VStack>
      </ScrollView>
    </Box>
  );
}
