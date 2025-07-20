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
import * as Haptics from 'expo-haptics';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';

export default function ChatScreen() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const results = useQuery(api.chatResults.getResults);
  const addResult = useMutation(api.chatResults.addResult);
  const deleteResult = useMutation(api.chatResults.deleteResult);

  const handleAction = async (type: 'GET' | 'STORE') => {
    if (!prompt.trim()) {
      Alert.alert('Error', 'Please enter a prompt');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setIsLoading(true);
    
    try {
      // Here you would make your API call with the prompt
      // For now, I'll simulate with a mock response
      const mockResult = type === 'GET' 
        ? `GET result for: "${prompt}"` 
        : `STORE result for: "${prompt}"`;
      
      await addResult({
        prompt,
        result: mockResult,
        type,
      });

      if (type === 'STORE') {
        setSuccessMessage('✅ Successfully stored!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
      
      setPrompt('');
    } catch (error) {
      if (type === 'STORE') {
        setSuccessMessage('❌ Failed to store');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
      Alert.alert('Error', 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    try {
      await deleteResult({ id: id as any });
    } catch (error) {
      Alert.alert('Error', 'Failed to delete');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Chat Assistant</Text>
      </View>

      <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
        {results?.map((result) => (
          <View key={result._id} style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={[styles.typeBadge, { backgroundColor: result.type === 'GET' ? '#007AFF' : '#34C759' }]}>
                <Text style={styles.typeBadgeText}>{result.type}</Text>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(result._id)}
              >
                <Ionicons name="trash-outline" size={16} color="#FF3B30" />
              </TouchableOpacity>
            </View>
            <Text style={styles.promptText}>"{result.prompt}"</Text>
            <Text style={styles.resultText}>{result.result}</Text>
          </View>
        ))}
        
        {results?.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubble-outline" size={48} color="#C7C7CC" />
            <Text style={styles.emptyStateText}>No results yet</Text>
            <Text style={styles.emptyStateSubtext}>Enter a prompt and choose GET or STORE</Text>
          </View>
        )}
      </ScrollView>

      {successMessage ? (
        <View style={styles.successMessage}>
          <Text style={styles.successMessageText}>{successMessage}</Text>
        </View>
      ) : null}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Enter your prompt..."
          placeholderTextColor="#C7C7CC"
          value={prompt}
          onChangeText={setPrompt}
          multiline
          maxLength={500}
        />
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.getButton]}
            onPress={() => handleAction('GET')}
            disabled={isLoading}
          >
            <Ionicons name="download-outline" size={20} color="white" />
            <Text style={styles.buttonText}>GET</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.storeButton]}
            onPress={() => handleAction('STORE')}
            disabled={isLoading}
          >
            <Ionicons name="save-outline" size={20} color="white" />
            <Text style={styles.buttonText}>STORE</Text>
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
    backgroundColor: 'white',
    borderBottomWidth: 0.5,
    borderBottomColor: '#C6C6C8',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  resultCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
  },
  promptText: {
    fontSize: 14,
    color: '#8E8E93',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 16,
    color: '#000',
    lineHeight: 22,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: '#C7C7CC',
    marginTop: 8,
    textAlign: 'center',
  },
  successMessage: {
    backgroundColor: '#E8F5E8',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  successMessageText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    color: '#2E7D32',
  },
  inputContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 0.5,
    borderTopColor: '#C6C6C8',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#F2F2F7',
    minHeight: 44,
    maxHeight: 100,
    marginBottom: 12,
  },
  buttonContainer: {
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
    backgroundColor: '#007AFF',
  },
  storeButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});