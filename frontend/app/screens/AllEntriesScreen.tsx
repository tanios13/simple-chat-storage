import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { EntryCard } from '../../src/components/EntryCard';
import { EditModal } from '../../src/components/EditModal';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { styles as mainStyles } from '../../src/styles/MainStyles';
import { createStyles } from '../../src/styles/ComponentsStyles';
import { apiPost } from '../../src/utils/api';

interface Entry {
  id: string;
  content: string;
}

export default function AllEntriesScreen() {
  const { token } = useAuth();
  const { theme } = useTheme();
  const componentStyles = createStyles(theme);
  
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Edit modal state
  const [isEditing, setIsEditing] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<Entry | null>(null);
  const [editedContent, setEditedContent] = useState("");

  const hapticFeedback = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const fetchAllEntries = async () => {
    setLoading(true);
    try {
      const res = await apiPost('/list', {}, {
        Authorization: `Bearer ${token}`,
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.message)) {
        const fetchedEntries = data.message.map((item: any) => ({
          id: item.id,
          content: item.content,
        }));
        setEntries(fetchedEntries);
      } else {
        Alert.alert("Error", data.message || "Failed to fetch entries");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to fetch entries");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllEntries();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchAllEntries();
  }, []);

  const handleEdit = (entry: Entry) => {
    hapticFeedback();
    setCurrentEntry(entry);
    setEditedContent(entry.content);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!currentEntry) return;
    hapticFeedback();
    setLoading(true);
    
    try {
      const res = await apiPost(
        "/modify",
        { id: currentEntry.id, message: editedContent },
        { Authorization: `Bearer ${token}` }
      );
      const data = await res.json();
      if (data.success) {
        const updatedEntry = { ...currentEntry, content: editedContent };
        setCurrentEntry(updatedEntry);
        const updatedEntries = entries.map(entry => 
          entry.id === currentEntry.id ? updatedEntry : entry
        );
        setEntries(updatedEntries);
        setIsEditing(false);
        Alert.alert("Success", "Note updated successfully!");
      } else {
        Alert.alert("Error", data.message || "Failed to save changes");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save changes");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseEditModal = () => {
    setIsEditing(false);
  };

  const handleDeleteLocal = (entryToDelete: Entry) => {
    hapticFeedback();
    const filteredEntries = entries.filter(entry => entry.id !== entryToDelete.id);
    setEntries(filteredEntries);
  };

  const handleDeleteFromDB = (entryToDelete: Entry) => {
    Alert.alert(
      "Permanently Delete",
      "Are you sure you want to permanently delete this note?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            hapticFeedback();
            setLoading(true);
            try {
              const res = await apiPost(
                "/delete",
                { id: entryToDelete.id, message: "" },
                { Authorization: `Bearer ${token}` }
              );
              const data = await res.json();
              if (data.success) {
                handleDeleteLocal(entryToDelete);
                Alert.alert("Success", "Entry deleted from database");
              } else {
                Alert.alert("Error", data.message || "Failed to delete from database");
              }
            } catch (error) {
              Alert.alert("Error", "Failed to delete from database");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const renderContent = () => {
    if (loading && entries.length === 0) {
      return (
        <View style={componentStyles.emptyState}>
          <Text style={componentStyles.emptyStateIcon}>📋</Text>
          <Text style={componentStyles.emptyStateTitle}>Loading entries...</Text>
        </View>
      );
    }

    if (entries.length === 0) {
      return (
        <View style={componentStyles.emptyState}>
          <Text style={componentStyles.emptyStateIcon}>📝</Text>
          <Text style={componentStyles.emptyStateTitle}>No entries found</Text>
          <Text style={componentStyles.emptyStateText}>
            Start adding some notes to see them here
          </Text>
        </View>
      );
    }

    return (
      <View>
        {entries.map((entry, idx) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            index={idx}
            total={entries.length}
            loading={loading}
            onEdit={handleEdit}
            onDeleteLocal={handleDeleteLocal}
            onDeleteFromDB={handleDeleteFromDB}
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={[mainStyles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[
        mainStyles.header,
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
        },
      ]}>
        <TouchableOpacity
          style={{ width: 40, alignItems: 'flex-start', justifyContent: 'center' }}
          onPress={() => router.back()}
          accessibilityLabel="Go Back"
        >
          <Ionicons name="arrow-back" size={26} color={theme.primary} />
        </TouchableOpacity>
        
        <Text style={[
          mainStyles.title,
          { 
            textAlign: 'center', 
            flex: 1, 
            color: theme.textSecondary,
          }
        ]}>
          All Entries ({entries.length})
        </Text>
        
        <TouchableOpacity
          style={{ width: 40, alignItems: 'flex-end', justifyContent: 'center' }}
          onPress={handleRefresh}
          accessibilityLabel="Refresh"
        >
          <Ionicons name="refresh" size={26} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView 
        style={componentStyles.mainContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        {renderContent()}
      </ScrollView>

      {/* Edit Modal */}
      <EditModal
        visible={isEditing}
        editedContent={editedContent}
        loading={loading}
        onClose={handleCloseEditModal}
        onSave={handleSave}
        onContentChange={setEditedContent}
      />
    </SafeAreaView>
  );
}
