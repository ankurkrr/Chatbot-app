import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Platform,
  ActivityIndicator,
  Text,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChat } from '../../contexts/ChatContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Layout } from '../../constants/design';

interface ChatInputProps {
  isKeyboardOpen?: boolean;
  isMobile?: boolean;
  isMobileSidebarOpen?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  isKeyboardOpen = false, 
  isMobile = true, 
  isMobileSidebarOpen = false 
}) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const textInputRef = useRef<TextInput>(null);
  const { sendMessage, activeChat } = useChat();
  const insets = useSafeAreaInsets();

  const handleSubmit = async () => {
    if (message.trim() && !isSending) {
      setIsSending(true);

      try {
        // Send message (this will create new chat if needed)
        await sendMessage(message.trim());
        setMessage('');
        
        // Dismiss keyboard after sending
        Keyboard.dismiss();
      } catch (error) {
        console.error('Failed to send message:', error);
      } finally {
        setIsSending(false);
      }
    }
  };

  // Auto-focus only when user explicitly starts a new chat, not when switching chats
  useEffect(() => {
    if (!isSending && !activeChat && !isMobile && textInputRef.current) {
      // Only focus when there's no active chat (new chat/dashboard mode) and not on mobile
      const focusInput = () => {
        if (textInputRef.current) {
          textInputRef.current.focus();
        }
      };

      // Use a small delay to ensure component is ready
      const timeoutId = setTimeout(focusInput, 150);

      return () => clearTimeout(timeoutId);
    }
  }, [activeChat, isSending, isMobile]);

  const isDisabled = !message.trim() || isSending;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[
        styles.container,
        {
          paddingBottom: Math.max(Spacing.md, insets.bottom),
          zIndex: isMobileSidebarOpen ? 50 : 1000,
        }
      ]}
    >
      <View style={styles.content}>
        <View style={styles.inputContainer}>
          {/* Attach Button */}
          <TouchableOpacity
            style={styles.attachButton}
            disabled={isSending}
            onPress={() => {
              // Handle file attachment
              console.log('Attach file pressed');
            }}
          >
            <Ionicons 
              name="attach" 
              size={20} 
              color={isSending ? Colors.textMuted : Colors.foreground} 
            />
          </TouchableOpacity>

          {/* Text Input */}
          <TextInput
            ref={textInputRef}
            style={[styles.textInput, isSending && styles.textInputDisabled]}
            value={message}
            onChangeText={setMessage}
            placeholder="Message Sweeny"
            placeholderTextColor={Colors.textMuted}
            editable={!isSending}
            multiline
            maxLength={4000}
            returnKeyType="send"
            onSubmitEditing={handleSubmit}
            blurOnSubmit={false}
            autoCapitalize="sentences"
            autoCorrect={true}
            spellCheck={true}
            textAlignVertical="center"
          />
          
          {/* Send Button */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              {
                backgroundColor: isDisabled ? '#565869' : Colors.foreground,
              }
            ]}
            disabled={isDisabled}
            onPress={handleSubmit}
          >
            {isSending ? (
              <ActivityIndicator size="small" color={Colors.background} />
            ) : (
              <Ionicons 
                name="send" 
                size={16} 
                color={isDisabled ? Colors.textMuted : Colors.background} 
              />
            )}
          </TouchableOpacity>
        </View>
        
        {/* Footer Text */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Sweeny can make mistakes. Check important info.
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.white10,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  content: {
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.input,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.white10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    minHeight: 48,
  },
  attachButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
    borderRadius: 16,
  },
  textInput: {
    flex: 1,
    fontSize: Typography.fontSizes.base,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
    lineHeight: 24,
    maxHeight: 120,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    textAlignVertical: 'center',
  },
  textInputDisabled: {
    opacity: 0.5,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.sm,
  },
  footer: {
    alignItems: 'center',
    marginTop: 4,
  },
  footerText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamilies.primary,
  },
});
