import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeMode } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import { AuthWrapper } from './wrappers/AuthWrapper';
import { styles } from './styles/AppStyles';

interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  backgroundColor: string;
  onPress: () => void;
  rightElement?: React.ReactNode;
}

function SettingsContent() {
  const { theme, themeMode, setThemeMode, isDark } = useTheme();
  const { user, logout } = useAuth();
  const [appearanceDropdown, setAppearanceDropdown] = useState(false);
  const [languageDropdown, setLanguageDropdown] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  const hapticFeedback = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleBack = () => {
    hapticFeedback();
    router.back();
  };

  const handleLogout = () => {
    hapticFeedback();
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const showComingSoon = (feature: string) => {
    hapticFeedback();
    Alert.alert('Coming Soon', `${feature} will be available in a future update.`);
  };

  const modes: ThemeMode[] = ['system', 'light', 'dark'];
  const handleThemeChange = (mode?: ThemeMode) => {
    hapticFeedback();
    if (mode) {
      setThemeMode(mode);
    } else {
      const currentIndex = modes.indexOf(themeMode);
      const nextIndex = (currentIndex + 1) % modes.length;
      setThemeMode(modes[nextIndex]);
    }
    setAppearanceDropdown(false);
  };

  const getThemeDisplayText = () => {
    switch (themeMode) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      case 'system': return 'System';
      default: return 'System';
    }
  };

  const renderSettingSection = (title: string, items: SettingItem[]) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
        {items.map((item, index) => (
          <View key={item.id}>
            <TouchableOpacity
              style={[
                styles.settingItem,
                { borderBottomColor: theme.border },
                index === 0 && styles.firstItem,
                index === items.length - 1 && styles.lastItem,
              ]}
              onPress={item.onPress}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: item.backgroundColor }]}>
                  <Ionicons name={item.icon} size={22} color={item.iconColor} />
                </View>
                <View style={styles.settingItemText}>
                  <Text style={[styles.settingItemTitle, { color: theme.text }]}>{item.title}</Text>
                  {item.subtitle && (
                    <Text style={[styles.settingItemSubtitle, { color: theme.textSecondary }]}>{item.subtitle}</Text>
                  )}
                </View>
              </View>
              <View style={styles.settingItemRight}>
                {item.rightElement}
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>
            {/* Appearance Dropdown */}
            {item.id === 'appearance' && appearanceDropdown && (
              <View style={{ backgroundColor: theme.surface, paddingLeft: 60, paddingBottom: 8 }}>
                {modes.map((mode) => (
                  <TouchableOpacity
                    key={mode}
                    style={{ paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}
                    onPress={() => handleThemeChange(mode)}
                  >
                    <Ionicons
                      name={themeMode === mode ? 'checkmark-circle' : 'ellipse-outline'}
                      size={18}
                      color={theme.primary}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{ color: theme.text }}>{mode.charAt(0).toUpperCase() + mode.slice(1)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {/* Language Dropdown */}
            {item.id === 'language' && languageDropdown && (
              <View style={{ backgroundColor: theme.surface, paddingLeft: 60, paddingBottom: 8 }}>
                <TouchableOpacity
                  style={{ paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}
                  onPress={() => {
                    setSelectedLanguage('English');
                    setLanguageDropdown(false);
                  }}
                >
                  <Ionicons
                    name={selectedLanguage === 'English' ? 'checkmark-circle' : 'ellipse-outline'}
                    size={18}
                    color={theme.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={{ color: theme.text }}>English</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  const subscriptionSettings: SettingItem[] = [
    {
      id: 'plan',
      title: 'Current Plan',
      subtitle: 'Free Plan',
      icon: 'diamond-outline',
      iconColor: '#FF9500',
      backgroundColor: isDark ? 'rgba(255, 149, 0, 0.2)' : '#FFF3E0',
      onPress: () => showComingSoon('Subscription management'),
    },
    {
      id: 'upgrade',
      title: 'Upgrade to Pro',
      subtitle: 'Unlock premium features',
      icon: 'rocket-outline',
      iconColor: theme.primary,
      backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD',
      onPress: () => showComingSoon('Pro upgrade'),
    },
  ];

  const accountSettings: SettingItem[] = [
    {
      id: 'profile',
      title: 'Profile',
      subtitle: 'Manage your account details',
      icon: 'person-outline',
      iconColor: theme.primary,
      backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD',
      onPress: () => showComingSoon('Profile management'),
    },
    {
      id: 'security',
      title: 'Security & Privacy',
      subtitle: 'Password and privacy settings',
      icon: 'shield-checkmark-outline',
      iconColor: theme.success,
      backgroundColor: isDark ? 'rgba(48, 209, 88, 0.2)' : '#E8F5E8',
      onPress: () => showComingSoon('Security settings'),
    },
  ];

  const appSettings: SettingItem[] = [
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'Push notification preferences',
      icon: 'notifications-outline',
      iconColor: theme.error,
      backgroundColor: isDark ? 'rgba(255, 69, 58, 0.2)' : '#FFEBEE',
      onPress: () => showComingSoon('Notification settings'),
    },
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: getThemeDisplayText(),
      icon: 'color-palette-outline',
      iconColor: '#AF52DE',
      backgroundColor: isDark ? 'rgba(175, 82, 222, 0.2)' : '#F3E5F5',
      onPress: () => setAppearanceDropdown((prev) => !prev),
      rightElement: (
        <View style={styles.themeIndicator}>
          <Ionicons 
            name={themeMode === 'dark' ? 'moon' : themeMode === 'light' ? 'sunny' : 'phone-portrait-outline'} 
            size={16} 
            color={theme.textSecondary} 
          />
        </View>
      ),
    },
    {
      id: 'language',
      title: 'Language',
      subtitle: selectedLanguage,
      icon: 'language-outline',
      iconColor: theme.primary,
      backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD',
      onPress: () => setLanguageDropdown((prev) => !prev),
    },
  ];

  const logoutSettings: SettingItem[] = [
    {
      id: 'logout',
      title: 'Sign Out',
      subtitle: 'Sign out of your account',
      icon: 'log-out-outline',
      iconColor: theme.error,
      backgroundColor: isDark ? 'rgba(255, 69, 58, 0.2)' : '#FFEBEE',
      onPress: handleLogout,
    },
  ];

  return (
    <SafeAreaView style={[styles.settingsContainer, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.settingsHeader, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.settingsContent} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.profileHeader, { backgroundColor: theme.surface }]}>
          <View style={[
            styles.avatarContainer, 
            { backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD' }
          ]}>
            <Ionicons name="person" size={40} color={theme.primary} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.text }]}>
              {user?.email?.split('@')[0] || 'User'}
            </Text>
            <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>
              {user?.email || 'user@example.com'}
            </Text>
          </View>
          <TouchableOpacity 
            style={[styles.editButton, { backgroundColor: theme.primary }]}
            onPress={() => showComingSoon('Profile editing')}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Settings Sections */}
        {renderSettingSection('Subscription', subscriptionSettings)}
        {renderSettingSection('Account', accountSettings)}
        {renderSettingSection('App Settings', appSettings)}

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Support</Text>
          <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
            <TouchableOpacity 
              style={[styles.settingItem, styles.firstItem, { borderBottomColor: theme.border }]}
              onPress={() => showComingSoon('Help center')}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD' }]}>
                  <Ionicons name="help-circle-outline" size={22} color={theme.primary} />
                </View>
                <View style={styles.settingItemText}>
                  <Text style={[styles.settingItemTitle, { color: theme.text }]}>Help Center</Text>
                  <Text style={[styles.settingItemSubtitle, { color: theme.textSecondary }]}>FAQs and support</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.settingItem, styles.lastItem]}
              onPress={() => showComingSoon('Contact support')}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: isDark ? 'rgba(48, 209, 88, 0.2)' : '#E8F5E8' }]}>
                  <Ionicons name="mail-outline" size={22} color={theme.success} />
                </View>
                <View style={styles.settingItemText}>
                  <Text style={[styles.settingItemTitle, { color: theme.text }]}>Contact Support</Text>
                  <Text style={[styles.settingItemSubtitle, { color: theme.textSecondary }]}>Get help from our team</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Section */}
        {renderSettingSection('', logoutSettings)}

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appInfoText, { color: theme.textSecondary }]}>Version 1.0.0</Text>
          <Text style={[styles.appInfoText, { color: theme.textSecondary }]}>© 2024 Chat Assistant</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function SettingsScreen() {
  return (
    <AuthWrapper>
      <SettingsContent />
    </AuthWrapper>
  );
}