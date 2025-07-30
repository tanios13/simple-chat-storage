import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { createStyles } from '../styles/ComponentsStyles';
import { Feather } from '@expo/vector-icons';

interface Entry {
  id: string;
  content: string;
}

interface EntryCardProps {
  entry: Entry;
  index: number;
  total: number;
  loading: boolean;
  onEdit: (entry: Entry) => void;
  onDeleteLocal: (entry: Entry) => void;
  onDeleteFromDB: (entry: Entry) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  index,
  total,
  loading,
  onEdit,
  onDeleteLocal,
  onDeleteFromDB,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const hapticFeedback = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleEdit = () => {
    hapticFeedback();
    onEdit(entry);
  };

  const handleDeleteLocal = () => {
    hapticFeedback();
    onDeleteLocal(entry);
  };

  const handleDeleteFromDB = () => {
    hapticFeedback();
    onDeleteFromDB(entry);
  };

  return (
    <View style={styles.entryCard}>
      <View style={styles.entryHeader}>
        <Text style={styles.entryCounter}>
          {index + 1} of {total}
        </Text>
        <View style={styles.entryActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleEdit}
            disabled={loading}
          >
            <Feather name="edit-2" size={20} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleDeleteLocal}
            disabled={loading}
          >
            <Feather name="x" size={20} color={theme.warning} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleDeleteFromDB}
            disabled={loading}
          >
            <Feather name="trash-2" size={20} color={theme.error} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.entryContent}>{entry.content}</Text>
    </View>
  );
};
