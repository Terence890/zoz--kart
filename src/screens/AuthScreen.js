import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Input,
  Button,
  FormControl,
  WarningOutlineIcon,
  ScrollView,
  KeyboardAvoidingView,
  useToast,
  Spinner,
  Center,
} from 'native-base';
import { Platform, TouchableOpacity } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { THEME_CONFIG } from '../../config/constants';

export default function AuthScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const { login, register } = useAuth();
  const toast = useToast();

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin) {
      if (!formData.name) {
        newErrors.name = 'Name is required';
      } else if (formData.name.length < 2) {
        newErrors.name = 'Name must be at least 2 characters';
      }

      if (!formData.phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone)) {
        newErrors.phone = 'Please enter a valid phone number';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      let result;
      if (isLogin) {
        result = await login({
          email: formData.email,
          password: formData.password,
        });
      } else {
        result = await register({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        });
      }

      if (result.success) {
        toast.show({
          title: isLogin ? 'Welcome back!' : 'Account created successfully!',
          status: 'success',
          duration: 3000,
        });
        navigation.replace('Home');
      } else {
        toast.show({
          title: 'Error',
          description: result.error,
          status: 'error',
          duration: 5000,
        });
      }
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <Center flex={1} px={4} bg={THEME_CONFIG.backgroundColor}>
          <Box safeArea w="100%" maxW="400">
            <VStack space={6}>
              <VStack space={2} alignItems="center">
                <Text fontSize="3xl" fontWeight="bold" color={THEME_CONFIG.primaryColor}>
                  PDR Shop
                </Text>
                <Text fontSize="lg" color={THEME_CONFIG.textSecondaryColor}>
                  {isLogin ? 'Welcome back!' : 'Create your account'}
                </Text>
              </VStack>

              <VStack space={4}>
                {!isLogin && (
                  <FormControl isInvalid={!!errors.name}>
                    <FormControl.Label>Full Name</FormControl.Label>
                    <Input
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChangeText={(value) => handleInputChange('name', value)}
                      autoCapitalize="words"
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                      {errors.name}
                    </FormControl.ErrorMessage>
                  </FormControl>
                )}

                <FormControl isInvalid={!!errors.email}>
                  <FormControl.Label>Email</FormControl.Label>
                  <Input
                    placeholder="Enter your email"
                    value={formData.email}
                    onChangeText={(value) => handleInputChange('email', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                  <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                    {errors.email}
                  </FormControl.ErrorMessage>
                </FormControl>

                {!isLogin && (
                  <FormControl isInvalid={!!errors.phone}>
                    <FormControl.Label>Phone Number</FormControl.Label>
                    <Input
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChangeText={(value) => handleInputChange('phone', value)}
                      keyboardType="phone-pad"
                      autoComplete="tel"
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                      {errors.phone}
                    </FormControl.ErrorMessage>
                  </FormControl>
                )}

                <FormControl isInvalid={!!errors.password}>
                  <FormControl.Label>Password</FormControl.Label>
                  <Input
                    placeholder="Enter your password"
                    value={formData.password}
                    onChangeText={(value) => handleInputChange('password', value)}
                    secureTextEntry
                    autoComplete={isLogin ? 'current-password' : 'password-new'}
                  />
                  <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                    {errors.password}
                  </FormControl.ErrorMessage>
                </FormControl>

                {!isLogin && (
                  <FormControl isInvalid={!!errors.confirmPassword}>
                    <FormControl.Label>Confirm Password</FormControl.Label>
                    <Input
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChangeText={(value) => handleInputChange('confirmPassword', value)}
                      secureTextEntry
                      autoComplete="password-new"
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                      {errors.confirmPassword}
                    </FormControl.ErrorMessage>
                  </FormControl>
                )}

                <Button
                  mt={4}
                  onPress={handleSubmit}
                  isLoading={isLoading}
                  isLoadingText={isLogin ? 'Signing in...' : 'Creating account...'}
                  bg={THEME_CONFIG.primaryColor}
                  _pressed={{ bg: `${THEME_CONFIG.primaryColor}dd` }}
                >
                  {isLogin ? 'Sign In' : 'Create Account'}
                </Button>

                <HStack justifyContent="center" space={2}>
                  <Text color={THEME_CONFIG.textSecondaryColor}>
                    {isLogin ? "Don't have an account?" : 'Already have an account?'}
                  </Text>
                  <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                    <Text color={THEME_CONFIG.primaryColor} fontWeight="bold">
                      {isLogin ? 'Sign Up' : 'Sign In'}
                    </Text>
                  </TouchableOpacity>
                </HStack>

                {isLogin && (
                  <TouchableOpacity style={{ alignSelf: 'center' }}>
                    <Text color={THEME_CONFIG.textSecondaryColor}>
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                )}
              </VStack>
            </VStack>
          </Box>
        </Center>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
