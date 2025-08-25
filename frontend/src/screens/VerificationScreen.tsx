import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, CommonStyles } from '../constants/design';
import ChatBotIcon from '../components/ChatBotIcon';

export default function VerificationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  
  // Get email from route params (passed from signup)
  const userEmail = route.params?.email || '';
  const userName = route.params?.userName || '';

  // Redirect to signin if no email provided
  useEffect(() => {
    if (!userEmail) {
      Alert.alert(
        'Error',
        'No email provided. Redirecting to sign in...',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('SignIn')
          }
        ]
      );
    }
  }, [userEmail, navigation]);

  const handleResendVerification = async () => {
    if (!userEmail) return;
    
    setIsResending(true);
    try {
      // Here you would call your resend verification API
      // For now, we'll simulate the action
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setResendSuccess(true);
      Alert.alert('Success', 'Verification email resent successfully!');
      
      // Reset success state after 5 seconds
      setTimeout(() => setResendSuccess(false), 5000);
    } catch (error) {
      Alert.alert('Error', 'Failed to resend verification email. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToSignIn = () => {
    navigation.navigate('SignIn');
  };

  if (!userEmail) {
    return null; // Will redirect via useEffect
  }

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
            <ChatBotIcon size={60} color={Colors.primary} />
          </View>
          <Text style={styles.title}>Check Your Email</Text>
        </View>

        {/* Verification Card */}
        <View style={styles.cardContainer}>
          {/* Success Alert */}
          <View style={styles.successAlert}>
            <View style={styles.alertContent}>
              <Ionicons name="checkmark-circle" size={16} color="#6EE7B7" style={styles.alertIcon} />
              <View style={styles.alertTextContainer}>
                <Text style={styles.successAlertTitle}>Account created successfully!</Text>
                {userName && <Text style={styles.successAlertSubtext}>Welcome, {userName}!</Text>}
              </View>
            </View>
          </View>

          {/* Email verification instructions */}
          <View style={styles.contentContainer}>
            <View style={styles.emailIconContainer}>
              <View style={styles.emailIconWrapper}>
                <Ionicons name="mail" size={32} color={Colors.primary} />
              </View>
            </View>

            <View style={styles.instructionsContainer}>
              <Text style={styles.instructionTitle}>
                We've sent a verification email to:
              </Text>
              <View style={styles.emailContainer}>
                <Text style={styles.emailText}>{userEmail}</Text>
              </View>
            </View>

            <View style={styles.detailsContainer}>
              <Text style={styles.instructionText}>
                Please check your email and click the verification link to activate your account and complete the setup.
              </Text>
              
              <Text style={styles.spamText}>
                Don't see the email? Check your spam/junk folder.
              </Text>
            </View>

            {/* Resend verification button */}
            <View style={styles.actionContainer}>
              {resendSuccess && (
                <View style={styles.infoAlert}>
                  <Ionicons name="checkmark-circle" size={16} color="#93C5FD" style={styles.alertIcon} />
                  <Text style={styles.infoAlertText}>Verification email sent again!</Text>
                </View>
              )}
              
              <TouchableOpacity
                style={[
                  styles.resendButton,
                  (isResending || resendSuccess) && styles.resendButtonDisabled,
                  resendSuccess && styles.resendButtonSuccess
                ]}
                onPress={handleResendVerification}
                disabled={isResending || resendSuccess}
              >
                <View style={styles.buttonContent}>
                  {isResending ? (
                    <>
                      <ActivityIndicator size="small" color={Colors.primaryForeground} style={styles.buttonIcon} />
                      <Text style={styles.resendButtonText}>Resending...</Text>
                    </>
                  ) : resendSuccess ? (
                    <>
                      <Ionicons name="checkmark-circle" size={16} color={Colors.primaryForeground} style={styles.buttonIcon} />
                      <Text style={styles.resendButtonText}>Email Sent!</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="refresh" size={16} color={Colors.primaryForeground} style={styles.buttonIcon} />
                      <Text style={styles.resendButtonText}>Resend Verification Email</Text>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            </View>

            {/* Back to sign in */}
            <View style={styles.separatorContainer}>
              <View style={styles.separator} />
            </View>

            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackToSignIn}
            >
              <Text style={styles.backButtonText}>Back to Sign In</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.foreground} style={styles.backButtonIcon} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Additional info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Having trouble? Contact our support team for assistance.
          </Text>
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.foreground,
    textAlign: 'center',
    letterSpacing: 0.5,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  cardContainer: {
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
  successAlert: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  alertIcon: {
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  alertTextContainer: {
    flex: 1,
  },
  successAlertTitle: {
    color: '#6EE7B7',
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    fontFamily: Typography.fontFamilies.primary,
  },
  successAlertSubtext: {
    color: '#6EE7B7',
    fontSize: Typography.fontSizes.sm,
    fontFamily: Typography.fontFamilies.primary,
    marginTop: 2,
  },
  contentContainer: {
    alignItems: 'center',
  },
  emailIconContainer: {
    marginBottom: Spacing.md,
  },
  emailIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionsContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  instructionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.foreground,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  emailContainer: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  emailText: {
    color: Colors.primary,
    fontSize: Typography.fontSizes.sm,
    fontFamily: 'Courier',
    textAlign: 'center',
  },
  detailsContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  instructionText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  spamText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  actionContainer: {
    width: '100%',
    marginBottom: Spacing.lg,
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
  resendButton: {
    backgroundColor: '#6B46C1',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    width: '100%',
  },
  resendButtonDisabled: {
    opacity: 0.7,
  },
  resendButtonSuccess: {
    backgroundColor: Colors.success,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    marginRight: Spacing.sm,
  },
  resendButtonText: {
    color: Colors.primaryForeground,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    textAlign: 'center',
    fontFamily: Typography.fontFamilies.primary,
  },
  separatorContainer: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    width: '100%',
  },
  backButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: Colors.foreground,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    fontFamily: Typography.fontFamilies.primary,
  },
  backButtonIcon: {
    marginLeft: Spacing.sm,
  },
  footer: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.fontSizes.xs,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: Typography.fontFamilies.primary,
  },
});
