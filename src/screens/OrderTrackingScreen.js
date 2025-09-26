import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Center,
  Spinner,
  Button,
  useToast,
  Icon,
  Pressable,
  ScrollView,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'react-query';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';
import { socketService } from '../services/socketService';
import { THEME_CONFIG, ORDER_STATUS, MAP_CONFIG } from '../../config/constants';

export default function OrderTrackingScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [socketConnected, setSocketConnected] = useState(false);

  const { user } = useAuth();
  const toast = useToast();

  // Fetch order details
  const {
    data: order,
    isLoading: orderLoading,
    error: orderError,
    refetch: refetchOrder,
  } = useQuery(
    ['order', orderId],
    () => apiService.getOrderById(orderId),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
      enabled: !!orderId,
    }
  );

  // Set up socket connection for real-time updates
  useEffect(() => {
    if (orderId && user) {
      socketService.connect(user.id);

      socketService.onOrderUpdate((updatedOrder) => {
        if (updatedOrder.id === orderId) {
          refetchOrder();
          showStatusUpdateToast(updatedOrder.status);
        }
      });

      setSocketConnected(true);

      return () => {
        socketService.disconnect();
        setSocketConnected(false);
      };
    }
  }, [orderId, user]);

  const showStatusUpdateToast = (status) => {
    let message = '';
    switch (status) {
      case ORDER_STATUS.ASSIGNED:
        message = 'Your order has been assigned to a delivery partner!';
        break;
      case ORDER_STATUS.IN_TRANSIT:
        message = 'Your order is on the way!';
        break;
      case ORDER_STATUS.DELIVERED:
        message = 'Your order has been delivered!';
        break;
      default:
        message = `Order status updated to: ${status}`;
    }

    toast.show({
      title: 'Order Update',
      description: message,
      status: 'info',
      duration: 4000,
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
      case ORDER_STATUS.CONFIRMED:
        return THEME_CONFIG.warningColor;
      case ORDER_STATUS.ASSIGNED:
      case ORDER_STATUS.IN_TRANSIT:
        return THEME_CONFIG.primaryColor;
      case ORDER_STATUS.DELIVERED:
        return THEME_CONFIG.successColor;
      case ORDER_STATUS.CANCELLED:
        return THEME_CONFIG.dangerColor;
      default:
        return THEME_CONFIG.textSecondaryColor;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
      case ORDER_STATUS.CONFIRMED:
        return 'time-outline';
      case ORDER_STATUS.ASSIGNED:
        return 'person-outline';
      case ORDER_STATUS.IN_TRANSIT:
        return 'car-outline';
      case ORDER_STATUS.DELIVERED:
        return 'checkmark-circle-outline';
      case ORDER_STATUS.CANCELLED:
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const getStatusDescription = (status) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
        return 'Order received and being processed';
      case ORDER_STATUS.CONFIRMED:
        return 'Order confirmed by restaurant';
      case ORDER_STATUS.ASSIGNED:
        return 'Delivery partner assigned';
      case ORDER_STATUS.IN_TRANSIT:
        return 'On the way to your location';
      case ORDER_STATUS.DELIVERED:
        return 'Order delivered successfully';
      case ORDER_STATUS.CANCELLED:
        return 'Order has been cancelled';
      default:
        return 'Status unknown';
    }
  };

  const renderOrderStatus = () => {
    if (!order) return null;

    const statusSteps = [
      { key: ORDER_STATUS.CONFIRMED, label: 'Confirmed' },
      { key: ORDER_STATUS.ASSIGNED, label: 'Assigned' },
      { key: ORDER_STATUS.IN_TRANSIT, label: 'In Transit' },
      { key: ORDER_STATUS.DELIVERED, label: 'Delivered' },
    ];

    const currentStepIndex = statusSteps.findIndex(step => step.key === order.status);

    return (
      <VStack space={4}>
        <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
          Order Status
        </Text>

        <VStack space={2}>
          {statusSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <HStack key={step.key} alignItems="center" space={3}>
                <Box
                  width={8}
                  height={8}
                  rounded="full"
                  bg={isCompleted ? getStatusColor(order.status) : THEME_CONFIG.lightColor}
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon
                    as={Ionicons}
                    name={isCompleted ? 'checkmark' : 'ellipse-outline'}
                    size="xs"
                    color={isCompleted ? 'white' : THEME_CONFIG.textSecondaryColor}
                  />
                </Box>

                <VStack flex={1}>
                  <Text
                    fontSize="sm"
                    fontWeight={isCurrent ? 'bold' : 'medium'}
                    color={isCompleted ? THEME_CONFIG.textColor : THEME_CONFIG.textSecondaryColor}
                  >
                    {step.label}
                  </Text>
                  {isCurrent && (
                    <Text fontSize="xs" color={THEME_CONFIG.textSecondaryColor}>
                      {getStatusDescription(order.status)}
                    </Text>
                  )}
                </VStack>
              </HStack>
            );
          })}
        </VStack>
      </VStack>
    );
  };

  const renderOrderDetails = () => {
    if (!order) return null;

    return (
      <VStack space={4}>
        <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
          Order Details
        </Text>

        <VStack space={3}>
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              Order ID
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
              #{order.id}
            </Text>
          </HStack>

          <HStack justifyContent="space-between">
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              Order Date
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
              {new Date(order.createdAt).toLocaleDateString()}
            </Text>
          </HStack>

          <HStack justifyContent="space-between">
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              Payment Method
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
              {order.paymentMethod?.replace('_', ' ').toUpperCase()}
            </Text>
          </HStack>

          <HStack justifyContent="space-between">
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              Delivery Type
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
              {order.deliveryType?.replace('_', ' ').toUpperCase()}
            </Text>
          </HStack>
        </VStack>
      </VStack>
    );
  };

  const renderDeliveryInfo = () => {
    if (!order || !order.deliveryInfo) return null;

    return (
      <VStack space={4}>
        <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
          Delivery Information
        </Text>

        <VStack space={3}>
          <HStack alignItems="center" space={3}>
            <Icon
              as={Ionicons}
              name="person-outline"
              size="sm"
              color={THEME_CONFIG.textSecondaryColor}
            />
            <VStack>
              <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                Delivery Partner
              </Text>
              <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
                {order.deliveryInfo.agentName || 'Not assigned yet'}
              </Text>
            </VStack>
          </HStack>

          {order.deliveryInfo.agentPhone && (
            <HStack alignItems="center" space={3}>
              <Icon
                as={Ionicons}
                name="call-outline"
                size="sm"
                color={THEME_CONFIG.textSecondaryColor}
              />
              <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
                {order.deliveryInfo.agentPhone}
              </Text>
            </HStack>
          )}

          {order.estimatedDeliveryTime && (
            <HStack alignItems="center" space={3}>
              <Icon
                as={Ionicons}
                name="time-outline"
                size="sm"
                color={THEME_CONFIG.textSecondaryColor}
              />
              <VStack>
                <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                  Estimated Delivery
                </Text>
                <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
                  {new Date(order.estimatedDeliveryTime).toLocaleTimeString()}
                </Text>
              </VStack>
            </HStack>
          )}
        </VStack>
      </VStack>
    );
  };

  if (orderLoading) {
    return (
      <Center flex={1}>
        <Spinner size="large" color={THEME_CONFIG.primaryColor} />
        <Text mt={2} color={THEME_CONFIG.textSecondaryColor}>
          Loading order details...
        </Text>
      </Center>
    );
  }

  if (orderError) {
    return (
      <Center flex={1} px={4}>
        <Icon as={Ionicons} name="alert-circle-outline" size="6xl" color={THEME_CONFIG.dangerColor} />
        <Text fontSize="lg" fontWeight="medium" color={THEME_CONFIG.dangerColor} mt={4}>
          Error Loading Order
        </Text>
        <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor} mt={2} textAlign="center">
          {orderError.message || 'Unable to load order details. Please try again.'}
        </Text>
        <Button
          mt={4}
          onPress={() => navigation.goBack()}
          bg={THEME_CONFIG.primaryColor}
          _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
        >
          Go Back
        </Button>
      </Center>
    );
  }

  if (!order) {
    return (
      <Center flex={1}>
        <Text color={THEME_CONFIG.textSecondaryColor}>
          Order not found
        </Text>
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
          <Pressable onPress={() => navigation.goBack()}>
            <Icon as={Ionicons} name="arrow-back" size="lg" color={THEME_CONFIG.primaryColor} />
          </Pressable>
          <Text fontSize="lg" fontWeight="bold" color={THEME_CONFIG.textColor}>
            Order #{order.id}
          </Text>
        </HStack>

        <HStack alignItems="center" space={1}>
          <Icon
            as={Ionicons}
            name={getStatusIcon(order.status)}
            size="sm"
            color={getStatusColor(order.status)}
          />
          <Text fontSize="sm" color={getStatusColor(order.status)} fontWeight="medium">
            {order.status?.replace('_', ' ').toUpperCase()}
          </Text>
        </HStack>
      </HStack>

      <ScrollView flex={1}>
        <VStack space={6} p={4}>
          {/* Real-time Map */}
          {order.status !== ORDER_STATUS.DELIVERED && order.status !== ORDER_STATUS.CANCELLED && (
            <VStack space={3}>
              <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
                Live Tracking
              </Text>

              <Box height={200} rounded="lg" overflow="hidden" bg={THEME_CONFIG.lightColor}>
                <MapView
                  style={{ flex: 1 }}
                  initialRegion={{
                    ...MAP_CONFIG.defaultRegion,
                    latitude: order.deliveryAddress?.latitude || MAP_CONFIG.defaultRegion.latitude,
                    longitude: order.deliveryAddress?.longitude || MAP_CONFIG.defaultRegion.longitude,
                  }}
                  showsUserLocation={true}
                  showsMyLocationButton={true}
                  zoomEnabled={true}
                  scrollEnabled={true}
                >
                  {/* Delivery Address Marker */}
                  <Marker
                    coordinate={{
                      latitude: order.deliveryAddress?.latitude || MAP_CONFIG.defaultRegion.latitude,
                      longitude: order.deliveryAddress?.longitude || MAP_CONFIG.defaultRegion.longitude,
                    }}
                    title="Delivery Address"
                    description={order.deliveryAddress?.street}
                    pinColor={MAP_CONFIG.markerColors.user}
                  />

                  {/* Driver Location (if available) */}
                  {order.driverLocation && (
                    <Marker
                      coordinate={{
                        latitude: order.driverLocation.latitude,
                        longitude: order.driverLocation.longitude,
                      }}
                      title="Delivery Partner"
                      description="Your order is on the way"
                      pinColor={MAP_CONFIG.markerColors.deliveryAgent}
                    />
                  )}

                  {/* Route Line (if both locations available) */}
                  {order.driverLocation && order.deliveryAddress && (
                    <Polyline
                      coordinates={[
                        {
                          latitude: order.driverLocation.latitude,
                          longitude: order.driverLocation.longitude,
                        },
                        {
                          latitude: order.deliveryAddress.latitude,
                          longitude: order.deliveryAddress.longitude,
                        },
                      ]}
                      strokeColor={THEME_CONFIG.primaryColor}
                      strokeWidth={3}
                    />
                  )}
                </MapView>
              </Box>

              {!socketConnected && (
                <HStack alignItems="center" space={2} p={2} bg={THEME_CONFIG.warningColor} rounded="md">
                  <Icon as={Ionicons} name="wifi-outline" size="sm" color="white" />
                  <Text fontSize="xs" color="white">
                    Live tracking unavailable. Updates will refresh automatically.
                  </Text>
                </HStack>
              )}
            </VStack>
          )}

          {/* Order Status */}
          {renderOrderStatus()}

          {/* Order Details */}
          {renderOrderDetails()}

          {/* Delivery Information */}
          {renderDeliveryInfo()}

          {/* Order Items */}
          {order.items && order.items.length > 0 && (
            <VStack space={4}>
              <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
                Order Items
              </Text>

              <VStack space={2}>
                {order.items.map((item, index) => (
                  <HStack
                    key={index}
                    p={3}
                    rounded="lg"
                    bg="white"
                    shadow={1}
                    alignItems="center"
                    space={3}
                  >
                    <Text
                      fontSize="sm"
                      color={THEME_CONFIG.textSecondaryColor}
                      fontWeight="medium"
                      minW={8}
                    >
                      {item.quantity}x
                    </Text>

                    <VStack flex={1}>
                      <Text fontSize="sm" color={THEME_CONFIG.textColor} fontWeight="medium">
                        {item.productName || `Product ${item.productId}`}
                      </Text>
                      <Text fontSize="xs" color={THEME_CONFIG.textSecondaryColor}>
                        ₦{item.price?.toLocaleString()} each
                      </Text>
                    </VStack>

                    <Text fontSize="sm" color={THEME_CONFIG.primaryColor} fontWeight="bold">
                      ₦{(item.quantity * item.price)?.toLocaleString()}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          )}

          {/* Support Actions */}
          <VStack space={3}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Need Help?
            </Text>

            <HStack space={3}>
              <Button
                flex={1}
                onPress={() => {
                  // Call support
                  toast.show({
                    title: 'Calling Support',
                    description: 'Connecting you to customer support...',
                    status: 'info',
                  });
                }}
                bg={THEME_CONFIG.infoColor}
                _pressed={{ bg: `${THEME_CONFIG.infoColor}dd` }}
                leftIcon={<Icon as={Ionicons} name="call-outline" size="sm" color="white" />}
              >
                Call Support
              </Button>

              <Button
                flex={1}
                onPress={() => {
                  // Chat support
                  toast.show({
                    title: 'Chat Support',
                    description: 'Opening chat with support...',
                    status: 'info',
                  });
                }}
                bg={THEME_CONFIG.secondaryColor}
                _pressed={{ bg: `${THEME_CONFIG.secondaryColor}dd` }}
                leftIcon={<Icon as={Ionicons} name="chatbubble-outline" size="sm" color="white" />}
              >
                Chat Support
              </Button>
            </HStack>
          </VStack>
        </VStack>
      </ScrollView>
    </Box>
  );
}
