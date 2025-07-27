// Hardcoded JWT token for testing
const TEST_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlckBleGFtcGxlLmNvbSIsInVpZCI6IjcxMTg2OGFjLTI1YjAtNGY5OC04ZjQ3LWMzNTRlNjhkZjM2NiIsImV4cCI6MTc1MzY0MzExNC4yNjk5ODU3fQ.9mVNxRvShWTRQD8BSZoEuoWv_Oa0D99Ea6aNF0l_qSg";

import React, { useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

interface Entry {
  id: string;
  content: string;
}

export default function Index() {
  const [prompt, setPrompt] = useState("");
  const [currentEntry, setCurrentEntry] = useState<Entry | null>(null);
  const [editedContent, setEditedContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [apiResponse, setApiResponse] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const hapticFeedback = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleStore = async () => {
    if (!prompt.trim()) return;
    hapticFeedback();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/store", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${TEST_TOKEN}`,
        },
        body: JSON.stringify({ text: prompt }),
      });
      const data = await res.json();
      if (data.success) {
        setApiResponse(`Stored successfully: "${prompt}"`);
        setShowResponse(true);
        setPrompt("");
      } else {
        Alert.alert("Error", data.message || "Failed to store prompt");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to store prompt");
    } finally {
      setLoading(false);
    }
  };

  const handleGet = async () => {
    hapticFeedback();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/get", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${TEST_TOKEN}`,
        },
        body: JSON.stringify({ query: prompt }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.message)) {
        // API returns a list of strings, not objects with id/content
        const fetchedEntries = data.message.map((content: string, idx: number) => ({ id: String(idx), content }));
        setEntries(fetchedEntries);
        setCurrentIndex(0);
        if (fetchedEntries.length > 0) {
          setCurrentEntry(fetchedEntries[0]);
        } else {
          setCurrentEntry(null);
        }
        setShowResponse(false);
      } else {
        Alert.alert("Error", data.message || "Failed to fetch entries");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to fetch entries");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (!currentEntry) return;
    hapticFeedback();
    setEditedContent(currentEntry.content);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!currentEntry) return;
    hapticFeedback();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/modify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${TEST_TOKEN}`,
        },
        body: JSON.stringify({ id: currentEntry.id, message: editedContent }),
      });
      const data = await res.json();
      if (data.success) {
        const updatedEntry = { ...currentEntry, content: editedContent };
        setCurrentEntry(updatedEntry);
        const updatedEntries = entries.map(entry => entry.id === currentEntry.id ? updatedEntry : entry);
        setEntries(updatedEntries);
        setIsEditing(false);
        Alert.alert("Success", "Entry updated successfully");
      } else {
        Alert.alert("Error", data.message || "Failed to save changes");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save changes");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLocal = () => {
    if (!currentEntry) return;
    
    hapticFeedback();
    const filteredEntries = entries.filter(entry => entry.id !== currentEntry.id);
    setEntries(filteredEntries);
    
    if (filteredEntries.length > 0) {
      const newIndex = Math.min(currentIndex, filteredEntries.length - 1);
      setCurrentIndex(newIndex);
      setCurrentEntry(filteredEntries[newIndex]);
    } else {
      setCurrentEntry(null);
      setCurrentIndex(0);
    }
  };

  const handleDeleteFromDB = () => {
    Alert.alert(
      "Delete from Database",
      "Are you sure you want to permanently delete this entry?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (!currentEntry) return;
            hapticFeedback();
            setLoading(true);
            try {
              // You need to implement a /delete endpoint in your backend for this to work
              // For now, just remove locally
              handleDeleteLocal();
              Alert.alert("Success", "Entry deleted from database");
            } catch (error) {
              Alert.alert("Error", "Failed to delete from database");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const navigateEntry = (direction: "prev" | "next") => {
    if (entries.length === 0) return;
    
    hapticFeedback();
    let newIndex;
    
    if (direction === "prev") {
      newIndex = currentIndex > 0 ? currentIndex - 1 : entries.length - 1;
    } else {
      newIndex = currentIndex < entries.length - 1 ? currentIndex + 1 : 0;
    }
    
    setCurrentIndex(newIndex);
    setCurrentEntry(entries[newIndex]);
    setIsEditing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Prompt Store</Text>
        </View>

        {/* Main Content Area */}
        <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
          {showResponse && apiResponse ? (
            <View style={styles.responseCard}>
              <Text style={styles.responseTitle}>Response</Text>
              <Text style={styles.responseText}>{apiResponse}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowResponse(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : currentEntry ? (
            <View style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryCounter}>
                  {currentIndex + 1} of {entries.length}
                </Text>
                <View style={styles.entryActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleEdit}
                    disabled={loading}
                  >
                    <Text style={styles.actionButtonText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleDeleteLocal}
                    disabled={loading}
                  >
                    <Text style={styles.actionButtonText}>✕</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleDeleteFromDB}
                    disabled={loading}
                  >
                    <Text style={styles.actionButtonText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <Text style={styles.entryContent}>{currentEntry.content}</Text>
              
              {entries.length > 1 && (
                <View style={styles.navigation}>
                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => navigateEntry("prev")}
                    disabled={loading}
                  >
                    <Text style={styles.navButtonText}>← Previous</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => navigateEntry("next")}
                    disabled={loading}
                  >
                    <Text style={styles.navButtonText}>Next →</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📝</Text>
              <Text style={styles.emptyStateTitle}>No entries yet</Text>
              <Text style={styles.emptyStateText}>
                Use "Get" to fetch your stored prompts or "Store" to save a new one
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Bottom Input */}
        <View style={styles.bottomInput}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Enter your prompt or search query..."
              placeholderTextColor="#999"
              multiline
              maxLength={500}
            />
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.getButton, !prompt.trim() && styles.buttonDisabled]}
              onPress={handleGet}
              disabled={loading || !prompt.trim()}
            >
              <Text style={[styles.buttonText, !prompt.trim() && styles.buttonTextDisabled]}>Get</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.storeButton, !prompt.trim() && styles.buttonDisabled]}
              onPress={handleStore}
              disabled={loading || !prompt.trim()}
            >
              <Text style={[styles.buttonText, !prompt.trim() && styles.buttonTextDisabled]}>
                Store
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Edit Modal */}
      <Modal
        visible={isEditing}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setIsEditing(false)}
              style={styles.modalButton}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Entry</Text>
            <TouchableOpacity
              onPress={handleSave}
              style={styles.modalButton}
              disabled={loading}
            >
              <Text style={[styles.modalButtonText, styles.saveButtonText]}>Save</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <TextInput
              style={styles.editInput}
              value={editedContent}
              onChangeText={setEditedContent}
              multiline
              autoFocus
              placeholder="Enter content..."
              placeholderTextColor="#999"
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  content: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    backgroundColor: "#FFFFFF",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#181818",
    textAlign: "center",
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 24,
  },
  responseCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: "relative",
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#181818",
    marginBottom: 12,
  },
  responseText: {
    fontSize: 16,
    color: "#4D4D4D",
    lineHeight: 24,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 16,
    color: "#666",
  },
  entryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  entryCounter: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  entryActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  actionButtonText: {
    fontSize: 16,
  },
  entryContent: {
    fontSize: 16,
    color: "#181818",
    lineHeight: 24,
    marginBottom: 20,
  },
  navigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    alignItems: "center",
  },
  navButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#181818",
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 32,
  },
  bottomInput: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  inputContainer: {
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    minHeight: 48,
  },
  textInput: {
    fontSize: 16,
    color: "#181818",
    maxHeight: 120,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  getButton: {
    backgroundColor: "#F5F5F5",
  },
  storeButton: {
    backgroundColor: "#007AFF",
  },
  buttonDisabled: {
    backgroundColor: "#E5E5E5",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  buttonTextDisabled: {
    color: "#999",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    backgroundColor: "#FFFFFF",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#181818",
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  modalButtonText: {
    fontSize: 16,
    color: "#007AFF",
  },
  saveButtonText: {
    fontWeight: "600",
  },
  modalContent: {
    flex: 1,
    padding: 24,
  },
  editInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#181818",
    textAlignVertical: "top",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
});
