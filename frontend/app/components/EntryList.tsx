import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { EntryCard } from './EntryCard';
import { createStyles } from '../styles/ComponentsStyles';
import { useTheme } from '../contexts/ThemeContext';

interface Entry {
  id: string;
  content: string;
}

export interface EntryListProps {
  entries: Entry[];
  loading: boolean;
  apiResponse: string;
  showResponse: boolean;
  onCloseResponse: () => void;
  onEdit: (entry: Entry) => void;
  onDeleteLocal: (entry: Entry) => void;
  onDeleteFromDB: (entry: Entry) => void;
}

export const EntryList: React.FC<EntryListProps> = (props: EntryListProps) => {
  const {
    entries,
    loading,
    apiResponse,
    showResponse,
    onCloseResponse,
    onEdit,
    onDeleteLocal,
    onDeleteFromDB,
  } = props;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const renderContent = () => {
    if (showResponse && apiResponse) {
      return (
        <View style={styles.responseCard}>
          <Text style={styles.responseTitle}>Response</Text>
          <Text style={styles.responseText}>{apiResponse}</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onCloseResponse}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (entries.length > 0) {
      return (
        <View>
          {entries.map((entry, idx) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              index={idx}
              total={entries.length}
              loading={loading}
              onEdit={onEdit}
              onDeleteLocal={onDeleteLocal}
              onDeleteFromDB={onDeleteFromDB}
            />
          ))}
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateIcon}>📝</Text>
        <Text style={styles.emptyStateTitle}>No entries yet</Text>
        <Text style={styles.emptyStateText}>
          Use "Get" to fetch your stored prompts or "Store" to save a new one
        </Text>
      </View>
    );
  };

  return (
    <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
      {renderContent()}
    </ScrollView>
  );
};