import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSignUpEmailPassword, useAuthenticated, useAuthenticationStatus } from '@nhost/react';
import { nhost } from '../lib/nhost.js';
import { mockAuth, MOCK_ENABLED } from '../lib/mock-auth.js';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, CommonStyles } from '../constants/design';
import ChatBotIcon from './ChatBotIcon';

const { width, height } = Dimensions.get('window');

export default function AuthScreen({ route }) {
  const navigation = useNavigation();
  const routeParams = useRoute().params;
  const mode = routeParams?.mode || route?.params?.mode || 'signin';
  
  const [isSignUp, setIsSignUp] = useState(mode === 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});

  // Processing and success states
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isAutoLogging, setIsAutoLogging] = useState(false);
  const [authError, setAuthError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const isAuthenticated = useAuthenticated();
  const { isLoading: authStatusLoading } = useAuthenticationStatus();

  const {
    signUpEmailPassword,
    isLoading: isSignUpLoading,
    error: signUpError,
  } = useSignUpEmailPassword();

  const isLoading = isSignUpLoading || isProcessing;
  const currentError = signUpError || authError;

  // Monitor authentication state for success feedback
  useEffect(() => {
    if (isAuthenticated) {
      Alert.alert('Success', 'Authentication successful!');
      // Reset any processing states when authenticated
      setIsProcessing(false);
      setIsSigningUp(false);
      setIsAutoLogging(false);

      // Navigate to main app with a short delay to ensure auth state is stable
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      }, 100);
    }
  }, [isAuthenticated, navigation]);

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isSignUp) {
      if (!firstName) {
        newErrors.firstName = 'First name is required';
      }
      if (!lastName) {
        newErrors.lastName = 'Last name is required';
      }
      if (!confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    // Dismiss keyboard
    Keyboard.dismiss();

    // Prevent submission if user is already authenticated
    if (isAuthenticated) {
      console.log('User is already authenticated, preventing form submission');
      return;
    }

    const validationResult = validateForm();

    if (!validationResult) {
      return;
    }

    setErrors({});
    setAuthError('');

    try {
      if (isSignUp) {
        // Start signup process
        setIsProcessing(true);
        setIsSigningUp(true);

        let signUpResult;

        try {
          signUpResult = await signUpEmailPassword(email, password, {
            displayName: `${firstName} ${lastName}`,
            metadata: {
              firstName,
              lastName,
            },
          });
        } catch (nhostError) {
          console.log('Nhost signup failed:', nhostError);
          // Always use mock auth when nHost fails in development
          if (MOCK_ENABLED) {
            Alert.alert('Info', 'Connection issue detected - using offline mode');

            try {
              signUpResult = await mockAuth.signUp(email, password, {
                displayName: `${firstName} ${lastName}`,
                metadata: { firstName, lastName },
              });
            } catch (mockError) {
              console.error('Mock auth also failed:', mockError);
              throw mockError;
            }
          } else {
            throw nhostError;
          }
        }

        if (signUpResult.error) {
          throw signUpResult.error;
        }

        // Account created successfully - redirect to verification
        setIsSigningUp(false);
        setIsProcessing(false);

        Alert.alert(
          'Success',
          'Account created! Please check your email for verification.',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('Verification', {
                  email: email,
                  userName: `${firstName} ${lastName}`.trim()
                });
              }
            }
          ]
        );

        return;
      } else {
        // Regular sign in
        let result;

        try {
          result = await nhost.auth.signIn({ email, password });
        } catch (nhostError) {
          console.log('Nhost signin failed:', nhostError);
          // Always use mock auth when nHost fails in development
          if (MOCK_ENABLED) {
            Alert.alert('Info', 'Connection issue detected - using offline mode');
            try {
              result = await mockAuth.signIn(email, password);
            } catch (mockError) {
              console.error('Mock auth also failed:', mockError);
              throw mockError;
            }
          } else {
            throw nhostError;
          }
        }

        if (result.error) {
          throw result.error;
        }

        if (result.session) {
          Alert.alert('Success', 'Welcome back!');
        }
      }
    } catch (error) {
      setIsProcessing(false);
      setIsSigningUp(false);
      setIsAutoLogging(false);

      // Set clear error messages
      let errorMessage = error.message || 'An error occurred';

      // Handle already signed in error
      if (error.error === 'already-signed-in' || errorMessage.includes('already signed in')) {
        console.log('User is already signed in, redirecting...');
        return;
      }

      // Nhost returns 401 Unauthorized for bad credentials
      if (errorMessage.includes('401') || errorMessage.toLowerCase().includes('unauthorized')) {
        errorMessage = 'Invalid email or password. Please check your credentials.';
      }

      setAuthError(errorMessage);
      Alert.alert('Error', errorMessage);

      // Handle network and connection errors
      const isNetworkError = (
        error.error === 'network' ||
        error.status === 0 ||
        errorMessage.includes('Network Error') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('connection') ||
        error.name === 'NetworkError'
      );

      if (isNetworkError && retryCount < 3) {
        Alert.alert(
          'Connection Failed',
          `Unable to connect. Attempt ${retryCount + 1}. Try again?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Retry',
              onPress: () => {
                setRetryCount(prev => prev + 1);
                setTimeout(() => handleSubmit(), 1000);
              }
            }
          ]
        );
      } else if (isSignUp) {
        if (errorMessage.includes('already') || errorMessage.includes('exists') || errorMessage.includes('in use')) {
          setAuthError('This email is already registered. Please sign in instead.');
          Alert.alert(
            'Email Already Registered',
            'This email is already registered.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Sign In Instead',
                onPress: () => {
                  setIsSignUp(false);
                  setErrors({});
                  setAuthError('');
                  setConfirmPassword('');
                  setFirstName('');
                  setLastName('');
                  navigation.setParams({ mode: 'signin' });
                }
              }
            ]
          );
        } else if (errorMessage.includes('weak')) {
          setErrors({ password: 'Password is too weak. Please choose a stronger password.' });
          Alert.alert('Weak Password', 'Password is too weak. Please choose a stronger password.');
        }
      }
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setErrors({});
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFirstName('');
    setLastName('');
    setIsProcessing(false);
    setIsSigningUp(false);
    setIsAutoLogging(false);
    setAuthError('');
    setSignupSuccess(false);
    setSuccessMessage('');
    setRetryCount(0);
    
    // Update navigation params
    navigation.setParams({ mode: !isSignUp ? 'signup' : 'signin' });
  };

  const renderInput = (
    placeholder,
    value,
    onChangeText,
    error,
    secureTextEntry = false,
    keyboardType = 'default',
    showPasswordToggle = false
  ) => (
    <View style={styles.inputContainer}>
      <View style={[styles.inputWrapper, error ? styles.inputError : null]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize="none"
          editable={!isLoading}
        />
        {showPasswordToggle && (
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => {
              if (placeholder.includes('Confirm')) {
                setShowConfirmPassword(!showConfirmPassword);
              } else {
                setShowPassword(!showPassword);
              }
            }}
          >
            <Ionicons
              name={secureTextEntry ? 'eye-off' : 'eye'}
              size={20}
              color={Colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo and Title */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <ChatBotIcon style={styles.logo} color={Colors.primary} />
          </View>
          <Text style={styles.title}>
            {isSignUp
              ? 'Create your account to get started'
              : signupSuccess
              ? 'Welcome! Sign in to your new account'
              : 'Sign in to your account'
            }
          </Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Error Alert */}
          {authError && (
            <View style={styles.errorAlert}>
              <Text style={styles.errorAlertText}>{authError}</Text>
            </View>
          )}

          {/* Success Alert */}
          {isAuthenticated && (
            <View style={styles.successAlert}>
              <Text style={styles.successAlertText}>
                Authentication successful! Redirecting to dashboard...
              </Text>
            </View>
          )}

          {/* Loading States */}
          {isSigningUp && (
            <View style={styles.infoAlert}>
              <ActivityIndicator size="small" color={Colors.info} style={styles.alertIcon} />
              <Text style={styles.infoAlertText}>Creating your account...</Text>
            </View>
          )}

          {isAutoLogging && (
            <View style={styles.infoAlert}>
              <ActivityIndicator size="small" color={Colors.info} style={styles.alertIcon} />
              <Text style={styles.infoAlertText}>Account created! Signing you in...</Text>
            </View>
          )}

          {/* Success Message */}
          {signupSuccess && !isSignUp && (
            <View style={styles.successAlert}>
              <Text style={styles.successAlertText}>
                {successMessage || 'Account created! Please sign in below to access your account.'}
              </Text>
            </View>
          )}

          {/* Name Fields for Sign Up */}
          {isSignUp && (
            <View style={styles.nameRow}>
              <View style={[styles.nameInput, { marginRight: Spacing.sm }]}>
                <Text style={styles.label}>First Name</Text>
                {renderInput(
                  'First name',
                  firstName,
                  (text) => {
                    setFirstName(text);
                    setErrors(prev => ({ ...prev, firstName: '' }));
                  },
                  errors.firstName
                )}
              </View>
              <View style={styles.nameInput}>
                <Text style={styles.label}>Last Name</Text>
                {renderInput(
                  'Last name',
                  lastName,
                  (text) => {
                    setLastName(text);
                    setErrors(prev => ({ ...prev, lastName: '' }));
                  },
                  errors.lastName
                )}
              </View>
            </View>
          )}

          {/* Email Field */}
          <View>
            <Text style={styles.label}>Email Address</Text>
            {renderInput(
              'Enter your email',
              email,
              (text) => {
                setEmail(text);
                setAuthError('');
                setErrors(prev => ({ ...prev, email: '' }));
              },
              errors.email,
              false,
              'email-address'
            )}
          </View>

          {/* Password Field */}
          <View>
            <Text style={styles.label}>Password</Text>
            {renderInput(
              isSignUp ? 'Create a password' : 'Enter your password',
              password,
              (text) => {
                setPassword(text);
                setAuthError('');
                setErrors(prev => ({ ...prev, password: '' }));
              },
              errors.password,
              !showPassword,
              'default',
              true
            )}
          </View>

          {/* Confirm Password Field for Sign Up */}
          {isSignUp && (
            <View>
              <Text style={styles.label}>Confirm Password</Text>
              {renderInput(
                'Confirm your password',
                confirmPassword,
                (text) => {
                  setConfirmPassword(text);
                  setErrors(prev => ({ ...prev, confirmPassword: '' }));
                },
                errors.confirmPassword,
                !showConfirmPassword,
                'default',
                true
              )}
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, (isLoading || isAuthenticated) && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading || isAuthenticated}
          >
            {isLoading ? (
              <View style={styles.buttonContent}>
                <ActivityIndicator size="small" color={Colors.primaryForeground} style={styles.buttonLoader} />
                <Text style={styles.submitButtonText}>
                  {isSigningUp ? 'Creating account...' :
                   isAutoLogging ? 'Signing you in...' :
                   isProcessing ? 'Processing...' :
                   isSignUp ? 'Creating account...' :
                   'Signing in...'}
                </Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>
                {isSignUp ? 'Create Account' : 'Sign In'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Toggle Mode Link */}
          <View style={styles.toggleContainer}>
            <Text style={styles.toggleText}>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            </Text>
            <TouchableOpacity onPress={toggleMode} disabled={isLoading}>
              <Text style={styles.toggleLink}>
                {isSignUp ? 'Sign in' : 'Sign up'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  logo: {
    width: 60,
    height: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.foreground,
    textAlign: 'center',
    letterSpacing: 0.5,
    lineHeight: 32,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  formContainer: {
    backgroundColor: '#000000',
    borderRadius: 20,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  errorAlert: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorAlertText: {
    color: '#FCA5A5',
    fontSize: Typography.fontSizes.sm,
    fontFamily: Typography.fontFamilies.primary,
  },
  successAlert: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  successAlertText: {
    color: '#6EE7B7',
    fontSize: Typography.fontSizes.sm,
    fontFamily: Typography.fontFamilies.primary,
  },
  infoAlert: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoAlertText: {
    color: '#93C5FD',
    fontSize: Typography.fontSizes.sm,
    fontFamily: Typography.fontFamilies.primary,
  },
  alertIcon: {
    marginRight: Spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  nameInput: {
    flex: 1,
  },
  label: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.foreground,
    marginBottom: Spacing.sm,
    letterSpacing: 0.2,
  },
  inputContainer: {
    marginBottom: Spacing.md,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
  },
  inputError: {
    borderColor: Colors.destructive,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.md,
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: Typography.fontWeights.medium,
  },
  passwordToggle: {
    padding: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.fontSizes.xs,
    color: '#F87171',
    marginTop: 4,
    fontFamily: Typography.fontFamilies.primary,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLoader: {
    marginRight: Spacing.sm,
  },
  submitButtonText: {
    color: Colors.primaryForeground,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    textAlign: 'center',
    fontFamily: Typography.fontFamilies.primary,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    opacity: 0.7,
    fontWeight: Typography.fontWeights.medium,
    fontFamily: Typography.fontFamilies.primary,
  },
  toggleLink: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    fontWeight: Typography.fontWeights.semibold,
    fontFamily: Typography.fontFamilies.primary,
  },
});
