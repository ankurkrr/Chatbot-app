import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { useSignOut, useUserData } from '@nhost/react';
import { useMockAuth } from '../../lib/mock-auth-provider';
import { MOCK_ENABLED } from '../../lib/mock-auth';
import { useChat } from '../../contexts/ChatContext';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { Colors, Typography, Spacing, BorderRadius, Layout } from '../../constants/design';

export const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const { chats, activeChat, createNewChat, setActiveChat, clearActiveChat, deleteChat, renameChat } = useChat();
  const { signOut } = useSignOut();
  const user = useUserData();
  const mockAuth = useMockAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [selectedChats, setSelectedChats] = useState<Set<string>>(new Set());
  const [isSelectAllMode, setIsSelectAllMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<{ id: string; title: string } | null>(null);

  // Get user from either mock auth or nhost
  const currentUser = mockAuth.isAuthenticated ? mockAuth.user : user;

  const filteredChats = chats.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            if (MOCK_ENABLED && mockAuth.isAuthenticated) {
              mockAuth.signOut();
            } else {
              signOut();
            }
            props.navigation.closeDrawer();
          }
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Confirmation',
              'This will permanently delete all your data and sign you out. Are you absolutely sure?',
              [
                { text: 'Go Back', style: 'cancel' },
                {
                  text: 'Delete Account',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      // Delete all user chats first
                      const deletePromises = chats.map(chat => deleteChat(chat.id));
                      await Promise.all(deletePromises);

                      // Sign out the user
                      if (MOCK_ENABLED && mockAuth.isAuthenticated) {
                        mockAuth.signOut();
                      } else {
                        signOut();
                      }

                      Alert.alert('Success', 'Account deletion completed. You have been signed out.');
                    } catch (error) {
                      console.error('Error during account deletion:', error);
                      Alert.alert('Error', 'There was an error deleting your account. Please try again or contact support.');
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const handleSelectAll = () => {
    if (chats.length === 0) {
      Alert.alert('No Chats', 'No chats to select.');
      return;
    }

    setIsSelectAllMode(true);
    if (selectedChats.size === chats.length) {
      // Deselect all
      setSelectedChats(new Set());
      setIsSelectAllMode(false);
    } else {
      // Select all
      setSelectedChats(new Set(chats.map(chat => chat.id)));
    }
  };

  const toggleChatSelection = (chatId: string) => {
    setSelectedChats(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chatId)) {
        newSet.delete(chatId);
      } else {
        newSet.add(chatId);
      }

      // If no chats are selected, exit select mode
      if (newSet.size === 0) {
        setIsSelectAllMode(false);
      }

      return newSet;
    });
  };

  const deleteSelectedChats = () => {
    if (selectedChats.size === 0) return;

    Alert.alert(
      'Delete Selected Chats',
      `Are you sure you want to delete ${selectedChats.size} selected chat${selectedChats.size === 1 ? '' : 's'}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              const deletePromises = Array.from(selectedChats).map(chatId => deleteChat(chatId));
              await Promise.all(deletePromises);
              setSelectedChats(new Set());
              setIsSelectAllMode(false);
            } catch (error) {
              console.error('Failed to delete some chats:', error);
              Alert.alert('Error', 'Failed to delete some chats. Please try again.');
            }
          }
        }
      ]
    );
  };

  const startEditing = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId);
    setEditingTitle(currentTitle);
  };

  const handleRenameSubmit = async (chatId: string) => {
    if (editingTitle.trim() && editingTitle.trim() !== chats.find(c => c.id === chatId)?.title) {
      try {
        await renameChat(chatId, editingTitle.trim());
      } catch (error) {
        Alert.alert('Error', 'Failed to rename chat. Please try again.');
      }
    }
    setEditingChatId(null);
    setEditingTitle('');
  };

  const cancelEditing = () => {
    setEditingChatId(null);
    setEditingTitle('');
  };

  const showChatOptions = (chat: any) => {
    Alert.alert(
      chat.title,
      'Choose an action',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Rename',
          onPress: () => startEditing(chat.id, chat.title)
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setChatToDelete({ id: chat.id, title: chat.title });
            setShowDeleteModal(true);
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={props.navigation.closeDrawer}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color={Colors.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sweeny</Text>
        </View>

        {/* New Chat Button / Batch Actions */}
        <View style={styles.actionContainer}>
          {isSelectAllMode && selectedChats.size > 0 ? (
            <View style={styles.batchActions}>
              <TouchableOpacity
                onPress={deleteSelectedChats}
                style={styles.deleteButton}
              >
                <Ionicons name="trash" size={16} color={Colors.foreground} />
                <Text style={styles.deleteButtonText}>Delete ({selectedChats.size})</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setSelectedChats(new Set());
                  setIsSelectAllMode(false);
                }}
                style={styles.cancelButton}
              >
                <Ionicons name="close" size={16} color={Colors.foreground} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={async () => {
                clearActiveChat();
                props.navigation.closeDrawer();
              }}
              style={styles.newChatButton}
            >
              <Ionicons name="add" size={18} color={Colors.foreground} />
              <Text style={styles.newChatButtonText}>New Chat</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={16} color={Colors.textMuted} style={styles.searchIcon} />
            <TextInput
              placeholder="Search chats"
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
            {searchQuery && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearSearchButton}
              >
                <Ionicons name="close" size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Chat List */}
      <ScrollView style={styles.chatList} showsVerticalScrollIndicator={false}>
        {filteredChats.length === 0 ? (
          <View style={styles.emptyChatList}>
            {searchQuery ? (
              <Text style={styles.emptyText}>No chats found</Text>
            ) : (
              <Text style={styles.emptyText}>No conversations yet</Text>
            )}
          </View>
        ) : (
          filteredChats.map((chat) => (
            <TouchableOpacity
              key={chat.id}
              style={[
                styles.chatItem,
                selectedChats.has(chat.id) && isSelectAllMode && styles.selectedChatItem,
                activeChat?.id === chat.id && styles.activeChatItem
              ]}
              onPress={async () => {
                if (isSelectAllMode) {
                  toggleChatSelection(chat.id);
                } else {
                  await setActiveChat(chat.id);
                  props.navigation.closeDrawer();
                }
              }}
              onLongPress={() => {
                if (isSelectAllMode) {
                  toggleChatSelection(chat.id);
                } else {
                  showChatOptions(chat);
                }
              }}
            >
              {editingChatId === chat.id ? (
                <View style={styles.editingContainer}>
                  <TextInput
                    value={editingTitle}
                    onChangeText={setEditingTitle}
                    onSubmitEditing={() => handleRenameSubmit(chat.id)}
                    onBlur={() => handleRenameSubmit(chat.id)}
                    style={styles.editInput}
                    autoFocus
                  />
                </View>
              ) : (
                <View style={styles.chatContent}>
                  <View style={styles.chatInfo}>
                    <Text style={styles.chatTitle} numberOfLines={1} ellipsizeMode="tail">
                      {chat.title}
                    </Text>
                    {chat.lastMessage && (
                      <Text style={styles.chatTimestamp}>
                        {formatDistanceToNow(chat.lastMessage, { addSuffix: true })}
                      </Text>
                    )}
                  </View>
                  <View style={styles.chatActions}>
                    {isSelectAllMode ? (
                      <View style={[styles.checkbox, selectedChats.has(chat.id) && styles.checkboxSelected]}>
                        {selectedChats.has(chat.id) && (
                          <Ionicons name="checkmark" size={12} color={Colors.foreground} />
                        )}
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => showChatOptions(chat)}
                        style={styles.menuButton}
                      >
                        <Ionicons name="ellipsis-vertical" size={16} color={Colors.textMuted} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* User Profile */}
      <View style={styles.profileContainer}>
        <View style={styles.separator} />
        
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              'Profile Menu',
              'Choose an action',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Select All Chats', onPress: handleSelectAll },
                { text: 'Delete Account', style: 'destructive', onPress: handleDeleteAccount },
                { text: 'Sign Out', style: 'destructive', onPress: handleSignOut }
              ]
            );
          }}
          style={styles.profileButton}
        >
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>
              {currentUser?.displayName?.charAt(0)?.toUpperCase() ||
               currentUser?.email?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={1}>
              {currentUser?.displayName || 'User'}
            </Text>
            {currentUser?.email && (
              <Text style={styles.profileEmail} numberOfLines={1}>
                {currentUser.email}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete Chat</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete "{chatToDelete?.title}"? This action cannot be undone.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowDeleteModal(false)}
                style={[styles.modalButton, styles.modalCancelButton]}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  if (chatToDelete) {
                    try {
                      await deleteChat(chatToDelete.id);
                      setShowDeleteModal(false);
                      setChatToDelete(null);
                    } catch (error) {
                      Alert.alert('Error', 'Failed to delete chat. Please try again.');
                    }
                  }
                }}
                style={[styles.modalButton, styles.modalDeleteButton]}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.white10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  closeButton: {
    padding: Spacing.sm,
    marginRight: Spacing.sm,
  },
  headerTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.foreground,
    fontFamily: 'System', // Equivalent to Playfair Display
  },
  actionContainer: {
    marginBottom: Spacing.md,
  },
  batchActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.destructive,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
  },
  deleteButtonText: {
    color: Colors.foreground,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    marginLeft: Spacing.xs,
    fontFamily: Typography.fontFamilies.primary,
  },
  cancelButton: {
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.white20,
    borderRadius: BorderRadius.md,
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.white20,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  newChatButtonText: {
    color: Colors.foreground,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    marginLeft: Spacing.xs,
    fontFamily: Typography.fontFamilies.primary,
  },
  searchContainer: {
    marginBottom: Spacing.sm,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.sm,
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
  },
  clearSearchButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  chatList: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  emptyChatList: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamilies.primary,
  },
  chatItem: {
    backgroundColor: 'transparent',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  selectedChatItem: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.5)',
  },
  activeChatItem: {
    backgroundColor: Colors.white10,
  },
  editingContainer: {
    flex: 1,
  },
  editInput: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.white20,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
  },
  chatContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chatInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  chatTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.foreground,
    marginBottom: 2,
    fontFamily: Typography.fontFamilies.primary,
  },
  chatTimestamp: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamilies.primary,
  },
  chatActions: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: Colors.white20,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  menuButton: {
    padding: Spacing.xs,
  },
  profileContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.white10,
    marginBottom: Spacing.md,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  profileAvatarText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.foreground,
    marginBottom: 2,
    fontFamily: Typography.fontFamilies.primary,
  },
  profileEmail: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamilies.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.foreground,
    marginBottom: Spacing.sm,
    fontFamily: Typography.fontFamilies.primary,
  },
  modalText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 20,
    fontFamily: Typography.fontFamilies.primary,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginLeft: Spacing.sm,
  },
  modalCancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.white20,
  },
  modalDeleteButton: {
    backgroundColor: Colors.destructive,
  },
  modalCancelText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
  },
  modalDeleteText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
  },
});
