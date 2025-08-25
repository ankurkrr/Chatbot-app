import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ENV from '../config/env';

// Configure this based on your backend setup
const SOCKET_URL = ENV.SOCKET_URL;

class SocketService {
  private socket: Socket | null = null;
  private connected: boolean = false;

  async connect(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem('authToken');
      
      if (!token) {
        throw new Error('No auth token found');
      }

      this.socket = io(SOCKET_URL, {
        auth: {
          token
        },
        autoConnect: true,
      });

      this.socket.on('connect', () => {
        console.log('Socket connected');
        this.connected = true;
      });

      this.socket.on('disconnect', () => {
        console.log('Socket disconnected');
        this.connected = false;
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        this.connected = false;
      });

    } catch (error) {
      console.error('Failed to connect socket:', error);
      throw error;
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  isConnected(): boolean {
    return this.connected && this.socket?.connected === true;
  }

  // Message events
  sendMessage(data: { conversationId: string; content: string; receiverId: string }): void {
    if (this.socket && this.isConnected()) {
      this.socket.emit('message:send', data);
    }
  }

  onNewMessage(callback: (message: any) => void): void {
    if (this.socket) {
      this.socket.on('message:new', callback);
    }
  }

  offNewMessage(): void {
    if (this.socket) {
      this.socket.off('message:new');
    }
  }

  // Typing events
  startTyping(conversationId: string, receiverId: string): void {
    if (this.socket && this.isConnected()) {
      this.socket.emit('typing:start', { conversationId, receiverId });
    }
  }

  stopTyping(conversationId: string, receiverId: string): void {
    if (this.socket && this.isConnected()) {
      this.socket.emit('typing:stop', { conversationId, receiverId });
    }
  }

  onTypingStart(callback: (data: { userId: string; conversationId: string }) => void): void {
    if (this.socket) {
      this.socket.on('typing:start', callback);
    }
  }

  onTypingStop(callback: (data: { userId: string; conversationId: string }) => void): void {
    if (this.socket) {
      this.socket.on('typing:stop', callback);
    }
  }

  // Message read events
  markMessageAsRead(messageId: string, conversationId: string): void {
    if (this.socket && this.isConnected()) {
      this.socket.emit('message:read', { messageId, conversationId });
    }
  }

  onMessageRead(callback: (data: { messageId: string; userId: string }) => void): void {
    if (this.socket) {
      this.socket.on('message:read', callback);
    }
  }

  // User status events
  onUserOnline(callback: (userId: string) => void): void {
    if (this.socket) {
      this.socket.on('user:online', callback);
    }
  }

  onUserOffline(callback: (userId: string) => void): void {
    if (this.socket) {
      this.socket.on('user:offline', callback);
    }
  }

  // Clean up all listeners
  removeAllListeners(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export const socketService = new SocketService();
