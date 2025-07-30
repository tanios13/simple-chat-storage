import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { createStyles } from '../styles/ComponentsStyles';
import { useTheme } from '../contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';

export interface PromptInputProps {
  prompt: string;
  loading: boolean;
  onPromptChange: (text: string) => void;
  onGet: () => void;
  onStore: () => void;
  onExtend: () => void;
}

export const PromptInput: React.FC<PromptInputProps> = (props: PromptInputProps) => {
  const {
    prompt,
    loading,
    onPromptChange,
    onGet,
    onStore,
    onExtend,
  } = props;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const isDisabled = loading || !prompt.trim();

  return (
    <View style={styles.bottomInput}>
      <View style={[styles.inputContainer, { flexDirection: 'row', alignItems: 'center' }]}> 
        <TextInput
          style={[styles.textInput, { flex: 1 }]}
          value={prompt}
          onChangeText={onPromptChange}
          placeholder="Enter your notes or search query..."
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
          onPress={onGet}
          disabled={isDisabled}
        >
          <Text style={[
            styles.buttonText, 
            isDisabled && styles.buttonTextDisabled
          ]}>
            Search
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button, 
            styles.storeButton, 
            isDisabled && styles.buttonDisabled
          ]}
          onPress={onStore}
          disabled={isDisabled}
        >
          <Text style={[
            styles.buttonText, 
            isDisabled && styles.buttonTextDisabled
          ]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
