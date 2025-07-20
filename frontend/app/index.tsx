import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/contexts/ThemeContext';
import { apiService } from '@/services/ApiService';

interface ChatMessage {
  id: string;
  type: 'user' | 'system' | 'result';
  content: string;
  action?: 'GET' | 'STORE';
  results?: string[];
  status?: 'success' | 'error';
}

export default function ChatScreen() {
  const { theme, isDark } = useTheme();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const hapticFeedback = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleAction = async (action: 'GET' | 'STORE') => {
    if (!prompt.trim()) {
      Alert.alert('Error', 'Please enter a prompt first');
      return;
    }

    hapticFeedback();
    setIsLoading(true);

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: prompt,
      action,
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      if (action === 'STORE') {
        const response = await apiService.storeData(prompt);
        
        const systemMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'system',
          content: response.message,
          status: response.success ? 'success' : 'error',
        };
        setMessages(prev => [...prev, systemMessage]);
      } else {
        const response = await apiService.getData(prompt);
        
        if (response.success === false) {
          const errorMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: 'system',
            content: response.message || 'Failed to get data',
            status: 'error',
          };
          setMessages(prev => [...prev, errorMessage]);
        } else {
          // Handle the response - convert message to array if it's a string, or use it as is if it's already an array
          let resultsArray: string[] = [];
          
          if (response.message) {
            // If message is a string, treat it as a single result
            if (typeof response.message === 'string') {
              resultsArray = [response.message];
            } else if (Array.isArray(response.message)) {
              // If message is already an array, use it directly
              resultsArray = response.message;
            }
          }
          
          // If results property exists and is an array, use that instead
          if (response.results && Array.isArray(response.results)) {
            resultsArray = response.results;
          }

          const resultMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: 'result',
            content: resultsArray.length > 0 ? `Found ${resultsArray.length} result${resultsArray.length > 1 ? 's' : ''}` : 'No relevant information found.',
            results: resultsArray,
          };
          setMessages(prev => [...prev, resultMessage]);
        }
      }
    } catch (error) {
      console.error('API Error:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: `Failed to ${action.toLowerCase()} data. Please check your connection and try again.`,
        status: 'error',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }

    setPrompt('');
  };

  const handleDelete = (resultIndex: number, messageId: string) => {
    hapticFeedback();
    
    setMessages(prev =>
      prev.map(msg => {
        if (msg.id === messageId && msg.results) {
          const updatedResults = msg.results.filter((_, index) => index !== resultIndex);
          
          if (updatedResults.length === 0) {
            return {
              ...msg,
              content: 'All results have been deleted.',
              results: [],
            };
          }
          
          return {
            ...msg,
            content: `Found ${updatedResults.length} result${updatedResults.length > 1 ? 's' : ''}`,
            results: updatedResults,
          };
        }
        return msg;
      })
    );
  };

  const openSettings = () => {
    hapticFeedback();
    router.push('/settings');
  };

  const styles = createStyles(theme, isDark);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat Assistant</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={openSettings}>
          <Ionicons name="settings-outline" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <ScrollView style={styles.messagesContainer} showsVerticalScrollIndicator={false}>
        {messages.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={64} color={theme.textSecondary} />
            <Text style={styles.emptyStateText}>Start a conversation</Text>
            <Text style={styles.emptyStateSubtext}>
              Enter your prompt and choose GET or STORE
            </Text>
          </View>
        )}

        {messages.map((message) => (
          <View key={message.id} style={styles.messageWrapper}>
            {message.type === 'user' && (
              <View style={styles.userMessage}>
                <View style={styles.userMessageContent}>
                  <Text style={styles.userMessageText}>{message.content}</Text>
                  <View style={styles.actionBadge}>
                    <Text style={styles.actionBadgeText}>{message.action}</Text>
                  </View>
                </View>
              </View>
            )}

            {message.type === 'system' && (
              <View style={styles.systemMessage}>
                <View style={[
                  styles.systemMessageContent,
                  message.status === 'success' ? styles.successMessage : styles.errorMessage
                ]}>
                  <Ionicons
                    name={message.status === 'success' ? 'checkmark-circle' : 'alert-circle'}
                    size={20}
                    color={message.status === 'success' ? theme.success : theme.error}
                  />
                  <Text style={[
                    styles.systemMessageText,
                    message.status === 'success' ? styles.successText : styles.errorText
                  ]}>
                    {message.content}
                  </Text>
                </View>
              </View>
            )}

            {message.type === 'result' && (
              <View style={styles.systemMessage}>
                <View style={styles.resultMessage}>
                  <Text style={styles.resultHeaderText}>Search Results:</Text>
                  {message.results && message.results.length > 0 ? (
                    message.results.map((result, index) => (
                      <View key={index} style={styles.resultItem}>
                        <Text style={styles.resultText}>{result}</Text>
                        <TouchableOpacity
                          style={styles.deleteButton}
                          onPress={() => handleDelete(index, message.id)}
                        >
                          <Ionicons name="trash-outline" size={16} color={theme.error} />
                        </TouchableOpacity>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noResultsContainer}>
                      <Ionicons name="search-outline" size={24} color={theme.textSecondary} />
                      <Text style={styles.noResultsText}>No results found</Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        ))}

        {isLoading && (
          <View style={styles.loadingMessage}>
            <View style={styles.loadingDots}>
              <View style={[styles.dot, styles.dot1]} />
              <View style={[styles.dot, styles.dot2]} />
              <View style={[styles.dot, styles.dot3]} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Enter your prompt..."
            placeholderTextColor={theme.textSecondary}
            value={prompt}
            onChangeText={setPrompt}
            multiline
            maxLength={500}
          />
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.getButton]}
            onPress={() => handleAction('GET')}
            disabled={isLoading}
          >
            <Ionicons name="download-outline" size={20} color={theme.primary} />
            <Text style={styles.getButtonText}>GET</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.storeButton]}
            onPress={() => handleAction('STORE')}
            disabled={isLoading}
          >
            <Ionicons name="cloud-upload-outline" size={20} color="white" />
            <Text style={styles.storeButtonText}>STORE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: theme.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
  },
  settingsButton: {
    padding: 8,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyStateText: {
    fontSize: 22,
    fontWeight: '600',
    color: theme.text,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: theme.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  messageWrapper: {
    marginVertical: 8,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  userMessageContent: {
    backgroundColor: theme.primary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: '80%',
    position: 'relative',
  },
  userMessageText: {
    color: 'white',
    fontSize: 16,
    lineHeight: 20,
  },
  actionBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: theme.success,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  systemMessage: {
    alignItems: 'flex-start',
  },
  systemMessageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: '80%',
    gap: 8,
  },
  successMessage: {
    borderLeftWidth: 3,
    borderLeftColor: theme.success,
  },
  errorMessage: {
    borderLeftWidth: 3,
    borderLeftColor: theme.error,
  },
  systemMessageText: {
    fontSize: 16,
    lineHeight: 20,
    color: theme.text,
  },
  successText: {
    color: theme.success,
  },
  errorText: {
    color: theme.error,
  },
  resultMessage: {
    backgroundColor: theme.surface,
    borderRadius: 20,
    padding: 16,
    maxWidth: '90%',
  },
  resultHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 12,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    backgroundColor: isDark ? theme.card : theme.inputBackground,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? theme.border : 'transparent',
  },
  resultText: {
    flex: 1,
    fontSize: 15,
    color: theme.text,
    marginRight: 12,
    lineHeight: 20,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: isDark ? 'rgba(255, 69, 58, 0.3)' : '#FFEBEE',
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? 'rgba(255, 69, 58, 0.5)' : 'transparent',
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  noResultsText: {
    fontSize: 15,
    color: theme.textSecondary,
    fontStyle: 'italic',
  },
  loadingMessage: {
    alignItems: 'flex-start',
    marginVertical: 8,
  },
  loadingDots: {
    flexDirection: 'row',
    backgroundColor: theme.surface,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.textSecondary,
  },
  dot1: {
    opacity: 0.4,
  },
  dot2: {
    opacity: 0.7,
  },
  dot3: {
    opacity: 1,
  },
  inputContainer: {
    backgroundColor: theme.surface,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 0.5,
    borderTopColor: theme.border,
  },
  inputWrapper: {
    backgroundColor: theme.inputBackground,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    minHeight: 44,
  },
  textInput: {
    fontSize: 16,
    color: theme.text,
    maxHeight: 100,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  getButton: {
    backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : '#E3F2FD',
    borderWidth: 1,
    borderColor: theme.primary,
  },
  storeButton: {
    backgroundColor: theme.primary,
  },
  getButtonText: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  storeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});