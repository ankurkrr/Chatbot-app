import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../lib/api';
import { socketService } from '../lib/socket';
import { format } from 'date-fns';

interface User {
  id: string;
  name: string;
  email: string;
  isOnline: boolean;
  lastSeen?: string;
  lastMessage?: {
    content: string;
    timestamp: string;
    isRead: boolean;
  };
}

interface UserListScreenProps {
  navigation: any;
}

const UserListScreen: React.FC<UserListScreenProps> = ({ navigation }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user: currentUser, logout } = useAuth();

  useEffect(() => {
    loadUsers();
    setupSocketListeners();

    return () => {
      // Clean up socket listeners
      socketService.removeAllListeners();
    };
  }, []);

  const setupSocketListeners = () => {
    // Listen for user online/offline status
    socketService.onUserOnline((userId) => {
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, isOnline: true } : user
      ));
    });

    socketService.onUserOffline((userId) => {
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, isOnline: false } : user
      ));
    });

    // Listen for new messages to update last message preview
    socketService.onNewMessage((message) => {
      setUsers(prev => prev.map(user => {
        if (user.id === message.senderId) {
          return {
            ...user,
            lastMessage: {
              content: message.content,
              timestamp: message.timestamp,
              isRead: false
            }
          };
        }
        return user;
      }));
    });
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers();
      
      // Filter out current user from the list
      const filteredUsers = response.users?.filter((user: User) => user.id !== currentUser?.id) || [];
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Failed to load users:', error);
      Alert.alert('Error', 'Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  }, []);

  const handleUserPress = (user: User) => {
    navigation.navigate('Chat', { 
      userId: user.id, 
      userName: user.name,
      userOnlineStatus: user.isOnline 
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  const formatLastMessage = (lastMessage: User['lastMessage']) => {
    if (!lastMessage) return 'No messages yet';
    
    const time = format(new Date(lastMessage.timestamp), 'HH:mm');
    return `${lastMessage.content} • ${time}`;
  };

  const renderUserItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => handleUserPress(item)}
    >
      <View style={styles.userAvatar}>
        <Text style={styles.userAvatarText}>
          {item.name.charAt(0).toUpperCase()}
        </Text>
        {item.isOnline && <View style={styles.onlineIndicator} />}
      </View>
      
      <View style={styles.userInfo}>
        <View style={styles.userHeader}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userStatus}>
            {item.isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
        
        <Text style={[
          styles.lastMessage,
          !item.lastMessage?.isRead && styles.unreadMessage
        ]}>
          {formatLastMessage(item.lastMessage)}
        </Text>
      </View>
      
      <View style={styles.chevron}>
        <Ionicons name="chevron-forward" size={20} color="#666" />
        {item.lastMessage && !item.lastMessage.isRead && (
          <View style={styles.unreadDot} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="people-outline" size={64} color="#666" />
      <Text style={styles.emptyStateText}>No users found</Text>
      <Text style={styles.emptyStateSubtext}>
        Pull down to refresh and check for new users
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chats</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={renderUserItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#0066cc"
            colors={['#0066cc']}
          />
        }
        ListEmptyComponent={!loading ? renderEmptyState : null}
        contentContainerStyle={users.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#202123',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  logoutButton: {
    padding: 8,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  userAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00ff00',
    borderWidth: 2,
    borderColor: '#202123',
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  userStatus: {
    fontSize: 12,
    color: '#666',
  },
  lastMessage: {
    fontSize: 14,
    color: '#aaa',
  },
  unreadMessage: {
    color: '#fff',
    fontWeight: '500',
  },
  chevron: {
    alignItems: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0066cc',
  },
  emptyContainer: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default UserListScreen;
