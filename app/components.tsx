import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Message as MessageType } from './types';

// Message Component
export const Message: React.FC<{ message: MessageType }> = ({ message }) => {
  const getMessageStyle = () => {
    switch (message.type) {
      case 'user': return [styles.message, styles.userMessage];
      case 'result': return [styles.message, styles.resultMessage];
      case 'success': return [styles.message, styles.successMessage];
      case 'error': return [styles.message, styles.errorMessage];
      default: return styles.message;
    }
  };

  const getTextStyle = () => {
    switch (message.type) {
      case 'user': return styles.userMessageText;
      case 'result': return styles.resultMessageText;
      case 'success': return styles.successMessageText;
      case 'error': return styles.errorMessageText;
      default: return styles.messageText;
    }
  };

  return (
    <View style={getMessageStyle()}>
      <Text style={getTextStyle()}>{message.text}</Text>
      <Text style={styles.timestamp}>
        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
};

// Chat Input Component
export const ChatInput: React.FC<{
  inputText: string;
  onInputChange: (text: string) => void;
  onGetPress: () => void;
  onStorePress: () => void;
  isLoading: boolean;
}> = ({ inputText, onInputChange, onGetPress, onStorePress, isLoading }) => {
  const isDisabled = isLoading || !inputText.trim();

  return (
    <View style={styles.inputContainer}>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={onInputChange}
          placeholder="Enter your message..."
          placeholderTextColor="#8E8E93"
          multiline
          maxLength={500}
          editable={!isLoading}
        />
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.getButton, isDisabled && styles.disabledButton]}
          onPress={onGetPress}
          disabled={isDisabled}
        >
          <Text style={[styles.buttonText, styles.getButtonText, isDisabled && styles.disabledButtonText]}>
            {isLoading ? '...' : 'GET'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.storeButton, isDisabled && styles.disabledButton]}
          onPress={onStorePress}
          disabled={isDisabled}
        >
          <Text style={[styles.buttonText, styles.storeButtonText, isDisabled && styles.disabledButtonText]}>
            {isLoading ? '...' : 'STORE'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Message styles
  message: {
    marginBottom: 12,
    padding: 16,
    borderRadius: 18,
    maxWidth: '85%',
  },
  userMessage: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
  },
  resultMessage: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  successMessage: {
    backgroundColor: '#34C759',
    alignSelf: 'flex-start',
  },
  errorMessage: {
    backgroundColor: '#FF3B30',
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
  },
  resultMessageText: {
    color: '#000000',
    fontSize: 16,
    lineHeight: 22,
  },
  successMessageText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  errorMessageText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  // Input styles
  inputContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 0.5,
    borderTopColor: '#C6C6C8',
  },
  inputWrapper: {
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    minHeight: 44,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 16,
    color: '#000000',
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  getButton: {
    backgroundColor: '#007AFF',
  },
  storeButton: {
    backgroundColor: '#34C759',
  },
  disabledButton: {
    backgroundColor: '#C6C6C8',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  getButtonText: {
    color: '#FFFFFF',
  },
  storeButtonText: {
    color: '#FFFFFF',
  },
  disabledButtonText: {
    color: '#8E8E93',
  },
});