import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { Message as MessageType } from '../../contexts/ChatContext';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/design';
import ChatBotIcon from '../ChatBotIcon';

interface MessageProps {
  message: MessageType;
  isLoading?: boolean;
}

export const Message: React.FC<MessageProps> = ({ message, isLoading = false }) => {
  const isUser = message.sender === 'user';
  
  return (
    <View style={[styles.messageContainer, isUser ? styles.userMessage : styles.botMessage]}>
      <View style={[styles.messageContent, isUser ? styles.userMessageContent : styles.botMessageContent]}>
        {/* Avatar */}
        <View style={[styles.avatarContainer, isUser ? styles.userAvatarContainer : styles.botAvatarContainer]}>
          {isUser ? (
            <View style={styles.userAvatar}>
              <Ionicons name="person" size={16} color={Colors.foreground} />
            </View>
          ) : (
            <ChatBotIcon size={36} />
          )}
        </View>

        {/* Message content */}
        <View style={styles.messageBodyContainer}>
          {/* Sender name and timestamp */}
          <View style={[styles.messageHeader, isUser ? styles.userMessageHeader : styles.botMessageHeader]}>
            <Text style={[styles.senderName, isUser ? styles.userSenderName : styles.botSenderName]}>
              {isUser ? "You" : "Sweeny AI"}
            </Text>
            <View style={styles.timestampContainer}>
              <Ionicons name="time-outline" size={12} color="rgba(16, 185, 129, 0.7)" />
              <Text style={styles.timestampText}>
                {formatDistanceToNow(message.timestamp, { addSuffix: true })}
              </Text>
            </View>
          </View>

          {/* Message bubble */}
          <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.botBubble]}>
            {/* Bubble tail */}
            <View style={[styles.bubbleTail, isUser ? styles.userBubbleTail : styles.botBubbleTail]} />
            
            {/* Loading state for bot messages */}
            {isLoading && !isUser ? (
              <View style={styles.loadingContainer}>
                <View style={styles.typingDots}>
                  <View style={[styles.dot, styles.dot1]} />
                  <View style={[styles.dot, styles.dot2]} />
                  <View style={[styles.dot, styles.dot3]} />
                </View>
                <Text style={styles.loadingText}>AI is typing...</Text>
              </View>
            ) : (
              <View style={styles.messageTextContainer}>
                <Text style={[styles.messageText, isUser ? styles.userMessageText : styles.botMessageText]}>
                  {message.content}
                </Text>
                
                {/* Message status for user messages */}
                {isUser && (
                  <View style={styles.messageStatus}>
                    <Ionicons name="checkmark" size={12} color={Colors.textSecondary} />
                    <Text style={styles.statusText}>Sent</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Detailed timestamp */}
          <View style={[styles.detailedTimestamp, isUser ? styles.userDetailedTimestamp : styles.botDetailedTimestamp]}>
            <Text style={styles.detailedTimestampText}>
              {message.timestamp.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// Loading message component for when bot is typing
export const LoadingMessage: React.FC = () => {
  return (
    <View style={[styles.messageContainer, styles.botMessage]}>
      <View style={[styles.messageContent, styles.botMessageContent]}>
        {/* Avatar */}
        <View style={[styles.avatarContainer, styles.botAvatarContainer]}>
          <ChatBotIcon size={36} />
        </View>

        {/* Message content */}
        <View style={styles.messageBodyContainer}>
          {/* Sender name and timestamp */}
          <View style={[styles.messageHeader, styles.botMessageHeader]}>
            <Text style={[styles.senderName, styles.botSenderName]}>Sweeny AI</Text>
            <View style={styles.timestampContainer}>
              <Ionicons name="time-outline" size={12} color={Colors.textMuted} />
              <Text style={styles.timestampText}>now</Text>
            </View>
          </View>

          {/* Loading bubble */}
          <View style={[styles.messageBubble, styles.botBubble]}>
            {/* Bubble tail */}
            <View style={[styles.bubbleTail, styles.botBubbleTail]} />
            
            <View style={styles.loadingContainer}>
              <View style={styles.typingDots}>
                <View style={[styles.dot, styles.dot1]} />
                <View style={[styles.dot, styles.dot2]} />
                <View style={[styles.dot, styles.dot3]} />
              </View>
              <Text style={styles.loadingText}>AI is thinking...</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  botMessage: {
    alignItems: 'flex-start',
  },
  messageContent: {
    flexDirection: 'row',
    maxWidth: '85%',
    position: 'relative',
  },
  userMessageContent: {
    flexDirection: 'row-reverse',
  },
  botMessageContent: {
    flexDirection: 'row',
  },
  avatarContainer: {
    marginHorizontal: Spacing.sm,
  },
  userAvatarContainer: {
    marginLeft: Spacing.sm,
    marginRight: 0,
  },
  botAvatarContainer: {
    marginRight: Spacing.sm,
    marginLeft: 0,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageBodyContainer: {
    flex: 1,
    minWidth: 0,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
    paddingHorizontal: 4,
  },
  userMessageHeader: {
    flexDirection: 'row-reverse',
  },
  botMessageHeader: {
    flexDirection: 'row',
  },
  senderName: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    fontFamily: Typography.fontFamilies.primary,
  },
  userSenderName: {
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  botSenderName: {
    color: Colors.textSecondary,
    marginRight: Spacing.sm,
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestampText: {
    fontSize: Typography.fontSizes.xs,
    color: 'rgba(16, 185, 129, 0.7)',
    marginLeft: 4,
    fontFamily: Typography.fontFamilies.primary,
  },
  messageBubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 16,
    position: 'relative',
    marginVertical: 2,
  },
  userBubble: {
    backgroundColor: '#374151', // gray-700
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#1F2937', // gray-800
    borderWidth: 1,
    borderColor: '#4B5563', // gray-600
    borderBottomLeftRadius: 4,
  },
  bubbleTail: {
    position: 'absolute',
    top: 12,
    width: 12,
    height: 12,
    transform: [{ rotate: '45deg' }],
  },
  userBubbleTail: {
    right: -6,
    backgroundColor: '#374151', // gray-700
  },
  botBubbleTail: {
    left: -6,
    backgroundColor: '#1F2937', // gray-800
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#4B5563', // gray-600
  },
  messageTextContainer: {
    flex: 1,
  },
  messageText: {
    fontSize: Typography.fontSizes.sm,
    lineHeight: 22,
    fontFamily: Typography.fontFamilies.primary,
  },
  userMessageText: {
    color: Colors.foreground,
  },
  botMessageText: {
    color: '#E5E7EB', // gray-200
  },
  messageStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  statusText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontFamily: Typography.fontFamilies.primary,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingDots: {
    flexDirection: 'row',
    marginRight: Spacing.sm,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginHorizontal: 1,
  },
  dot1: {
    // Animation would be handled differently in React Native
  },
  dot2: {
    // Animation would be handled differently in React Native
  },
  dot3: {
    // Animation would be handled differently in React Native
  },
  loadingText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamilies.primary,
  },
  detailedTimestamp: {
    marginTop: 4,
    paddingHorizontal: 4,
  },
  userDetailedTimestamp: {
    alignItems: 'flex-end',
  },
  botDetailedTimestamp: {
    alignItems: 'flex-start',
  },
  detailedTimestampText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamilies.primary,
  },
});
