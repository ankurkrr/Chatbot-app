# Real-time Chat App

This React Native app has been transformed from an AI chatbot to a real-time 1:1 chat application with the following features:

## ✨ Features

### Authentication
- **JWT-based Authentication**: Secure login and registration
- **Persistent Sessions**: Users stay logged in across app restarts
- **Clean Auth UI**: Modern login/register screens

### User Management
- **User List**: View all registered users
- **Online Status**: See who's currently online
- **Last Message Preview**: Quick overview of recent conversations

### Real-time Messaging
- **Socket.IO Integration**: Instant message delivery
- **Message Persistence**: All messages saved to database
- **Typing Indicators**: See when someone is typing
- **Online/Offline Status**: Real-time presence updates
- **Message Receipts**: Delivery and read status indicators

## 🏗️ Architecture

### Frontend (React Native)
- **Navigation**: Stack Navigator (User List → Chat Screen)
- **State Management**: React Context for authentication
- **Real-time**: Socket.IO client for live messaging
- **Storage**: AsyncStorage for token persistence

### Backend Integration
- **REST API**: Login, register, get users, get messages
- **WebSocket**: Real-time messaging and presence
- **Authentication**: JWT token-based

## 🚀 Setup Instructions

### Prerequisites
1. **Node.js Backend**: Ensure your Express + Socket.IO backend is running
2. **Database**: Backend should have user and message tables set up

### Configuration
1. Update backend URLs in `src/config/env.ts`:
   ```typescript
   export const ENV = {
     API_BASE_URL: 'http://your-backend-url:3001',
     SOCKET_URL: 'http://your-backend-url:3001',
   };
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the app:
   ```bash
   npm start
   ```

## 📱 App Flow

### Authentication Flow
1. **Login/Register Screen**: Users can sign in or create accounts
2. **JWT Storage**: Tokens stored securely in AsyncStorage
3. **Auto-login**: Users stay logged in on app restart

### Chat Flow
1. **User List**: Shows all users with online status
2. **Tap to Chat**: Select any user to start conversation
3. **Real-time Chat**: Send/receive messages instantly
4. **Typing Indicators**: See when others are typing
5. **Message Status**: See delivery and read receipts

## 🔧 Backend Requirements

Your Node.js backend should provide:

### REST Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /users` - Get all users
- `GET /conversations/:id/messages` - Get conversation messages

### Socket.IO Events
- `message:send` - Send new message
- `message:new` - Receive new message
- `typing:start/stop` - Typing indicators
- `message:read` - Message read receipts
- `user:online/offline` - User presence

## 🎨 Design
The app maintains the original dark theme design while providing a modern chat experience:
- **Dark Theme**: #202123 background with accent colors
- **Message Bubbles**: iOS-style chat bubbles
- **Status Indicators**: Clear visual feedback for all states
- **Responsive Layout**: Works on all screen sizes

## 📦 Key Dependencies
- `socket.io-client` - Real-time communication
- `@react-navigation/stack` - Navigation
- `axios` - HTTP requests
- `@react-native-async-storage/async-storage` - Local storage
- `date-fns` - Date formatting
- `react-hook-form` - Form handling

## 🔐 Security
- JWT tokens for authentication
- Secure token storage with AsyncStorage
- Environment-based configuration
- Input validation and error handling

## 📱 Components Overview

### Screens
- **AuthScreen**: Login/register interface
- **UserListScreen**: Shows all users with status
- **ChatScreen**: Real-time messaging interface

### Services
- **AuthContext**: Authentication state management
- **API Service**: REST API communication
- **Socket Service**: Real-time messaging
- **Storage Helpers**: Token management

The app is now ready for real-time 1:1 messaging with a complete feature set including authentication, user management, and live chat capabilities.
