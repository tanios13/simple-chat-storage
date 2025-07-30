// Set your backend IP address here
const BASE_URL = "http://192.168.1.2:8000";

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
import { EntryList } from "../components/EntryList";
import { PromptInput } from "../components/PromptInput";
import { EditModal } from "../components/EditModal";
import { useAuth } from "../contexts/AuthContext";
import { styles } from "../styles/MainStyles";
import { useTheme } from "../contexts/ThemeContext";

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
  const [loading, setLoading] = useState(false);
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
  }, [loading]);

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
      const res = await fetch(`${BASE_URL}/store`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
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
      const res = await fetch(`${BASE_URL}/get`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ query: prompt }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.message)) {
        // API returns a list of strings, not objects with id/content
        const fetchedEntries = data.message.map((content: string, idx: number) => ({ 
          id: String(idx), 
          content 
        }));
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

  const handleEdit = (entry: Entry) => {
    setCurrentEntry(entry);
    setEditedContent(entry.content);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!currentEntry) return;
    hapticFeedback();
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/modify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ id: currentEntry.id, message: editedContent }),
      });
      const data = await res.json();
      if (data.success) {
        const updatedEntry = { ...currentEntry, content: editedContent };
        setCurrentEntry(updatedEntry);
        const updatedEntries = entries.map(entry => 
          entry.id === currentEntry.id ? updatedEntry : entry
        );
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
            setLoading(true);
            try {
              const res = await fetch(`${BASE_URL}/delete`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({ id: entryToDelete.id, message: "" }),
              });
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
              setLoading(false);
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
            <View style={{ width: 40 }} />
            <Text style={[
              styles.title,
              { textAlign: 'center', flex: 1, color: theme.text }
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
              loading={loading}
              apiResponse={apiResponse}
              showResponse={showResponse}
              onCloseResponse={handleCloseResponse}
              onEdit={handleEdit}
              onDeleteLocal={handleDeleteLocal}
              onDeleteFromDB={handleDeleteFromDB}
            />
          </Animated.View>

          {/* Bottom Input */}
          <PromptInput
            prompt={prompt}
            loading={loading}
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
        loading={loading}
        onClose={handleCloseEditModal}
        onSave={handleSave}
        onContentChange={setEditedContent}
      />

      {/* Edit Modal for Prompt (Extend) */}
      <EditModal
        visible={isPromptEditing}
        editedContent={editedPrompt}
        loading={loading}
        onClose={() => setIsPromptEditing(false)}
        onSave={handleSavePromptEdit}
        onContentChange={setEditedPrompt}
      />
    </SafeAreaView>
  );
}