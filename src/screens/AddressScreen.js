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
  Pressable,
  Icon,
  FlatList,
  FormControl,
  Input,
  WarningOutlineIcon,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';
import { THEME_CONFIG, MAP_CONFIG } from '../../config/constants';

export default function AddressScreen({ navigation }) {
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
    instructions: '',
  });
  const [errors, setErrors] = useState({});

  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  // Fetch user addresses
  const {
    data: addresses = [],
    isLoading: addressesLoading,
    error: addressesError,
  } = useQuery(
    'userAddresses',
    () => apiService.getAddresses(),
    {
      enabled: !!user,
    }
  );

  // Create address mutation
  const createAddressMutation = useMutation(
    (addressData) => apiService.createAddress(addressData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('userAddresses');
        toast.show({
          title: 'Address Added',
          description: 'Your delivery address has been added successfully',
          status: 'success',
          duration: 3000,
        });
        resetForm();
        setIsAddingAddress(false);
      },
      onError: (error) => {
        toast.show({
          title: 'Error',
          description: error.message || 'Failed to add address',
          status: 'error',
          duration: 5000,
        });
      },
    }
  );

  // Delete address mutation
  const deleteAddressMutation = useMutation(
    (addressId) => apiService.deleteAddress(addressId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('userAddresses');
        toast.show({
          title: 'Address Deleted',
          description: 'Address has been removed successfully',
          status: 'success',
          duration: 3000,
        });
      },
      onError: (error) => {
        toast.show({
          title: 'Error',
          description: error.message || 'Failed to delete address',
          status: 'error',
          duration: 5000,
        });
      },
    }
  );

  const resetForm = () => {
    setFormData({
      name: '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      phone: '',
      instructions: '',
    });
    setErrors({});
    setSelectedLocation(null);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Address name is required';
    }

    if (!formData.street) {
      newErrors.street = 'Street address is required';
    }

    if (!formData.city) {
      newErrors.city = 'City is required';
    }

    if (!formData.state) {
      newErrors.state = 'State is required';
    }

    if (!formData.postalCode) {
      newErrors.postalCode = 'Postal code is required';
    }

    if (!selectedLocation) {
      newErrors.location = 'Please select a location on the map';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleLocationSelect = (coordinate) => {
    setSelectedLocation(coordinate);
    if (errors.location) {
      setErrors(prev => ({ ...prev, location: null }));
    }
  };

  const handleGetCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        toast.show({
          title: 'Permission Denied',
          description: 'Location permission is required to get your current location',
          status: 'error',
          duration: 5000,
        });
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      handleLocationSelect({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      toast.show({
        title: 'Location Set',
        description: 'Current location has been set',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to get current location',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleSaveAddress = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const addressData = {
        ...formData,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      };

      await createAddressMutation.mutateAsync(addressData);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await deleteAddressMutation.mutateAsync(addressId);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const renderAddressItem = ({ item }) => (
    <Pressable
      p={4}
      rounded="lg"
      bg="white"
      shadow={1}
      mb={3}
    >
      <VStack space={2}>
        <HStack justifyContent="space-between" alignItems="flex-start">
          <VStack flex={1} space={1}>
            <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
              {item.name}
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              {item.street}, {item.city}
            </Text>
            <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
              {item.state} {item.postalCode}
            </Text>
            {item.phone && (
              <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                {item.phone}
              </Text>
            )}
          </VStack>

          <Pressable
            onPress={() => handleDeleteAddress(item.id)}
            disabled={deleteAddressMutation.isLoading}
          >
            <Icon
              as={Ionicons}
              name="trash-outline"
              size="sm"
              color={THEME_CONFIG.dangerColor}
            />
          </Pressable>
        </HStack>

        {item.instructions && (
          <Text fontSize="xs" color={THEME_CONFIG.textSecondaryColor} fontStyle="italic">
            Note: {item.instructions}
          </Text>
        )}
      </VStack>
    </Pressable>
  );

  const renderMap = () => (
    <VStack space={3}>
      <HStack justifyContent="space-between" alignItems="center">
        <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
          Select Location
        </Text>
        <Button
          size="sm"
          onPress={handleGetCurrentLocation}
          bg={THEME_CONFIG.infoColor}
          _pressed={{ bg: `${THEME_CONFIG.infoColor}dd` }}
          leftIcon={<Icon as={Ionicons} name="location" size="xs" color="white" />}
        >
          Use Current Location
        </Button>
      </HStack>

      <Box height={200} rounded="lg" overflow="hidden" bg={THEME_CONFIG.lightColor}>
        <MapView
          style={{ flex: 1 }}
          initialRegion={MAP_CONFIG.defaultRegion}
          showsUserLocation={true}
          showsMyLocationButton={true}
          onPress={(e) => handleLocationSelect(e.nativeEvent.coordinate)}
        >
          {selectedLocation && (
            <Marker
              coordinate={selectedLocation}
              title="Selected Location"
              pinColor={MAP_CONFIG.markerColors.user}
            />
          )}
        </MapView>
      </Box>

      {errors.location && (
        <Text fontSize="sm" color={THEME_CONFIG.dangerColor}>
          {errors.location}
        </Text>
      )}
    </VStack>
  );

  const renderAddAddressForm = () => (
    <VStack space={4} p={4} rounded="lg" bg="white" shadow={2}>
      <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
        Add New Address
      </Text>

      <VStack space={4}>
        <FormControl isInvalid={!!errors.name}>
          <FormControl.Label>Address Name</FormControl.Label>
          <Input
            placeholder="e.g., Home, Work, Office"
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
          />
          <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
            {errors.name}
          </FormControl.ErrorMessage>
        </FormControl>

        <FormControl isInvalid={!!errors.street}>
          <FormControl.Label>Street Address</FormControl.Label>
          <Input
            placeholder="Enter street address"
            value={formData.street}
            onChangeText={(value) => handleInputChange('street', value)}
          />
          <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
            {errors.street}
          </FormControl.ErrorMessage>
        </FormControl>

        <HStack space={3}>
          <FormControl isInvalid={!!errors.city} flex={1}>
            <FormControl.Label>City</FormControl.Label>
            <Input
              placeholder="Enter city"
              value={formData.city}
              onChangeText={(value) => handleInputChange('city', value)}
            />
            <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
              {errors.city}
            </FormControl.ErrorMessage>
          </FormControl>

          <FormControl isInvalid={!!errors.state} flex={1}>
            <FormControl.Label>State</FormControl.Label>
            <Input
              placeholder="Enter state"
              value={formData.state}
              onChangeText={(value) => handleInputChange('state', value)}
            />
            <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
              {errors.state}
            </FormControl.ErrorMessage>
          </FormControl>
        </HStack>

        <FormControl isInvalid={!!errors.postalCode}>
          <FormControl.Label>Postal Code</FormControl.Label>
          <Input
            placeholder="Enter postal code"
            value={formData.postalCode}
            onChangeText={(value) => handleInputChange('postalCode', value)}
            keyboardType="numeric"
          />
          <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
            {errors.postalCode}
          </FormControl.ErrorMessage>
        </FormControl>

        <FormControl>
          <FormControl.Label>Phone Number (Optional)</FormControl.Label>
          <Input
            placeholder="Enter phone number"
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            keyboardType="phone-pad"
          />
        </FormControl>

        <FormControl>
          <FormControl.Label>Delivery Instructions (Optional)</FormControl.Label>
          <Input
            placeholder="e.g., Ring the bell twice, leave at door"
            value={formData.instructions}
            onChangeText={(value) => handleInputChange('instructions', value)}
            multiline
            numberOfLines={3}
          />
        </FormControl>

        {renderMap()}

        <HStack space={3}>
          <Button
            flex={1}
            onPress={() => {
              resetForm();
              setIsAddingAddress(false);
            }}
            variant="outline"
            borderColor={THEME_CONFIG.borderColor}
            _pressed={{ bg: THEME_CONFIG.lightColor }}
          >
            Cancel
          </Button>

          <Button
            flex={1}
            onPress={handleSaveAddress}
            isLoading={createAddressMutation.isLoading}
            isLoadingText="Saving..."
            bg={THEME_CONFIG.primaryColor}
            _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
          >
            Save Address
          </Button>
        </HStack>
      </VStack>
    </VStack>
  );

  if (addressesLoading) {
    return (
      <Center flex={1}>
        <Spinner size="large" color={THEME_CONFIG.primaryColor} />
        <Text mt={2} color={THEME_CONFIG.textSecondaryColor}>
          Loading addresses...
        </Text>
      </Center>
    );
  }

  if (addressesError) {
    return (
      <Center flex={1} px={4}>
        <Icon as={Ionicons} name="alert-circle-outline" size="6xl" color={THEME_CONFIG.dangerColor} />
        <Text fontSize="lg" fontWeight="medium" color={THEME_CONFIG.dangerColor} mt={4}>
          Error Loading Addresses
        </Text>
        <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor} mt={2} textAlign="center">
          {addressesError.message || 'Unable to load addresses. Please try again.'}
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
            Delivery Addresses
          </Text>
        </HStack>

        <Button
          size="sm"
          onPress={() => setIsAddingAddress(true)}
          bg={THEME_CONFIG.primaryColor}
          _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
          leftIcon={<Icon as={Ionicons} name="add" size="xs" color="white" />}
        >
          Add Address
        </Button>
      </HStack>

      <ScrollView flex={1}>
        <VStack space={4} p={4}>
          {/* Add Address Form */}
          {isAddingAddress && renderAddAddressForm()}

          {/* Address List */}
          {!isAddingAddress && (
            <VStack space={3}>
              <Text fontSize="md" fontWeight="semibold" color={THEME_CONFIG.textColor}>
                Your Addresses ({addresses.length})
              </Text>

              {addresses.length === 0 ? (
                <Center py={8}>
                  <Icon as={Ionicons} name="location-outline" size="6xl" color={THEME_CONFIG.lightColor} />
                  <Text fontSize="lg" fontWeight="medium" color={THEME_CONFIG.textSecondaryColor} mt={4}>
                    No addresses yet
                  </Text>
                  <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor} mt={2} textAlign="center">
                    Add your first delivery address to get started
                  </Text>
                </Center>
              ) : (
                <FlatList
                  data={addresses}
                  renderItem={renderAddressItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </VStack>
          )}
        </VStack>
      </ScrollView>
    </Box>
  );
}
