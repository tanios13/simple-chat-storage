import React from 'react';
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

interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  backgroundColor: string;
  onPress: () => void;
}

export default function SettingsScreen() {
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

  const subscriptionSettings: SettingItem[] = [
    {
      id: 'plan',
      title: 'Current Plan',
      subtitle: 'Free Plan',
      icon: 'diamond-outline',
      iconColor: '#FF9500',
      backgroundColor: '#FFF3E0',
      onPress: () => showComingSoon('Subscription management'),
    },
    {
      id: 'upgrade',
      title: 'Upgrade to Pro',
      subtitle: 'Unlock premium features',
      icon: 'rocket-outline',
      iconColor: '#007AFF',
      backgroundColor: '#E3F2FD',
      onPress: () => showComingSoon('Pro upgrade'),
    },
    {
      id: 'billing',
      title: 'Billing History',
      subtitle: 'View past payments',
      icon: 'receipt-outline',
      iconColor: '#34C759',
      backgroundColor: '#E8F5E8',
      onPress: () => showComingSoon('Billing history'),
    },
  ];

  const accountSettings: SettingItem[] = [
    {
      id: 'profile',
      title: 'Profile',
      subtitle: 'Manage your account details',
      icon: 'person-outline',
      iconColor: '#007AFF',
      backgroundColor: '#E3F2FD',
      onPress: () => showComingSoon('Profile management'),
    },
    {
      id: 'security',
      title: 'Security & Privacy',
      subtitle: 'Password and privacy settings',
      icon: 'shield-checkmark-outline',
      iconColor: '#34C759',
      backgroundColor: '#E8F5E8',
      onPress: () => showComingSoon('Security settings'),
    },
    {
      id: 'data',
      title: 'Data Management',
      subtitle: 'Export or delete your data',
      icon: 'cloud-download-outline',
      iconColor: '#FF9500',
      backgroundColor: '#FFF3E0',
      onPress: () => showComingSoon('Data management'),
    },
  ];

  const appSettings: SettingItem[] = [
    {
      id: 'notifications',
      title: 'Notifications',
      subtitle: 'Push notification preferences',
      icon: 'notifications-outline',
      iconColor: '#FF3B30',
      backgroundColor: '#FFEBEE',
      onPress: () => showComingSoon('Notification settings'),
    },
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: 'Theme and display options',
      icon: 'color-palette-outline',
      iconColor: '#AF52DE',
      backgroundColor: '#F3E5F5',
      onPress: () => showComingSoon('Appearance settings'),
    },
    {
      id: 'language',
      title: 'Language',
      subtitle: 'English',
      icon: 'language-outline',
      iconColor: '#007AFF',
      backgroundColor: '#E3F2FD',
      onPress: () => showComingSoon('Language settings'),
    },
    {
      id: 'storage',
      title: 'Storage',
      subtitle: 'Manage app storage',
      icon: 'server-outline',
      iconColor: '#8E8E93',
      backgroundColor: '#F2F2F7',
      onPress: () => showComingSoon('Storage management'),
    },
  ];

  const renderSettingSection = (title: string, items: SettingItem[]) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {items.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.settingItem,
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
                <Text style={styles.settingItemTitle}>{item.title}</Text>
                {item.subtitle && (
                  <Text style={styles.settingItemSubtitle}>{item.subtitle}</Text>
                )}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={40} color="#007AFF" />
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
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.sectionContent}>
            <TouchableOpacity 
              style={[styles.settingItem, styles.firstItem]}
              onPress={() => showComingSoon('Help center')}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="help-circle-outline" size={22} color="#007AFF" />
                </View>
                <View style={styles.settingItemText}>
                  <Text style={styles.settingItemTitle}>Help Center</Text>
                  <Text style={styles.settingItemSubtitle}>FAQs and support</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.settingItem, styles.lastItem]}
              onPress={() => showComingSoon('Contact support')}
            >
              <View style={styles.settingItemLeft}>
                <View style={[styles.iconContainer, { backgroundColor: '#E8F5E8' }]}>
                  <Ionicons name="mail-outline" size={22} color="#34C759" />
                </View>
                <View style={styles.settingItemText}>
                  <Text style={styles.settingItemTitle}>Contact Support</Text>
                  <Text style={styles.settingItemSubtitle}>Get help from our team</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Version 1.0.0</Text>
          <Text style={styles.appInfoText}>© 2024 Chat Assistant</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 0.5,
    borderBottomColor: '#C6C6C8',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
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
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 32,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E3F2FD',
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
    color: '#000',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: '#8E8E93',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#007AFF',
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
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginHorizontal: 20,
  },
  sectionContent: {
    backgroundColor: 'white',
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
    borderBottomColor: '#C6C6C8',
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
    color: '#000',
    marginBottom: 2,
  },
  settingItemSubtitle: {
    fontSize: 15,
    color: '#8E8E93',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingBottom: 50,
  },
  appInfoText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
});