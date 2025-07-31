import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import { EntryCard } from './EntryCard';
import { WritingAnimation } from './WritingAnimation';
import { createStyles, createMarkdownStyles } from '../styles/ComponentsStyles';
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
  showWritingAnimation: boolean;
  writingAnimationMessage: string;
  onCloseResponse: () => void;
  onEdit: (entry: Entry) => void;
  onDeleteLocal: (entry: Entry) => void;
  onDeleteFromDB: (entry: Entry) => void;
}

// Animation phrases for empty state
const emptyStateAnimationSequence = [
  "ideas",
  "thoughts", 
  "notes",
  "memories",
  "plans",
  "stories"
];

export const EntryList: React.FC<EntryListProps> = (props: EntryListProps) => {
  const {
    entries,
    loading,
    apiResponse,
    showResponse,
    showWritingAnimation,
    writingAnimationMessage,
    onCloseResponse,
    onEdit,
    onDeleteLocal,
    onDeleteFromDB,
  } = props;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const markdownStyles = createMarkdownStyles(theme);

  // Animation states for empty state
  const [animatedText, setAnimatedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  // Cursor blinking animation
  useEffect(() => {
    if (entries.length === 0 && !showResponse) {
      const blinkCursor = () => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(cursorOpacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(cursorOpacity, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ).start();
      };
      blinkCursor();
    }
  }, [cursorOpacity, entries.length, showResponse]);

  // Text animation effect for empty state
  useEffect(() => {
    if (entries.length === 0 && !showResponse) {
      const animateText = () => {
        const currentPhrase = emptyStateAnimationSequence[currentIndex];
        
        if (isTyping) {
          // Typing effect
          if (animatedText.length < currentPhrase.length) {
            const timer = setTimeout(() => {
              setAnimatedText(currentPhrase.substring(0, animatedText.length + 1));
            }, 100);
            return () => clearTimeout(timer);
          } else {
            // Pause before starting to erase
            const timer = setTimeout(() => {
              setIsTyping(false);
            }, 2000);
            return () => clearTimeout(timer);
          }
        } else {
          // Erasing effect
          if (animatedText.length > 0) {
            const timer = setTimeout(() => {
              setAnimatedText(animatedText.substring(0, animatedText.length - 1));
            }, 50);
            return () => clearTimeout(timer);
          } else {
            // Move to next phrase
            const timer = setTimeout(() => {
              setCurrentIndex((prev) => (prev + 1) % emptyStateAnimationSequence.length);
              setIsTyping(true);
            }, 500);
            return () => clearTimeout(timer);
          }
        }
      };

      const cleanup = animateText();
      return cleanup;
    }
  }, [animatedText, currentIndex, isTyping, entries.length, showResponse]);

  // Floating animation for empty state
  useEffect(() => {
    if (entries.length === 0 && !showResponse) {
      const floatingAnimation = () => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(scaleAnim, {
              toValue: 1.02,
              duration: 3000,
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 3000,
              useNativeDriver: true,
            }),
          ])
        ).start();
      };
      floatingAnimation();
    }
  }, [scaleAnim, entries.length, showResponse]);
  const renderContent = () => {
    // Show writing animation while processing
    if (showWritingAnimation) {
      return (
        <View style={styles.responseCard}>
          <WritingAnimation
            message={writingAnimationMessage}
            visible={showWritingAnimation}
          />
        </View>
      );
    }

    // Show response after animation completes
    if (showResponse && apiResponse) {
      return (
        <View style={styles.responseCard}>
          <Text style={styles.responseTitle}>Response</Text>
          <Markdown style={markdownStyles}>
            {apiResponse}
          </Markdown>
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
      <Animated.View style={[styles.emptyState, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.emptyStateIcon}>✨</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Text style={styles.emptyStateTitle}>Ready to store </Text>
          <Text style={[styles.emptyStateTitle, { color: theme.primary }]}>
            {animatedText}
            <Animated.Text style={[{ opacity: cursorOpacity }, styles.emptyStateTitle]}>|</Animated.Text>
          </Text>
        </View>
        <Text style={styles.emptyStateText}>
          Write anything - we'll bring it back when you need it.{'\n'}Use "Search" to retrieve your stored notes, or "Save" to capture new thoughts
        </Text> 
      </Animated.View>
    );
  };

  return (
    <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
      {renderContent()}
    </ScrollView>
  );
};