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
  Avatar,
  FormControl,
  Input,
  WarningOutlineIcon,
  Switch,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';
import { THEME_CONFIG } from '../../config/constants';

export default function ProfileScreen({ navigation }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: true,
    deliveryUpdates: true,
  });

  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  // Fetch user profile
  const {
    data: profile,
    isLoading: profileLoading,
    error: profileError,
  } = useQuery(
    'userProfile',
    () => apiService.getUserProfile(),
    {
      onSuccess: (data) => {
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
        });
      },
    }
  );

  // Update profile mutation
  const updateProfileMutation = useMutation(
    (profileData) => apiService.updateUserProfile(profileData),
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('userProfile');
        toast.show({
          title: 'Profile Updated',
          description: 'Your profile has been updated successfully',
          status: 'success',
          duration: 3000,
        });
        setIsEditing(false);
      },
      onError: (error) => {
        toast.show({
          title: 'Update Failed',
          description: error.message || 'Failed to update profile',
          status: 'error',
          duration: 5000,
        });
      },
    }
  );

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdateProfile = async () => {
    try {
      await updateProfileMutation.mutateAsync(formData);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.show({
        title: 'Logged Out',
        description: 'You have been logged out successfully',
        status: 'success',
        duration: 2000,
      });
      navigation.replace('Auth');
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Failed to logout',
        status: 'error',
        duration: 3000,
      });
    }
  };

  const navigateToAddress = () => {
    navigation.navigate('Address');
  };

  const navigateToOrders = () => {
    // Navigate to orders screen
    toast.show({
      title: 'Coming Soon',
      description: 'Order history feature coming soon!',
      status: 'info',
    });
  };

  if (profileLoading) {
    return (
      <Center flex={1}>
        <Spinner size="large" color={THEME_CONFIG.primaryColor} />
        <Text mt={2} color={THEME_CONFIG.textSecondaryColor}>
          Loading profile...
        </Text>
      </Center>
    );
  }

  if (profileError) {
    return (
      <Center flex={1} px={4}>
        <Icon as={Ionicons} name="alert-circle-outline" size="6xl" color={THEME_CONFIG.dangerColor} />
        <Text fontSize="lg" fontWeight="medium" color={THEME_CONFIG.dangerColor} mt={4}>
          Error Loading Profile
        </Text>
        <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor} mt={2} textAlign="center">
          {profileError.message || 'Unable to load profile. Please try again.'}
        </Text>
      </Center>
    );
  }

  return (
    <Box flex={1} bg={THEME_CONFIG.backgroundColor}>
      <ScrollView>
        <VStack space={6} p={4}>
          {/* Header */}
          <VStack space={4} alignItems="center">
            <Avatar
              size="xl"
              source={{ uri: profile?.avatar || 'https://via.placeholder.com/150' }}
              bg={THEME_CONFIG.primaryColor}
            >
              {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>

            <VStack alignItems="center" space={1}>
              <Text fontSize="xl" fontWeight="bold" color={THEME_CONFIG.textColor}>
                {profile?.name || 'User'}
              </Text>
              <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                {profile?.email || 'No email'}
              </Text>
              <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                Member since {new Date(profile?.createdAt).toLocaleDateString()}
              </Text>
            </VStack>

            <Button
              onPress={() => setIsEditing(!isEditing)}
              variant={isEditing ? "outline" : "solid"}
              bg={isEditing ? "transparent" : THEME_CONFIG.primaryColor}
              borderColor={THEME_CONFIG.primaryColor}
              _pressed={{ bg: isEditing ? `${THEME_CONFIG.primaryColor}20` : `${THEME_CONFIG.primaryColor}dd` }}
              _text={{ color: isEditing ? THEME_CONFIG.primaryColor : "white" }}
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </VStack>

          {/* Profile Form */}
          {isEditing && (
            <VStack space={4} p={4} rounded="lg" bg="white" shadow={2}>
              <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
                Edit Profile
              </Text>

              <VStack space={4}>
                <FormControl>
                  <FormControl.Label>Full Name</FormControl.Label>
                  <Input
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChangeText={(value) => handleInputChange('name', value)}
                    autoCapitalize="words"
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>Email</FormControl.Label>
                  <Input
                    placeholder="Enter your email"
                    value={formData.email}
                    onChangeText={(value) => handleInputChange('email', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>Phone Number</FormControl.Label>
                  <Input
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChangeText={(value) => handleInputChange('phone', value)}
                    keyboardType="phone-pad"
                  />
                </FormControl>

                <Button
                  onPress={handleUpdateProfile}
                  isLoading={updateProfileMutation.isLoading}
                  isLoadingText="Updating..."
                  bg={THEME_CONFIG.primaryColor}
                  _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
                >
                  Save Changes
                </Button>
              </VStack>
            </VStack>
          )}

          {/* Profile Options */}
          <VStack space={2}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Account Settings
            </Text>

            <VStack space={1}>
              <Pressable
                onPress={navigateToAddress}
                p={4}
                rounded="lg"
                bg="white"
                shadow={1}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" space={3}>
                    <Icon as={Ionicons} name="location-outline" size="lg" color={THEME_CONFIG.primaryColor} />
                    <VStack>
                      <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                        Delivery Addresses
                      </Text>
                      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                        Manage your delivery addresses
                      </Text>
                    </VStack>
                  </HStack>
                  <Icon as={Ionicons} name="chevron-forward" size="sm" color={THEME_CONFIG.textSecondaryColor} />
                </HStack>
              </Pressable>

              <Pressable
                onPress={navigateToOrders}
                p={4}
                rounded="lg"
                bg="white"
                shadow={1}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" space={3}>
                    <Icon as={Ionicons} name="receipt-outline" size="lg" color={THEME_CONFIG.primaryColor} />
                    <VStack>
                      <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                        Order History
                      </Text>
                      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                        View your past orders
                      </Text>
                    </VStack>
                  </HStack>
                  <Icon as={Ionicons} name="chevron-forward" size="sm" color={THEME_CONFIG.textSecondaryColor} />
                </HStack>
              </Pressable>
            </VStack>
          </VStack>

          {/* Notification Settings */}
          <VStack space={2}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Notifications
            </Text>

            <VStack space={1} p={4} rounded="lg" bg="white" shadow={1}>
              <HStack justifyContent="space-between" alignItems="center" py={2}>
                <HStack alignItems="center" space={3}>
                  <Icon as={Ionicons} name="notifications-outline" size="lg" color={THEME_CONFIG.primaryColor} />
                  <VStack>
                    <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                      Order Updates
                    </Text>
                    <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                      Get notified about order status changes
                    </Text>
                  </VStack>
                </HStack>
                <Switch
                  isChecked={notifications.orderUpdates}
                  onToggle={(value) => setNotifications(prev => ({ ...prev, orderUpdates: value }))}
                  colorScheme="primary"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center" py={2}>
                <HStack alignItems="center" space={3}>
                  <Icon as={Ionicons} name="gift-outline" size="lg" color={THEME_CONFIG.secondaryColor} />
                  <VStack>
                    <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                      Promotions
                    </Text>
                    <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                      Receive promotional offers and discounts
                    </Text>
                  </VStack>
                </HStack>
                <Switch
                  isChecked={notifications.promotions}
                  onToggle={(value) => setNotifications(prev => ({ ...prev, promotions: value }))}
                  colorScheme="primary"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center" py={2}>
                <HStack alignItems="center" space={3}>
                  <Icon as={Ionicons} name="car-outline" size="lg" color={THEME_CONFIG.infoColor} />
                  <VStack>
                    <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                      Delivery Updates
                    </Text>
                    <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                      Real-time delivery tracking notifications
                    </Text>
                  </VStack>
                </HStack>
                <Switch
                  isChecked={notifications.deliveryUpdates}
                  onToggle={(value) => setNotifications(prev => ({ ...prev, deliveryUpdates: value }))}
                  colorScheme="primary"
                />
              </HStack>
            </VStack>
          </VStack>

          {/* Account Actions */}
          <VStack space={2}>
            <Text fontSize="lg" fontWeight="semibold" color={THEME_CONFIG.textColor}>
              Account
            </Text>

            <VStack space={1}>
              <Pressable
                onPress={() => {
                  toast.show({
                    title: 'Coming Soon',
                    description: 'Password change feature coming soon!',
                    status: 'info',
                  });
                }}
                p={4}
                rounded="lg"
                bg="white"
                shadow={1}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" space={3}>
                    <Icon as={Ionicons} name="lock-closed-outline" size="lg" color={THEME_CONFIG.warningColor} />
                    <VStack>
                      <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                        Change Password
                      </Text>
                      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                        Update your account password
                      </Text>
                    </VStack>
                  </HStack>
                  <Icon as={Ionicons} name="chevron-forward" size="sm" color={THEME_CONFIG.textSecondaryColor} />
                </HStack>
              </Pressable>

              <Pressable
                onPress={() => {
                  toast.show({
                    title: 'Coming Soon',
                    description: 'Help & support feature coming soon!',
                    status: 'info',
                  });
                }}
                p={4}
                rounded="lg"
                bg="white"
                shadow={1}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" space={3}>
                    <Icon as={Ionicons} name="help-circle-outline" size="lg" color={THEME_CONFIG.infoColor} />
                    <VStack>
                      <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                        Help & Support
                      </Text>
                      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                        Get help and contact support
                      </Text>
                    </VStack>
                  </HStack>
                  <Icon as={Ionicons} name="chevron-forward" size="sm" color={THEME_CONFIG.textSecondaryColor} />
                </HStack>
              </Pressable>

              <Pressable
                onPress={() => {
                  toast.show({
                    title: 'Coming Soon',
                    description: 'Privacy settings feature coming soon!',
                    status: 'info',
                  });
                }}
                p={4}
                rounded="lg"
                bg="white"
                shadow={1}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" space={3}>
                    <Icon as={Ionicons} name="shield-checkmark-outline" size="lg" color={THEME_CONFIG.successColor} />
                    <VStack>
                      <Text fontSize="md" fontWeight="medium" color={THEME_CONFIG.textColor}>
                        Privacy & Security
                      </Text>
                      <Text fontSize="sm" color={THEME_CONFIG.textSecondaryColor}>
                        Manage your privacy settings
                      </Text>
                    </VStack>
                  </HStack>
                  <Icon as={Ionicons} name="chevron-forward" size="sm" color={THEME_CONFIG.textSecondaryColor} />
                </HStack>
              </Pressable>
            </VStack>
          </VStack>

          {/* Logout Button */}
          <Button
            onPress={handleLogout}
            bg={THEME_CONFIG.dangerColor}
            _pressed={{ bg: `${THEME_CONFIG.dangerColor}dd` }}
            leftIcon={<Icon as={Ionicons} name="log-out-outline" size="sm" color="white" />}
          >
            Logout
          </Button>

          {/* App Version */}
          <Center py={4}>
            <Text fontSize="xs" color={THEME_CONFIG.textSecondaryColor}>
              PDR User Client v1.0.0
            </Text>
          </Center>
        </VStack>
      </ScrollView>
    </Box>
  );
}
