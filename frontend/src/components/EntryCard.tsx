import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { createStyles, createEntryMarkdownStyles } from '../styles/ComponentsStyles';
import { Feather } from '@expo/vector-icons';
import Markdown from 'react-native-markdown-display';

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
  const markdownStyles = createEntryMarkdownStyles(theme);

  // Animation refs
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Entrance animation
  useEffect(() => {
    const delay = index * 100; // Stagger animation based on index
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
  }, [index]);

  const hapticFeedback = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleEdit = () => {
    hapticFeedback();
    // Quick scale animation on press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.98,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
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
    <Animated.View 
      style={[
        styles.entryCard,
        {
          opacity: fadeAnim,
          transform: [
            { scale: scaleAnim },
            {
              translateX: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        },
      ]}
    >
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
      <Markdown style={markdownStyles}>
        {entry.content}
      </Markdown>
    </Animated.View>
  );
};
