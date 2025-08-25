import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authAPI, storage } from '../lib/api';
import { socketService } from '../lib/socket';

interface User {
  id: string;
  name: string;
  email: string;
  isOnline?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const token = await storage.getAuthToken();
      const userId = await storage.getUserId();
      
      if (token && userId) {
        // In a real app, you might want to validate the token with the backend
        // For now, we'll assume the token is valid if it exists
        setUser({ 
          id: userId, 
          name: 'User', // You might want to store and retrieve the user name
          email: 'user@example.com' // You might want to store and retrieve the user email
        });
        setIsAuthenticated(true);
        
        // Connect socket when user is authenticated
        try {
          await socketService.connect();
        } catch (error) {
          console.error('Failed to connect socket:', error);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      // Clear invalid auth data
      await storage.clearAuth();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await authAPI.login(email, password);
      
      // Assuming the response contains token, user data
      const { token, user: userData } = response;
      
      await storage.setAuthToken(token);
      await storage.setUserId(userData.id);
      
      setUser(userData);
      setIsAuthenticated(true);
      
      // Connect socket after successful login
      await socketService.connect();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      const response = await authAPI.register(email, password, name);
      
      // Assuming the response contains token, user data
      const { token, user: userData } = response;
      
      await storage.setAuthToken(token);
      await storage.setUserId(userData.id);
      
      setUser(userData);
      setIsAuthenticated(true);
      
      // Connect socket after successful registration
      await socketService.connect();
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Disconnect socket first
      socketService.disconnect();
      
      // Clear auth data
      await authAPI.logout();
      await storage.clearAuth();
      
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
