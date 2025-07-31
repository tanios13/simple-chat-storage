import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { createStyles } from '../styles/ComponentsStyles';
import { useTheme } from '../contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';

export interface PromptInputProps {
  prompt: string;
  searchLoading: boolean;
  saveLoading: boolean;
  onPromptChange: (text: string) => void;
  onGet: () => void;
  onStore: () => void;
  onExtend: () => void;
}

export const PromptInput: React.FC<PromptInputProps> = (props: PromptInputProps) => {
  const {
    prompt,
    searchLoading,
    saveLoading,
    onPromptChange,
    onGet,
    onStore,
    onExtend,
  } = props;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const loading = searchLoading || saveLoading;
  const isDisabled = loading || !prompt.trim();

  // Animation refs
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const buttonPulse = useRef(new Animated.Value(1)).current;

  // Slide in animation on mount
  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  }, []);

  // Button pulse animation when enabled
  useEffect(() => {
    if (!isDisabled) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(buttonPulse, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(buttonPulse, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isDisabled]);

  const handleButtonPress = (callback: () => void) => {
    // Scale animation on press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    callback();
  };

  return (
    <Animated.View 
      style={[
        styles.bottomInput,
        {
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [100, 0],
              }),
            },
          ],
          opacity: slideAnim,
        },
      ]}
    >
      <View style={[styles.inputContainer, { flexDirection: 'row', alignItems: 'center' }]}> 
        <TextInput
          style={[styles.textInput, { flex: 1 }]}
          value={prompt}
          onChangeText={onPromptChange}
          placeholder="Write anything..."
          placeholderTextColor="#999"
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onExtend}
          disabled={loading}
        >
          <Feather name="edit-2" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.button, 
            styles.getButton, 
            isDisabled && styles.buttonDisabled
          ]}
          onPress={() => handleButtonPress(onGet)}
          disabled={isDisabled}
        >
          {searchLoading ? (
            <ActivityIndicator size="small" color={theme.text} />
          ) : (
            <Text style={[
              styles.buttonText, 
              isDisabled && styles.buttonTextDisabled
            ]}>
              Search
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button, 
            styles.storeButton, 
            isDisabled && styles.buttonDisabled
          ]}
          onPress={() => handleButtonPress(onStore)}
          disabled={isDisabled}
        >
          {saveLoading ? (
            <ActivityIndicator size="small" color={theme.text} />
          ) : (
            <Text style={[
              styles.buttonText, 
              isDisabled && styles.buttonTextDisabled
            ]}>
              Save
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};
