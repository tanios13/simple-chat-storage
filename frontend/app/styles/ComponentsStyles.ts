import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  // Entry Card Styles
  entryCard: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.border,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  entryCounter: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: "500",
  },
  entryActions: {
    flexDirection: "row",
    gap: 8,
  },
  entryContent: {
    fontSize: 16,
    color: theme.text,
    lineHeight: 24,
    marginBottom: 20,
  },

  // Action Button Styles
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  actionButtonText: {
    fontSize: 16,
  },

  // Response Card Styles
  responseCard: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: "relative",
    borderWidth: 1,
    borderColor: theme.border,
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.text,
    marginBottom: 12,
  },
  responseText: {
    fontSize: 16,
    color: theme.text,
    lineHeight: 24,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  closeButtonText: {
    fontSize: 16,
    color: theme.textSecondary,
  },

  // Writing Animation Styles
  writingAnimationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  writingAnimationPaperIcon: {
    marginRight: 12,
  },
  writingAnimationTextContainer: {
    flex: 1,
  },
  writingAnimationText: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '500',
  },
  writingAnimationDots: {
    color: theme.primary,
    fontWeight: '500',
  },
  writingAnimationBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.primary,
    borderRadius: 8,
  },

  // Empty State Styles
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
    color: theme.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: theme.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 32,
  },

  // Prompt Input Styles
  bottomInput: {
    backgroundColor: theme.surface,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  inputContainer: {
    backgroundColor: theme.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    minHeight: 48,
    borderWidth: 1,
    borderColor: theme.border,
  },
  textInput: {
    fontSize: 16,
    color: theme.text,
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
    backgroundColor: theme.inputBackground,
    borderWidth: 1,
    borderColor: theme.border,
  },
  storeButton: {
    backgroundColor: theme.primary,
  },
  buttonDisabled: {
    backgroundColor: theme.inputBackground,
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.text,
  },
  buttonTextDisabled: {
    color: theme.textSecondary,
  },

  // Edit Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: theme.background,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.surface,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.text,
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  modalButtonText: {
    fontSize: 16,
    color: theme.primary,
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
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: theme.text,
    textAlignVertical: "top",
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.border,
  },

  // Main Content Styles
  mainContent: {
    flex: 1,
    paddingHorizontal: 24,
  },

  // Navigation Styles
  navigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: theme.inputBackground,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  navButtonText: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: "500",
  },

  // Extend Button Styles
  extendButton: {
    backgroundColor: theme.warning,
    marginLeft: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'center',
  },
});

// Markdown styles for API responses
export const createMarkdownStyles = (theme: any) => ({
  body: { fontSize: 16, color: theme.text, lineHeight: 24 },
  paragraph: { fontSize: 16, color: theme.text, lineHeight: 24, marginBottom: 8 },
  strong: { fontWeight: 'bold' as const, color: theme.text },
  em: { fontStyle: 'italic' as const, color: theme.text },
  code_inline: { 
    backgroundColor: theme.inputBackground, 
    color: theme.primary, 
    fontSize: 14, 
    paddingHorizontal: 4, 
    paddingVertical: 2, 
    borderRadius: 4 
  },
  code_block: { 
    backgroundColor: theme.inputBackground, 
    color: theme.text, 
    fontSize: 14, 
    padding: 12, 
    borderRadius: 8, 
    marginVertical: 8,
    borderWidth: 1,
    borderColor: theme.border
  },
  fence: { 
    backgroundColor: theme.inputBackground, 
    color: theme.text, 
    fontSize: 14, 
    padding: 12, 
    borderRadius: 8, 
    marginVertical: 8,
    borderWidth: 1,
    borderColor: theme.border
  },
  heading1: { fontSize: 20, fontWeight: 'bold' as const, color: theme.text, marginBottom: 8, marginTop: 16 },
  heading2: { fontSize: 18, fontWeight: 'bold' as const, color: theme.text, marginBottom: 6, marginTop: 12 },
  heading3: { fontSize: 16, fontWeight: 'bold' as const, color: theme.text, marginBottom: 4, marginTop: 10 },
  bullet_list: { marginBottom: 8 },
  ordered_list: { marginBottom: 8 },
  list_item: { fontSize: 16, color: theme.text, lineHeight: 24, marginBottom: 4 },
  blockquote: { 
    backgroundColor: theme.inputBackground, 
    borderLeftWidth: 4, 
    borderLeftColor: theme.primary, 
    paddingLeft: 12, 
    paddingVertical: 8, 
    marginVertical: 8, 
    fontStyle: 'italic' as const 
  },
  link: { color: theme.primary, textDecorationLine: 'underline' as const },
});

// Markdown styles for entry cards (slightly smaller)
export const createEntryMarkdownStyles = (theme: any) => ({
  body: { fontSize: 16, color: theme.text, lineHeight: 24 },
  paragraph: { fontSize: 16, color: theme.text, lineHeight: 24, marginBottom: 4 },
  strong: { fontWeight: 'bold' as const, color: theme.text },
  em: { fontStyle: 'italic' as const, color: theme.text },
  code_inline: { 
    backgroundColor: theme.inputBackground, 
    color: theme.primary, 
    fontSize: 14, 
    paddingHorizontal: 3, 
    paddingVertical: 1, 
    borderRadius: 3 
  },
  code_block: { 
    backgroundColor: theme.inputBackground, 
    color: theme.text, 
    fontSize: 14, 
    padding: 8, 
    borderRadius: 6, 
    marginVertical: 4,
    borderWidth: 1,
    borderColor: theme.border
  },
  fence: { 
    backgroundColor: theme.inputBackground, 
    color: theme.text, 
    fontSize: 14, 
    padding: 8, 
    borderRadius: 6, 
    marginVertical: 4,
    borderWidth: 1,
    borderColor: theme.border
  },
  heading1: { fontSize: 18, fontWeight: 'bold' as const, color: theme.text, marginBottom: 4, marginTop: 8 },
  heading2: { fontSize: 16, fontWeight: 'bold' as const, color: theme.text, marginBottom: 2, marginTop: 6 },
  heading3: { fontSize: 15, fontWeight: 'bold' as const, color: theme.text, marginBottom: 2, marginTop: 4 },
  bullet_list: { marginBottom: 4 },
  ordered_list: { marginBottom: 4 },
  list_item: { fontSize: 16, color: theme.text, lineHeight: 24, marginBottom: 2 },
  blockquote: { 
    backgroundColor: theme.inputBackground, 
    borderLeftWidth: 3, 
    borderLeftColor: theme.primary, 
    paddingLeft: 8, 
    paddingVertical: 4, 
    marginVertical: 4, 
    fontStyle: 'italic' as const 
  },
  link: { color: theme.primary, textDecorationLine: 'underline' as const },
});