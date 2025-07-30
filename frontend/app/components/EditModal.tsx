import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { createStyles } from '../styles/ComponentsStyles';

interface EditModalProps {
  visible: boolean;
  editedContent: string;
  loading: boolean;
  onClose: () => void;
  onSave: () => void;
  onContentChange: (text: string) => void;
}

export const EditModal: React.FC<EditModalProps> = ({
  visible,
  editedContent,
  loading,
  onClose,
  onSave,
  onContentChange,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 40}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={{ flex: 1 }}>
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.modalButton}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Edit Entry</Text>
                <TouchableOpacity
                  onPress={onSave}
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
                  onChangeText={onContentChange}
                  multiline
                  autoFocus
                  placeholder="Enter content..."
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};