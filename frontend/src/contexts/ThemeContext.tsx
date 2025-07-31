import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  success: string;
  error: string;
  warning: string;
  inputBackground: string;
  shadow: string;
}

const lightTheme: ThemeColors = {
  background: '#F7F8FA', // Soft off-white
  surface: '#FFFFFF',
  card: 'rgba(255,255,255,0.85)', // Glassy effect
  text: '#181A20', // Deep black
  textSecondary: '#6C7A89', // Muted blue-gray
  border: '#E2E8F0', // Light blue-gray
  primary: '#00E0FF', // Futuristic cyan
  success: '#00FFB4', // Neon green
  error: '#FF4C6D', // Vibrant pink-red
  warning: '#FFD600', // Bright yellow
  inputBackground: 'rgba(245,247,250,0.85)', // Glassy input
  shadow: 'rgba(0, 224, 255, 0.08)', // Subtle cyan shadow
};

const darkTheme: ThemeColors = {
  background: '#10131A', // Deep blue-black
  surface: '#181A20', // Slightly lighter for contrast
  card: 'rgba(24,26,32,0.85)', // Glassy dark
  text: '#F7F8FA', // Soft white
  textSecondary: '#A3B1C6', // Muted blue-gray
  border: '#232A34', // Dark blue-gray
  primary: '#00E0FF', // Futuristic cyan
  success: '#00FFB4', // Neon green
  error: '#FF4C6D', // Vibrant pink-red
  warning: '#FFD600', // Bright yellow
  inputBackground: 'rgba(16,19,26,0.85)', // Glassy input
  shadow: 'rgba(0, 224, 255, 0.12)', // Subtle cyan shadow
};

interface ThemeContextType {
  theme: ThemeColors;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;

  useEffect(() => {
    loadThemeMode();
  }, []);

  const loadThemeMode = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('themeMode');
      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        setThemeModeState(savedTheme as ThemeMode);
      }
    } catch (error) {
      console.error('Error loading theme mode:', error);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      setThemeModeState(mode);
      await AsyncStorage.setItem('themeMode', mode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, themeMode, setThemeMode, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};