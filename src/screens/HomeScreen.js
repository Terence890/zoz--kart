import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  useToast,
  Spinner,
  Center,
  Input,
  Icon,
  Pressable,
  FlatList,
  Image,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'react-query';
import { RefreshControl } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { apiService } from '../services/apiService';
import { THEME_CONFIG } from '../../config/constants';
import ProductCard from '../components/ProductCard';
import CategoryList from '../components/CategoryList';

export default function HomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuth();
  const { totalItems } = useCart();
  const toast = useToast();

  // Fetch products
  const {
    data: products = [],
    isLoading: productsLoading,
    error: productsError,
    refetch: refetchProducts,
  } = useQuery(
    ['products', selectedCategory],
    () => {
      const params = {};
      if (selectedCategory) {
        params.categoryId = selectedCategory;
      }
      return apiService.getProducts(params);
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch recommendations
  const {
    data: recommendations = [],
    isLoading: recommendationsLoading,
    error: recommendationsError,
  } = useQuery(
    ['recommendations', user?.id],
    () => apiService.getProductRecommendations(user.id, 5),
    {
      enabled: !!user?.id,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  // Fetch categories
  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useQuery(
    'categories',
    () => apiService.getProducts({ limit: 1 }), // We'll need to create a categories endpoint
    {
      select: (data) => {
        // Extract unique categories from products
        const uniqueCategories = [...new Set(data.map(p => p.category))];
        return uniqueCategories;
      },
    }
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchProducts()]);
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to refresh data',
        status: 'error',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    // Implement search functionality
    if (query.length > 2) {
      // Trigger search
    }
  };

  const handleProductPress = (product) => {
    navigation.navigate('ProductDetails', { product });
  };

  const handleCartPress = () => {
    navigation.navigate('Cart');
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (productsError) {
    return (
      <Center flex={1}>
        <Text color="red.500">Error loading products</Text>
        <Text>{productsError.message}</Text>
      </Center>
    );
  }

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
          <Text fontSize="xl" fontWeight="bold" color={THEME_CONFIG.primaryColor}>
            PDR Shop
          </Text>
        </HStack>

        <HStack space={4}>
          <Pressable onPress={handleCartPress}>
            <VStack alignItems="center">
              <Icon
                as={Ionicons}
                name="bag-outline"
                size="lg"
                color={THEME_CONFIG.primaryColor}
              />
              {totalItems > 0 && (
                <Box
                  position="absolute"
                  top={-2}
                  right={-2}
                  bg={THEME_CONFIG.dangerColor}
                  rounded="full"
                  px={1}
                >
                  <Text fontSize="xs" color="white" fontWeight="bold">
                    {totalItems}
                  </Text>
                </Box>
              )}
            </VStack>
          </Pressable>

          <Pressable onPress={handleProfilePress}>
            <Icon
              as={Ionicons}
              name="person-outline"
              size="lg"
              color={THEME_CONFIG.primaryColor}
            />
          </Pressable>
        </HStack>
      </HStack>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <VStack space={4} px={4} pb={6}>
          {/* Search Bar */}
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChangeText={handleSearch}
            InputLeftElement={
              <Icon
                as={Ionicons}
                name="search"
                size="sm"
                color={THEME_CONFIG.textSecondaryColor}
                ml={3}
              />
            }
            bg={THEME_CONFIG.lightColor}
            borderColor={THEME_CONFIG.borderColor}
            _focus={{
              borderColor: THEME_CONFIG.primaryColor,
            }}
          />

          {/* Categories */}
          <CategoryList
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {/* Personalized Recommendations */}
          {user && recommendations.length > 0 && (
            <VStack space={3}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="lg" fontWeight="bold">
                  Recommended for You
                </Text>
                <Pressable onPress={() => navigation.navigate('ProductDetails', { product: recommendations[0] })}>
                  <Text color={THEME_CONFIG.primaryColor} fontSize="sm">
                    View All
                  </Text>
                </Pressable>
              </HStack>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HStack space={3}>
                  {recommendations.slice(0, 5).map((product) => (
                    <Pressable
                      key={product.id}
                      onPress={() => handleProductPress(product)}
                      w={160}
                    >
                      <VStack space={2}>
                        <Image
                          source={{ uri: product.imageUrl || product.mainImage }}
                          alt={product.name}
                          height={120}
                          width={160}
                          rounded="lg"
                          bg={THEME_CONFIG.lightColor}
                        />
                        <VStack space={1}>
                          <Text fontSize="sm" fontWeight="medium" numberOfLines={2}>
                            {product.name}
                          </Text>
                          <Text fontSize="sm" color={THEME_CONFIG.primaryColor} fontWeight="bold">
                            ₦{product.price.toLocaleString()}
                          </Text>
                        </VStack>
                      </VStack>
                    </Pressable>
                  ))}
                </HStack>
              </ScrollView>
            </VStack>
          )}

          {/* Products Grid */}
          <VStack space={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="lg" fontWeight="bold">
                {selectedCategory ? `${selectedCategory} Products` : 'All Products'}
              </Text>
              <Text color={THEME_CONFIG.textSecondaryColor} fontSize="sm">
                {filteredProducts.length} items
              </Text>
            </HStack>

            {productsLoading ? (
              <Center py={8}>
                <Spinner size="large" color={THEME_CONFIG.primaryColor} />
                <Text mt={2} color={THEME_CONFIG.textSecondaryColor}>
                  Loading products...
                </Text>
              </Center>
            ) : (
              <FlatList
                data={filteredProducts}
                numColumns={2}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <ProductCard
                    product={item}
                    onPress={() => handleProductPress(item)}
                  />
                )}
                showsVerticalScrollIndicator={false}
                columnWrapperStyle={{ justifyContent: 'space-between' }}
                contentContainerStyle={{ paddingBottom: 20 }}
                ListEmptyComponent={
                  <Center py={8}>
                    <Text color={THEME_CONFIG.textSecondaryColor}>
                      No products found
                    </Text>
                  </Center>
                }
              />
            )}
          </VStack>
        </VStack>
      </ScrollView>
    </Box>
  );
}
