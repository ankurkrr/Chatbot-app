import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useChat } from '../../contexts/ChatContext';
import { Message, LoadingMessage } from './Message';
import { ChatInput } from './ChatInput';
import { TypingAnimation } from './TypingAnimation';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Layout } from '../../constants/design';
import ChatBotIcon from '../ChatBotIcon';

const { width, height } = Dimensions.get('window');

interface ChatWindowProps {
  onMobileMenuToggle: () => void;
  onSidebarToggle: () => void;
  isSidebarOpen: boolean;
  isMobile: boolean;
  isMobileSidebarOpen?: boolean;
  isKeyboardOpen: boolean;
  closeKeyboard: () => void;
  forceCloseKeyboard: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  onMobileMenuToggle,
  onSidebarToggle,
  isSidebarOpen,
  isMobile,
  isMobileSidebarOpen = false,
  isKeyboardOpen,
  closeKeyboard,
  forceCloseKeyboard
}) => {
  const navigation = useNavigation();
  const { activeChat, isTyping } = useChat();
  const scrollViewRef = useRef<ScrollView>(null);

  const scrollToBottom = useCallback((animated = true) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated });
    }
  }, []);

  // Auto-scroll on new messages or typing
  useEffect(() => {
    scrollToBottom();
  }, [activeChat?.messages, isTyping, scrollToBottom]);

  // Auto-scroll when switching chats
  useEffect(() => {
    if (activeChat) {
      // Force immediate scroll when switching chats
      setTimeout(() => scrollToBottom(false), 100);
    }
  }, [activeChat?.id, scrollToBottom]);

  if (!activeChat) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => {
              forceCloseKeyboard();
              onMobileMenuToggle();
            }}
          >
            <Ionicons name="menu" size={24} color={Colors.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sweeny</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Typing Animation Screen */}
        <View style={styles.content}>
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <TypingAnimation isMobile={isMobile} />
          </ScrollView>
        </View>

        {/* Input Area */}
        <ChatInput 
          isKeyboardOpen={isKeyboardOpen} 
          isMobile={isMobile} 
          isMobileSidebarOpen={isMobileSidebarOpen} 
        />
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => {
            forceCloseKeyboard();
            onMobileMenuToggle();
          }}
        >
          <Ionicons name="menu" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">
          {activeChat.title}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Messages */}
      <View style={styles.content}>
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.messagesContainer}>
            {activeChat?.messages.map((message) => (
              <Message key={message.id} message={message} />
            ))}
            {isTyping && <LoadingMessage />}
          </View>
        </ScrollView>
      </View>

      {/* Input Area */}
      <ChatInput 
        isKeyboardOpen={isKeyboardOpen} 
        isMobile={isMobile} 
        isMobileSidebarOpen={isMobileSidebarOpen} 
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.white10,
    backgroundColor: Colors.background,
    minHeight: 60,
  },
  menuButton: {
    padding: Spacing.sm,
    borderRadius: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.foreground,
    textAlign: 'center',
    marginHorizontal: Spacing.md,
    fontFamily: 'System', // Equivalent to Playfair Display
  },
  headerSpacer: {
    width: 40, // Same width as menu button
  },
  content: {
    flex: 1,
    minHeight: 0,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  messagesContainer: {
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.lg,
  },
});
