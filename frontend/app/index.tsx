import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

const API_BASE_URL = 'http://192.168.1.2:8000';

interface Message {
  text: string;
  type: 'success' | 'error' | 'result';
}

const apiService = {
  async storeData(text: string) {
    const response = await fetch(`${API_BASE_URL}/store`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    return response.json();
  },

  async getData(query: string) {
    const response = await fetch(`${API_BASE_URL}/get`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    return response.json();
  }
};

export default function ChatInterface() {
  const [inputText, setInputText] = useState('');
  const [currentMessage, setCurrentMessage] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const showMessage = (text: string, type: Message['type']) => {
    setCurrentMessage({ text, type });
  };

  const handleStore = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setCurrentMessage(null);

    try {
      const result = await apiService.storeData(inputText);
      // Always show the API response message
      showMessage(result.message || 'Unknown response', result.success ? 'success' : 'error');
    } catch (error) {
      showMessage(`Network error: ${error.message}`, 'error');
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  const handleGet = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setCurrentMessage(null);

    try {
      const result = await apiService.getData(inputText);
      // Your backend returns "message" for GET endpoint
      if (result.message) {
        showMessage(result.message, 'result');
      } else {
        showMessage('No response from server', 'error');
      }
    } catch (error) {
      showMessage(`Network error: ${error.message}`, 'error');
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>💬 Chat</Text>
        <Text style={styles.subtitle}>Store & Search with AI</Text>
      </View>
      
      <View style={styles.messageArea}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingDot}>●</Text>
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        ) : currentMessage ? (
          <View style={[
            styles.messageCard,
            currentMessage.type === 'success' && styles.successCard,
            currentMessage.type === 'error' && styles.errorCard,
            currentMessage.type === 'result' && styles.resultCard,
          ]}>
            <Text style={[
              styles.messageText,
              currentMessage.type === 'success' && styles.successText,
              currentMessage.type === 'error' && styles.errorText,
              currentMessage.type === 'result' && styles.resultText,
            ]}>
              {currentMessage.text}
            </Text>
          </View>
        ) : (
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderIcon}>🤖</Text>
            <Text style={styles.placeholderText}>Ready to help!</Text>
            <Text style={styles.placeholderSubtext}>Type a message and choose an action</Text>
          </View>
        )}
      </View>

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type your message..."
            placeholderTextColor="#999"
            editable={!isLoading}
            multiline
          />
        </View>
        
        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.button, styles.getButton, (!inputText.trim() || isLoading) && styles.disabledButton]}
            onPress={handleGet}
            disabled={isLoading || !inputText.trim()}
          >
            <Text style={[styles.buttonText, (!inputText.trim() || isLoading) && styles.disabledText]}>
              🔍 GET
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.storeButton, (!inputText.trim() || isLoading) && styles.disabledButton]}
            onPress={handleStore}
            disabled={isLoading || !inputText.trim()}
          >
            <Text style={[styles.buttonText, (!inputText.trim() || isLoading) && styles.disabledText]}>
              💾 STORE
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  messageArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingDot: {
    fontSize: 24,
    color: '#3498db',
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 18,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  messageCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    maxWidth: '100%',
    minWidth: 200,
  },
  successCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#27ae60',
  },
  errorCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#e74c3c',
  },
  resultCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  successText: {
    color: '#27ae60',
    fontWeight: '600',
  },
  errorText: {
    color: '#e74c3c',
    fontWeight: '500',
  },
  resultText: {
    color: '#2c3e50',
    fontWeight: '500',
  },
  placeholderContainer: {
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  inputContainer: {
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  inputWrapper: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#ecf0f1',
  },
  input: {
    fontSize: 16,
    color: '#2c3e50',
    minHeight: 24,
    maxHeight: 80,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  getButton: {
    backgroundColor: '#3498db',
  },
  storeButton: {
    backgroundColor: '#27ae60',
  },
  disabledButton: {
    backgroundColor: '#bdc3c7',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  disabledText: {
    color: '#7f8c8d',
  },
});