import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeMode } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { styles } from '../../src/styles/SettingsStyles';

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

interface DropdownOption {
  id: string;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  value: any;
}

export default function SettingsScreen() {
  const { theme, themeMode, setThemeMode, isDark } = useTheme();
  const { user, logout } = useAuth();
  const [dropdownType, setDropdownType] = useState<'appearance' | 'language' | null>(null);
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

  const handleThemeChange = (mode: ThemeMode) => {
    hapticFeedback();
    setThemeMode(mode);
    setDropdownType(null);
  };

  const handleLanguageChange = (language: string) => {
    hapticFeedback();
    setSelectedLanguage(language);
    setDropdownType(null);
  };

  const getThemeDisplayText = () => {
    switch (themeMode) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      case 'system': return 'System';
      default: return 'System';
    }
  };

  const appearanceOptions: DropdownOption[] = [
    { id: 'system', label: 'System', icon: 'phone-portrait-outline', value: 'system' },
    { id: 'light', label: 'Light', icon: 'sunny', value: 'light' },
    { id: 'dark', label: 'Dark', icon: 'moon', value: 'dark' },
  ];

  const languageOptions: DropdownOption[] = [
    { id: 'en', label: 'English', icon: 'language-outline', value: 'English' },
    { id: 'es', label: 'Español', icon: 'language-outline', value: 'Español' },
    { id: 'fr', label: 'Français', icon: 'language-outline', value: 'Français' },
    { id: 'de', label: 'Deutsch', icon: 'language-outline', value: 'Deutsch' },
    { id: 'zh', label: '中文', icon: 'language-outline', value: '中文' },
  ];

  const renderDropdown = () => {
    if (!dropdownType) return null;

    const options = dropdownType === 'appearance' ? appearanceOptions : languageOptions;
    const currentValue = dropdownType === 'appearance' ? themeMode : selectedLanguage;
    const title = dropdownType === 'appearance' ? 'Appearance' : 'Language';

    return (
      <Modal
        visible={!!dropdownType}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownType(null)}
      >
        <TouchableOpacity 
          style={styles.dropdownOverlay}
          activeOpacity={1}
          onPress={() => setDropdownType(null)}
        >
          <View style={[styles.dropdownContainer, { backgroundColor: theme.surface }]}>
            {/* Header */}
            <View style={[styles.dropdownHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.dropdownTitle, { color: theme.text }]}>{title}</Text>
            </View>

            {/* Options */}
            <ScrollView style={styles.dropdownScrollView} showsVerticalScrollIndicator={false}>
              {options.map((option, index) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.dropdownOption,
                    { borderBottomColor: theme.border },
                    index === options.length - 1 && styles.dropdownOptionLast,
                  ]}
                  onPress={() => {
                    if (dropdownType === 'appearance') {
                      handleThemeChange(option.value as ThemeMode);
                    } else {
                      handleLanguageChange(option.value);
                    }
                  }}
                >
                  <Ionicons
                    name={currentValue === option.value ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={theme.primary}
                    style={styles.dropdownOptionIcon}
                  />
                  {option.icon && (
                    <Ionicons
                      name={option.icon}
                      size={18}
                      color={theme.textSecondary}
                      style={styles.dropdownOptionIcon}
                    />
                  )}
                  <Text style={[styles.dropdownOptionText, { color: theme.text }]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Footer */}
            <View style={[styles.dropdownFooter, { borderTopColor: theme.border }]}>
              <TouchableOpacity
                style={styles.dropdownCancelButton}
                onPress={() => setDropdownType(null)}
              >
                <Text style={[styles.dropdownCancelText, { color: theme.primary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  const renderSettingSection = (title: string, items: SettingItem[]) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
        {items.map((item, index) => (
          <TouchableOpacity
            key={item.id}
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
      onPress: () => setDropdownType('appearance'),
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
      onPress: () => setDropdownType('language'),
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
          <Text style={[styles.appInfoText, { color: theme.textSecondary }]}>© 2024 Drop Mind</Text>
        </View>
      </ScrollView>

      {/* Enhanced Dropdown Modal */}
      {renderDropdown()}
    </SafeAreaView>
  );
}