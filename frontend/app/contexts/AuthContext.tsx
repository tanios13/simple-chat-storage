import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

interface User {
  email: string;
  user_id: string;
  provider: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<true | string>;
  signup: (email: string, password: string) => Promise<true | string>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const BASE_URL = "http://192.168.1.2:8000"; // Same as your main app

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('auth_token');
      const storedUser = await AsyncStorage.getItem('auth_user');
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<true | string> => {
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);

      const response = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.access_token) {
        const userInfo: User = {
          email: email,
          user_id: extractUserIdFromToken(data.access_token),
          provider: 'local'
        };

        setToken(data.access_token);
        setUser(userInfo);

        // Store in AsyncStorage
        await AsyncStorage.setItem('auth_token', data.access_token);
        await AsyncStorage.setItem('auth_user', JSON.stringify(userInfo));

        // Reset navigation to main screen after successful login
        router.replace('/');

        return true;
      } else {
        return data.detail || 'Invalid email or password.';
      }
    } catch (error: unknown) {
      let msg = 'Unknown error';
      if (error && typeof error === 'object' && 'message' in error) {
        msg = (error as Error).message;
      }
      return 'Login error: ' + msg;
    }
  };

  const signup = async (email: string, password: string): Promise<true | string> => {
    try {
      const response = await fetch(`${BASE_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // After successful signup, automatically log in
        const loginResult = await login(email, password);
        return loginResult === true ? true : 'Login after signup failed';
      } else {
        return data.detail || 'Unknown error';
      }
    } catch (error: unknown) {
      let msg = 'Unknown error';
      if (error && typeof error === 'object' && 'message' in error) {
        msg = (error as Error).message;
      }
      return 'Signup error: ' + msg;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setUser(null);
      setToken(null);
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
      
      // Reset navigation to main screen after logout
      router.replace('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Helper function to extract user ID from JWT token
  const extractUserIdFromToken = (token: string): string => {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.uid || 'unknown';
    } catch (error) {
      console.error('Error extracting user ID from token:', error);
      return 'unknown';
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        isLoading, 
        login, 
        signup, 
        logout, 
        isAuthenticated 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};