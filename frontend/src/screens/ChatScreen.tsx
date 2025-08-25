import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { messagesAPI } from '../lib/api';
import { socketService } from '../lib/socket';
import { format } from 'date-fns';

interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  conversationId: string;
  timestamp: string;
  isRead: boolean;
  deliveryStatus: 'sending' | 'delivered' | 'read';
}

interface ChatScreenProps {
  navigation: any;
  route: {
    params: {
      userId: string;
      userName: string;
      userOnlineStatus: boolean;
    };
  };
}

const ChatScreen: React.FC<ChatScreenProps> = ({ navigation, route }) => {
  const { userId, userName, userOnlineStatus } = route.params;
  const { user: currentUser } = useAuth();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(userOnlineStatus);
  
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const conversationId = [currentUser?.id, userId].sort().join('-');

  useEffect(() => {
    loadMessages();
    setupSocketListeners();

    // Set up header
    navigation.setOptions({
      headerTitle: () => (
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>{userName}</Text>
          <Text style={styles.headerStatus}>
            {otherUserTyping ? 'typing...' : isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      ),
      headerStyle: {
        backgroundColor: '#2d2d30',
      },
      headerTintColor: '#fff',
    });

    return () => {
      // Clean up
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socketService.offNewMessage();
    };
  }, [userName, isOnline, otherUserTyping]);

  const setupSocketListeners = () => {
    // Listen for new messages
    socketService.onNewMessage((message) => {
      if (
        message.conversationId === conversationId ||
        (message.senderId === userId && message.receiverId === currentUser?.id) ||
        (message.senderId === currentUser?.id && message.receiverId === userId)
      ) {
        setMessages(prev => [...prev, {
          ...message,
          deliveryStatus: message.senderId === currentUser?.id ? 'delivered' : 'read'
        }]);
        
        // Mark message as read if it's from the other user
        if (message.senderId === userId) {
          socketService.markMessageAsRead(message.id, conversationId);
        }
      }
    });

    // Listen for typing indicators
    socketService.onTypingStart((data) => {
      if (data.userId === userId && data.conversationId === conversationId) {
        setOtherUserTyping(true);
      }
    });

    socketService.onTypingStop((data) => {
      if (data.userId === userId && data.conversationId === conversationId) {
        setOtherUserTyping(false);
      }
    });

    // Listen for message read receipts
    socketService.onMessageRead((data) => {
      if (data.userId === userId) {
        setMessages(prev => prev.map(msg => 
          msg.id === data.messageId 
            ? { ...msg, deliveryStatus: 'read', isRead: true }
            : msg
        ));
      }
    });

    // Listen for user online/offline status
    socketService.onUserOnline((onlineUserId) => {
      if (onlineUserId === userId) {
        setIsOnline(true);
      }
    });

    socketService.onUserOffline((offlineUserId) => {
      if (offlineUserId === userId) {
        setIsOnline(false);
      }
    });
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await messagesAPI.getConversationMessages(conversationId);
      setMessages(response.messages || []);
    } catch (error) {
      console.error('Failed to load messages:', error);
      Alert.alert('Error', 'Failed to load messages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const messageContent = newMessage.trim();
    setNewMessage('');

    // Stop typing indicator
    if (isTyping) {
      socketService.stopTyping(conversationId, userId);
      setIsTyping(false);
    }

    // Create temporary message for immediate UI update
    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      content: messageContent,
      senderId: currentUser?.id || '',
      receiverId: userId,
      conversationId,
      timestamp: new Date().toISOString(),
      isRead: false,
      deliveryStatus: 'sending'
    };

    setMessages(prev => [...prev, tempMessage]);

    // Send message via socket
    socketService.sendMessage({
      conversationId,
      content: messageContent,
      receiverId: userId
    });
  };

  const handleTextChange = (text: string) => {
    setNewMessage(text);

    // Handle typing indicators
    if (text.length > 0 && !isTyping) {
      setIsTyping(true);
      socketService.startTyping(conversationId, userId);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        socketService.stopTyping(conversationId, userId);
      }
    }, 1000);
  };

  const formatMessageTime = (timestamp: string) => {
    return format(new Date(timestamp), 'HH:mm');
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.senderId === currentUser?.id;
    
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer
      ]}>
        <View style={[
          styles.messageBubble,
          isMyMessage ? styles.myMessageBubble : styles.otherMessageBubble
        ]}>
          <Text style={[
            styles.messageText,
            isMyMessage ? styles.myMessageText : styles.otherMessageText
          ]}>
            {item.content}
          </Text>
          
          <View style={styles.messageFooter}>
            <Text style={[
              styles.messageTime,
              isMyMessage ? styles.myMessageTime : styles.otherMessageTime
            ]}>
              {formatMessageTime(item.timestamp)}
            </Text>
            
            {isMyMessage && (
              <View style={styles.messageStatus}>
                {item.deliveryStatus === 'sending' && (
                  <Ionicons name="time-outline" size={12} color="#aaa" />
                )}
                {item.deliveryStatus === 'delivered' && (
                  <Ionicons name="checkmark" size={12} color="#aaa" />
                )}
                {item.deliveryStatus === 'read' && (
                  <Ionicons name="checkmark-done" size={12} color="#0066cc" />
                )}
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (!otherUserTyping) return null;
    
    return (
      <View style={styles.typingContainer}>
        <View style={styles.typingBubble}>
          <Text style={styles.typingText}>typing...</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          onLayout={() => flatListRef.current?.scrollToEnd()}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={renderTypingIndicator}
          contentContainerStyle={styles.messagesList}
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={newMessage}
            onChangeText={handleTextChange}
            placeholder="Type a message..."
            placeholderTextColor="#666"
            multiline
            maxLength={1000}
          />
          
          <TouchableOpacity
            style={[
              styles.sendButton,
              !newMessage.trim() && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            disabled={!newMessage.trim()}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={newMessage.trim() ? '#fff' : '#666'} 
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#202123',
  },
  headerContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  headerStatus: {
    fontSize: 12,
    color: '#aaa',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  messageContainer: {
    marginVertical: 2,
  },
  myMessageContainer: {
    alignItems: 'flex-end',
  },
  otherMessageContainer: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
  },
  myMessageBubble: {
    backgroundColor: '#0066cc',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#2d2d30',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  otherMessageText: {
    color: '#fff',
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  messageTime: {
    fontSize: 11,
  },
  myMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  otherMessageTime: {
    color: '#aaa',
  },
  messageStatus: {
    marginLeft: 4,
  },
  typingContainer: {
    alignItems: 'flex-start',
    marginVertical: 4,
  },
  typingBubble: {
    backgroundColor: '#2d2d30',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
  },
  typingText: {
    color: '#aaa',
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
    backgroundColor: '#202123',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#2d2d30',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    color: '#fff',
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#0066cc',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#333',
  },
});

export default ChatScreen;
