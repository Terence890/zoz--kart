import React from 'react';
import {
  Box,
  ScrollView,
  HStack,
  Text,
  Pressable,
  VStack,
} from 'native-base';
import { THEME_CONFIG } from '../../config/constants';

export default function CategoryList({ categories, selectedCategory, onSelectCategory }) {
  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <VStack space={3}>
      <Text fontSize="md" fontWeight="semibold" color={THEME_CONFIG.textColor}>
        Categories
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <HStack space={3}>
          {/* All Categories Option */}
          <Pressable onPress={() => onSelectCategory(null)}>
            <Box
              px={4}
              py={2}
              rounded="full"
              bg={selectedCategory === null ? THEME_CONFIG.primaryColor : THEME_CONFIG.lightColor}
              borderWidth={1}
              borderColor={selectedCategory === null ? THEME_CONFIG.primaryColor : THEME_CONFIG.borderColor}
            >
              <Text
                fontSize="sm"
                fontWeight="medium"
                color={selectedCategory === null ? 'white' : THEME_CONFIG.textColor}
              >
                All
              </Text>
            </Box>
          </Pressable>

          {/* Category Options */}
          {categories.map((category) => (
            <Pressable key={category.id} onPress={() => onSelectCategory(category.id)}>
              <Box
                px={4}
                py={2}
                rounded="full"
                bg={selectedCategory === category.id ? THEME_CONFIG.primaryColor : THEME_CONFIG.lightColor}
                borderWidth={1}
                borderColor={selectedCategory === category.id ? THEME_CONFIG.primaryColor : THEME_CONFIG.borderColor}
              >
                <Text
                  fontSize="sm"
                  fontWeight="medium"
                  color={selectedCategory === category.id ? 'white' : THEME_CONFIG.textColor}
                >
                  {category.name}
                </Text>
              </Box>
            </Pressable>
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  );
}
