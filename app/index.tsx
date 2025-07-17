import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Message, ChatInput } from './components';
import { Message as MessageType, StoredData } from './types';

const STORAGE_KEY = '@chat_data';

export default function ChatInterface() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [storedData, setStoredData] = useState<StoredData[]>([]);

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue) {
        const data = JSON.parse(jsonValue);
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

  const addMessage = (text: string, type: MessageType['type']) => {
    const newMessage: MessageType = {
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
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newDataEntry: StoredData = {
        id: Date.now().toString(),
        text: inputText,
        timestamp: new Date()
      };

      const updatedData = [...storedData, newDataEntry];
      setStoredData(updatedData);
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
      await new Promise(resolve => setTimeout(resolve, 1500));
      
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
          messages.map(message => (
            <Message key={message.id} message={message} />
          ))
        )}
      </ScrollView>

      <ChatInput
        inputText={inputText}
        onInputChange={setInputText}
        onGetPress={handleGet}
        onStorePress={handleStore}
        isLoading={isLoading}
      />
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
});