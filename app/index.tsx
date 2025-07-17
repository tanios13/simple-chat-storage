import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Message {
  id: string;
  text: string;
  type: 'user' | 'result' | 'success' | 'error';
  timestamp: Date;
}

interface StoredData {
  id: string;
  text: string;
  timestamp: Date;
}

const STORAGE_KEY = '@chat_data';

export default function ChatInterface() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [storedData, setStoredData] = useState<StoredData[]>([]);

  // Load stored data on component mount
  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue) {
        const data = JSON.parse(jsonValue);
        // Convert timestamp strings back to Date objects
        const parsedData = data.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }));
        setStoredData(parsedData);
      }
    } catch (e) {
      console.error('Error loading stored data:', e);
    }
  };

  const saveDataToStorage = async (newData: StoredData[]) => {
    try {
      const jsonValue = JSON.stringify(newData);
      await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (e) {
      console.error('Error saving data:', e);
    }
  };

  const addMessage = (text: string, type: Message['type']) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      type,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleStore = async () => {
    if (!inputText.trim()) {
      Alert.alert('Error', 'Please enter some text to store');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    addMessage(inputText, 'user');
    setIsLoading(true);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create new data entry
      const newDataEntry: StoredData = {
        id: Date.now().toString(),
        text: inputText,
        timestamp: new Date()
      };

      // Add to stored data
      const updatedData = [...storedData, newDataEntry];
      setStoredData(updatedData);
      
      // Save to AsyncStorage
      await saveDataToStorage(updatedData);
      
      addMessage('✅ Successfully stored!', 'success');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      addMessage('❌ Failed to store', 'error');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  const handleGet = async () => {
    if (!inputText.trim()) {
      Alert.alert('Error', 'Please enter a query to get results');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    addMessage(inputText, 'user');
    setIsLoading(true);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Search through stored data
      const query = inputText.toLowerCase();
      const matchingData = storedData.filter(item => 
        item.text.toLowerCase().includes(query)
      );

      let responseText = '';
      if (matchingData.length > 0) {
        responseText = `Found ${matchingData.length} result(s) for "${inputText}":\n\n`;
        matchingData.forEach((item, index) => {
          responseText += `${index + 1}. ${item.text}\n   (Stored: ${item.timestamp.toLocaleDateString()} ${item.timestamp.toLocaleTimeString()})\n\n`;
        });
      } else {
        responseText = `No results found for "${inputText}"\n\nYou have ${storedData.length} items stored in total.`;
      }
      
      addMessage(responseText, 'result');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      addMessage('❌ Failed to get results', 'error');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  const renderMessage = (message: Message) => {
    const getMessageStyle = () => {
      switch (message.type) {
        case 'user':
          return [styles.message, styles.userMessage];
        case 'result':
          return [styles.message, styles.resultMessage];
        case 'success':
          return [styles.message, styles.successMessage];
        case 'error':
          return [styles.message, styles.errorMessage];
        default:
          return styles.message;
      }
    };

    const getTextStyle = () => {
      switch (message.type) {
        case 'user':
          return styles.userMessageText;
        case 'result':
          return styles.resultMessageText;
        case 'success':
          return styles.successMessageText;
        case 'error':
          return styles.errorMessageText;
        default:
          return styles.messageText;
      }
    };

    return (
      <View key={message.id} style={getMessageStyle()}>
        <Text style={getTextStyle()}>{message.text}</Text>
        <Text style={styles.timestamp}>
          {message.timestamp.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat Interface</Text>
        <Text style={styles.headerSubtitle}>
          GET or STORE your data ({storedData.length} items stored)
        </Text>
      </View>

      <ScrollView 
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💬</Text>
            <Text style={styles.emptyStateText}>Start a conversation</Text>
            <Text style={styles.emptyStateSubtext}>
              Enter your message and choose GET or STORE
            </Text>
            {storedData.length > 0 && (
              <Text style={styles.emptyStateSubtext}>
                You have {storedData.length} items stored
              </Text>
            )}
          </View>
        ) : (
          messages.map(renderMessage)
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Enter your message..."
            placeholderTextColor="#8E8E93"
            multiline
            maxLength={500}
            editable={!isLoading}
          />
        </View>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.getButton,
              (isLoading || !inputText.trim()) && styles.disabledButton
            ]}
            onPress={handleGet}
            disabled={isLoading || !inputText.trim()}
          >
            <Text style={[
              styles.buttonText,
              styles.getButtonText,
              (isLoading || !inputText.trim()) && styles.disabledButtonText
            ]}>
              {isLoading ? '...' : 'GET'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.storeButton,
              (isLoading || !inputText.trim()) && styles.disabledButton
            ]}
            onPress={handleStore}
            disabled={isLoading || !inputText.trim()}
          >
            <Text style={[
              styles.buttonText,
              styles.storeButtonText,
              (isLoading || !inputText.trim()) && styles.disabledButtonText
            ]}>
              {isLoading ? '...' : 'STORE'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#C6C6C8',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 4,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 4,
  },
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