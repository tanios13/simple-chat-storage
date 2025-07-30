import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { styles } from '../styles/AppStyles';

interface PromptInputProps {
  prompt: string;
  loading: boolean;
  onPromptChange: (text: string) => void;
  onGet: () => void;
  onStore: () => void;
}

export const PromptInput: React.FC<PromptInputProps> = ({
  prompt,
  loading,
  onPromptChange,
  onGet,
  onStore,
}) => {
  const isDisabled = loading || !prompt.trim();

  return (
    <View style={styles.bottomInput}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={prompt}
          onChangeText={onPromptChange}
          placeholder="Enter your prompt or search query..."
          placeholderTextColor="#999"
          multiline
          maxLength={500}
        />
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
            Get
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
            Store
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};