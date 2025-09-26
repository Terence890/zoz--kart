import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Button,
  useToast,
  Spinner,
  Center,
  Radio,
  Pressable,
  Icon,
  FormControl,
  WarningOutlineIcon,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'react-query';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';
import { THEME_CONFIG, PAYMENT_METHODS, DELIVERY_TYPES } from '../../config/constants';

export default function CheckoutScreen({ navigation }) {
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS.CASH_ON_DELIVERY);
  const [deliveryType, setDeliveryType] = useState(DELIVERY_TYPES.STANDARD);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const { user } = useAuth();
  const { cartItems, totalPrice, clearCart } = useCart();
  const toast = useToast();

  // Fetch user addresses
  const {
    data: addresses = [],
    isLoading: addressesLoading,
  } = useQuery(
    'userAddresses',
    () => apiService.getAddresses(),
    {
      enabled: !!user,
    }
  );

  const subtotal = totalPrice || 0;
  const deliveryFee = deliveryType === DELIVERY_TYPES.EXPRESS ? 5000 : 2500;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.show({
        title: 'Address Required',
        description: 'Please select a delivery address',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setIsProcessing(true);

    try {
      const orderData = {
        items: cartItems.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
        addressId: selectedAddress,
        paymentMethod,
        deliveryType,
        notes,
        subtotal,
        deliveryFee,
        total,
      };

      const result = await apiService.createOrder(orderData);

      if (result.success || result.id) {
        // Clear cart
        await clearCart();

        toast.show({
          title: 'Order Placed!',
          description: 'Your order has been placed successfully',
          status: 'success',
          duration: 3000,
        });

        // Navigate to order tracking
        navigation.replace('OrderTracking', { orderId: result.id });
      } else {
        throw new Error(result.message || 'Failed to place order');
      }
    } catch (error) {
      console.error('Order placement error:', error);
      toast.show({
        title: 'Order Failed',
        description: error.message || 'Failed to place order. Please try again.',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const renderAddressOption = (address) => (
    <Pressable
      key={address.id}
      onPress={() => setSelectedAddress(address.id)}
      p={4}
      rounded="lg"
      borderWidth={2}
      borderColor={selectedAddress === address.id ? THEME_CONFIG.primaryColor : THEME_CONFIG.borderColor}
      bg={selectedAddress === address.id ? `${THEME_CONFIG.primaryColor}10` : 'white'}
    >
      <VStack space={2}>
        <HStack justifyContent="space-between" alignItems="flex-start">
          <VStack flex={1} space={1}>
            <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
              {address.name || `${user?.name}'s Address`}
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              {address.street}, {address.city}
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              {address.state}, {address.postalCode}
            </Text>
            {address.phone && (
              <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                {address.phone}
              </Text>
            )}
          </VStack>

          <Radio
            value={address.id}
            isChecked={selectedAddress === address.id}
            onChange={() => setSelectedAddress(address.id)}
            colorScheme="primary"
          />
        </HStack>
      </VStack>
    </Pressable>
  );

  const renderPaymentOption = (method) => {
    const isSelected = paymentMethod === method.value;

    return (
      <Pressable
        key={method.value}
        onPress={() => setPaymentMethod(method.value)}
        p={4}
        rounded="lg"
        borderWidth={2}
        borderColor={isSelected ? THEME_CONFIG.primaryColor : THEME_CONFIG.borderColor}
        bg={isSelected ? `${THEME_CONFIG.primaryColor}10` : 'white'}
      >
        <HStack justifyContent="space-between" alignItems="center">
          <HStack alignItems="center" space={3}>
            <Icon
              as={Ionicons}
              name={method.icon}
              size="lg"
              color={isSelected ? THEME_CONFIG.primaryColor : THEME_CONFIG.textSecondaryColor}
            />
            <VStack>
              <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                {method.label}
              </Text>
              <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                {method.description}
              </Text>
            </VStack>
          </HStack>

          <Radio
            value={method.value}
            isChecked={isSelected}
            onChange={() => setPaymentMethod(method.value)}
            colorScheme="primary"
          />
        </HStack>
      </Pressable>
    );
  };

  const paymentOptions = [
    {
      value: PAYMENT_METHODS.CASH_ON_DELIVERY,
      label: 'Cash on Delivery',
      description: 'Pay when you receive your order',
      icon: 'cash-outline',
    },
    {
      value: PAYMENT_METHODS.CARD,
      label: 'Card Payment',
      description: 'Visa, MasterCard, Verve',
      icon: 'card-outline',
    },
    {
      value: PAYMENT_METHODS.MOBILE_MONEY,
      label: 'Mobile Money',
      description: 'Pay with your mobile wallet',
      icon: 'phone-portrait-outline',
    },
  ];

  const deliveryOptions = [
    {
      value: DELIVERY_TYPES.STANDARD,
      label: 'Standard Delivery',
      description: 'Delivered within 2-3 business days',
      fee: '₦2,500',
    },
    {
      value: DELIVERY_TYPES.EXPRESS,
      label: 'Express Delivery',
      description: 'Delivered within 24 hours',
      fee: '₦5,000',
    },
  ];

  if (addressesLoading) {
    return (
      <Center flex={1}>
        <Spinner size="large" color={THEME_CONFIG.primaryColor} />
        <Text mt={2} color={THEME_CONFIG.textSecondaryColor}>
          Loading checkout details...
        </Text>
      </Center>
    );
  }

  return (
    <Box flex={1} bg={THEME_CONFIG.backgroundColor}>
      <ScrollView>
        <VStack space={6} p={4}>
          {/* Header */}
          <VStack space={2}>
            <HStack alignItems="center" space={2}>
              <Pressable onPress={() => navigation.goBack()}>
                <Icon as={Ionicons} name="arrow-back" size="lg" color={THEME_CONFIG.primaryColor} />
              </Pressable>
              <Text fontSize="xl" fontWeight="bold" color={THEME_CONFIG.textColor}>
                Checkout
              </Text>
            </HStack>
          </VStack>

          {/* Delivery Address */}
          <VStack space={3}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Delivery Address
            </Text>

            {addresses.length === 0 ? (
              <Pressable
                onPress={() => navigation.navigate('Address')}
                p={4}
                rounded="lg"
                borderWidth={2}
                borderColor={THEME_CONFIG.borderColor}
                borderStyle="dashed"
                bg={THEME_CONFIG.lightColor}
              >
                <HStack justifyContent="center" alignItems="center" space={2}>
                  <Icon as={Ionicons} name="add" size="lg" color={THEME_CONFIG.primaryColor} />
                  <Text fontSize="md" color={THEME_CONFIG.primaryColor} fontWeight="medium">
                    Add Delivery Address
                  </Text>
                </HStack>
              </Pressable>
            ) : (
              <VStack space={2}>
                {addresses.map(renderAddressOption)}
                <Pressable
                  onPress={() => navigation.navigate('Address')}
                  p={3}
                  rounded="lg"
                  bg={THEME_CONFIG.lightColor}
                >
                  <HStack justifyContent="center" alignItems="center" space={2}>
                    <Icon as={Ionicons} name="add" size="sm" color={THEME_CONFIG.primaryColor} />
                    <Text fontSize="sm" color={THEME_CONFIG.primaryColor} fontWeight="medium">
                      Add New Address
                    </Text>
                  </HStack>
                </Pressable>
              </VStack>
            )}
          </VStack>

          {/* Delivery Options */}
          <VStack space={3}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Delivery Options
            </Text>

            <Radio.Group value={deliveryType} onChange={setDeliveryType}>
              {deliveryOptions.map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => setDeliveryType(option.value)}
                  p={4}
                  rounded="lg"
                  borderWidth={2}
                  borderColor={deliveryType === option.value ? THEME_CONFIG.primaryColor : THEME_CONFIG.borderColor}
                  bg={deliveryType === option.value ? `${THEME_CONFIG.primaryColor}10` : 'white'}
                  mb={2}
                >
                  <HStack justifyContent="space-between" alignItems="center">
                    <VStack flex={1}>
                      <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                        {option.label}
                      </Text>
                      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                        {option.description}
                      </Text>
                    </VStack>

                    <HStack alignItems="center" space={2}>
                      <Text fontSize="md" fontWeight="bold" color={THEME_CONFIG.primaryColor}>
                        {option.fee}
                      </Text>
                      <Radio value={option.value} colorScheme="primary" />
                    </HStack>
                  </HStack>
                </Pressable>
              ))}
            </Radio.Group>
          </VStack>

          {/* Payment Method */}
          <VStack space={3}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Payment Method
            </Text>

            <Radio.Group value={paymentMethod} onChange={setPaymentMethod}>
              {paymentOptions.map(renderPaymentOption)}
            </Radio.Group>
          </VStack>

          {/* Order Notes */}
          <VStack space={3}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Order Notes (Optional)
            </Text>

            <FormControl>
              <HStack
                p={3}
                rounded="lg"
                borderWidth={1}
                borderColor={THEME_CONFIG.borderColor}
                bg="white"
                alignItems="flex-start"
              >
                <Icon
                  as={Ionicons}
                  name="document-text-outline"
                  size="sm"
                  color={THEME_CONFIG.textSecondaryColor}
                  mt={1}
                />
                <Text
                  flex={1}
                  ml={3}
                  fontSize="sm"
                  color={notes ? THEME_CONFIG.textColor : THEME_CONFIG.textSecondaryColor}
                  onPress={() => {
                    // This would typically open a text input modal
                  }}
                >
                  {notes || 'Add special instructions for delivery...'}
                </Text>
              </HStack>
            </FormControl>
          </VStack>

          {/* Order Summary */}
          <VStack space={4} p={4} rounded="lg" bg="white" shadow={2}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Order Summary
            </Text>

            <VStack space={3}>
              <HStack justifyContent="space-between">
                <Text fontSize="md" color={THEME_CONFIG.textSecondaryColor}>
                  Subtotal ({cartItems.length} items)
                </Text>
                <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                  ₦{subtotal.toLocaleString()}
                </Text>
              </HStack>

              <HStack justifyContent="space-between">
                <Text fontSize="md" color={THEME_CONFIG.textSecondaryColor}>
                  Delivery Fee
                </Text>
                <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                  ₦{deliveryFee.toLocaleString()}
                </Text>
              </HStack>

              <HStack justifyContent="space-between" pt={2} borderTopWidth={1} borderTopColor={THEME_CONFIG.borderColor}>
                <Text fontSize="lg" fontWeight="bold" color={THEME_CONFIG.textColor}>
                  Total
                </Text>
                <Text fontSize="lg" fontWeight="bold" color={THEME_CONFIG.primaryColor}>
                  ₦{total.toLocaleString()}
                </Text>
              </HStack>
            </VStack>
          </VStack>

          {/* Place Order Button */}
          <Button
            onPress={handlePlaceOrder}
            isDisabled={!selectedAddress || isProcessing}
            bg={THEME_CONFIG.primaryColor}
            _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
            size="lg"
            isLoading={isProcessing}
            isLoadingText="Placing Order..."
          >
            Place Order - ₦{total.toLocaleString()}
          </Button>
        </VStack>
      </ScrollView>
    </Box>
  );
}
