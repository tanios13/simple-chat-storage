import React, { useState, useRef, useEffect } from "react";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Text,
  View,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { EntryList } from "../../src/components/EntryList";
import { PromptInput } from "../../src/components/PromptInput";
import { EditModal } from "../../src/components/EditModal";
import { useAuth } from "../../src/contexts/AuthContext";
import { styles } from "../../src/styles/MainStyles";
import { useTheme } from "../../src/contexts/ThemeContext";
import { apiPost } from "../../src/utils/api";

interface Entry {
  id: string;
  content: string;
}

export default function MainScreen() {
  const { token } = useAuth();
  const { theme } = useTheme();
  const [prompt, setPrompt] = useState("");
  const [isPromptEditing, setIsPromptEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState("");
  const [currentEntry, setCurrentEntry] = useState<Entry | null>(null);
  const [editedContent, setEditedContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [apiResponse, setApiResponse] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [writingMessage, setWritingMessage] = useState("");
  const [showWriting, setShowWriting] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Animation refs
  const headerFadeAnim = useRef(new Animated.Value(0)).current;
  const headerSlideAnim = useRef(new Animated.Value(-50)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  const loadingRotateAnim = useRef(new Animated.Value(0)).current;

  // Header entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(headerSlideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start();

    // Content fade in after header
    setTimeout(() => {
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 400);
  }, []);

  // Loading rotation animation
  useEffect(() => {
    const loading = searchLoading || saveLoading;
    if (loading) {
      const rotateAnimation = Animated.loop(
        Animated.timing(loadingRotateAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      rotateAnimation.start();
      return () => rotateAnimation.stop();
    } else {
      loadingRotateAnim.setValue(0);
    }
  }, [searchLoading, saveLoading]);

  const hapticFeedback = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleStore = async () => {
    if (!prompt.trim()) return;
    hapticFeedback();
    setSaveLoading(true);
    
    // Show modern writing animation
    setWritingMessage("Enhancing your notes using AI");
    setShowWriting(true);
    setShowResponse(false); // Hide any existing response
    
    try {
      const res = await apiPost('/store', { text: prompt }, {
        Authorization: `Bearer ${token}`,
      });
      const data = await res.json();
      if (data.success) {
        // Hide writing animation and show response
        setShowWriting(false);
        setApiResponse(`Stored Successfully:\n\n${data.message}`);
        setShowResponse(true);
        setPrompt("");
      } else {
        setShowWriting(false);
        Alert.alert("Error", data.message || "Failed to store prompt");
      }
    } catch (error) {
      setShowWriting(false);
      Alert.alert("Error", "Failed to store prompt");
    } finally {
      setSaveLoading(false);
    }
  };


  const handleGet = async () => {
    hapticFeedback();
    setSearchLoading(true);
    try {
      const res = await apiPost('/get', { query: prompt }, {
        Authorization: `Bearer ${token}`,
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.message)) {
        // Check if we have any entries with null/None ID (informational messages)
        const informationalEntry = data.message.find((item: any) => item.id === null || item.id === undefined);
        
        if (informationalEntry) {
          // Display as informational message like store success
          setApiResponse(informationalEntry.content);
          setShowResponse(true);
          setEntries([]);
          setCurrentEntry(null);
        } else {
          // Regular entries with valid IDs
          const fetchedEntries = data.message.map((item: any) => ({
            id: item.id,
            content: item.content,
          }));
          setEntries(fetchedEntries);
          setCurrentIndex(0);
          setCurrentEntry(fetchedEntries[0] || null);
          setShowResponse(false);
        }
      } else {
        Alert.alert("Error", data.message || "Failed to fetch entries");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to fetch entries");
    } finally {
      setSearchLoading(false);
    }
  };


  const handleEdit = (entry: Entry) => {
    setCurrentEntry(entry);
    setEditedContent(entry.content);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!currentEntry) return;
    hapticFeedback();
    setSaveLoading(true);
    
    // Show modern writing animation
    setWritingMessage("Updating your note");
    setShowWriting(true);
    setShowResponse(false); // Hide any existing response
    
    try {
      const res = await apiPost(
        "/modify",
        { id: currentEntry.id, message: editedContent },
        { Authorization: `Bearer ${token}` }
      );
      const data = await res.json();
      if (data.success) {
        const updatedEntry = { ...currentEntry, content: editedContent };
        setCurrentEntry(updatedEntry);
        const updatedEntries = entries.map(entry => 
          entry.id === currentEntry.id ? updatedEntry : entry
        );
        setEntries(updatedEntries);
        setIsEditing(false);
        
        // Hide writing animation and show success response
        setShowWriting(false);
        setApiResponse("Note updated successfully!");
        setShowResponse(true);
        
        // Auto-hide response after 2 seconds
        setTimeout(() => {
          setShowResponse(false);
        }, 2000);
      } else {
        setShowWriting(false);
        Alert.alert("Error", data.message || "Failed to save changes");
      }
    } catch (error) {
      setShowWriting(false);
      Alert.alert("Error", "Failed to save changes");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteLocal = (entryToDelete: Entry) => {
    hapticFeedback();
    const filteredEntries = entries.filter(entry => entry.id !== entryToDelete.id);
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

  const handleDeleteFromDB = (entryToDelete: Entry) => {
    Alert.alert(
      "Permanently Delete",
      "Are you sure you want to permanently delete this note?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            hapticFeedback();
            setSaveLoading(true);
            try {
              const res = await apiPost(
                "/delete",
                { id: entryToDelete.id, message: "" },
                { Authorization: `Bearer ${token}` }
              );
              const data = await res.json();
              if (data.success) {
                handleDeleteLocal(entryToDelete);
                Alert.alert("Success", "Entry deleted from database");
              } else {
                Alert.alert("Error", data.message || "Failed to delete from database");
              }
            } catch (error) {
              Alert.alert("Error", "Failed to delete from database");
            } finally {
              setSaveLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCloseResponse = () => {
    setShowResponse(false);
  };

  const handleCloseEditModal = () => {
    setIsEditing(false);
  };

  // Handler for opening prompt editor
  const handleExtendPrompt = () => {
    setEditedPrompt(prompt);
    setIsPromptEditing(true);
  };

  // Handler for saving prompt edit
  const handleSavePromptEdit = () => {
    setPrompt(editedPrompt);
    setIsPromptEditing(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}> 
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <View style={styles.content}>
          {/* Header */}
          <Animated.View 
            style={[
              styles.header,
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: theme.surface,
                borderBottomColor: theme.border,
                opacity: headerFadeAnim,
                transform: [{ translateY: headerSlideAnim }],
              },
            ]}
          >
            <TouchableOpacity
              style={{ width: 40, alignItems: 'flex-start', justifyContent: 'center' }}
              onPress={() => router.push('/all-entries')}
              accessibilityLabel="All Entries"
            >
              <Ionicons name="menu" size={26} color={theme.primary} />
            </TouchableOpacity>
            <Text style={[
              styles.title,
              { 
                textAlign: 'center', 
                flex: 1, 
                color: theme.textSecondary,
              }
            ]}>
              Drop Mind
            </Text>
            <TouchableOpacity
              style={{ width: 40, alignItems: 'flex-end', justifyContent: 'center' }}
              onPress={() => router.push('/settings')}
              accessibilityLabel="Settings"
            >
              <Ionicons name="settings-outline" size={26} color={theme.primary} />
            </TouchableOpacity>
          </Animated.View>

          {/* Main Content Area */}
          <Animated.View style={{ flex: 1, opacity: contentFadeAnim }}>
            <EntryList
              entries={entries}
              loading={searchLoading || saveLoading}
              apiResponse={apiResponse}
              showResponse={showResponse}
              showWritingAnimation={showWriting}
              writingAnimationMessage={writingMessage}
              onCloseResponse={handleCloseResponse}
              onEdit={handleEdit}
              onDeleteLocal={handleDeleteLocal}
              onDeleteFromDB={handleDeleteFromDB}
            />
          </Animated.View>

          {/* Bottom Input */}
          <PromptInput
            prompt={prompt}
            searchLoading={searchLoading}
            saveLoading={saveLoading}
            onPromptChange={setPrompt}
            onGet={handleGet}
            onStore={handleStore}
            onExtend={handleExtendPrompt}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Edit Modal for Entry */}
      <EditModal
        visible={isEditing}
        editedContent={editedContent}
        loading={saveLoading}
        onClose={handleCloseEditModal}
        onSave={handleSave}
        onContentChange={setEditedContent}
      />

      {/* Edit Modal for Prompt (Extend) */}
      <EditModal
        visible={isPromptEditing}
        editedContent={editedPrompt}
        loading={saveLoading}
        onClose={() => setIsPromptEditing(false)}
        onSave={handleSavePromptEdit}
        onContentChange={setEditedPrompt}
      />
    </SafeAreaView>
  );
}