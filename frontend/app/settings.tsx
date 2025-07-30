import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeMode } from '../contexts/ThemeContext';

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

export default function SettingsScreen() {
  const { theme, themeMode, setThemeMode, isDark } = useTheme();
  const [appearanceDropdown, setAppearanceDropdown] = useState(false);
  const [languageDropdown, setLanguageDropdown] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  // Create styles at the top of the component
  const styles = createStyles(theme, isDark);

  const hapticFeedback = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleBack = () => {
    hapticFeedback();
    router.back();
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={40} color={theme.primary} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>John Doe</Text>
            <Text style={styles.profileEmail}>john.doe@example.com</Text>
          </View>
          <TouchableOpacity 
            style={styles.editButton}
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

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appInfoText, { color: theme.textSecondary }]}>Version 1.0.0</Text>
          <Text style={[styles.appInfoText, { color: theme.textSecondary }]}>© 2024 Chat Assistant</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: theme.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: theme.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 32,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: theme.textSecondary,
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.primary,
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginHorizontal: 20,
  },
  sectionContent: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
  },
  firstItem: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  lastItem: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingItemText: {
    flex: 1,
  },
  settingItemTitle: {
    fontSize: 17,
    fontWeight: '400',
    marginBottom: 2,
  },
  settingItemSubtitle: {
    fontSize: 15,
  },
  themeIndicator: {
    marginRight: 4,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingBottom: 50,
  },
  appInfoText: {
    fontSize: 14,
    marginBottom: 4,
  },
});