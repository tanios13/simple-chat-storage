import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // Main Container Styles
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  content: {
    flex: 1,
  },

  // Header Styles
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    backgroundColor: "#FFFFFF",
  },
  title: {
    fontSize: 22,
    fontWeight: "300",
    color: "#181818",
    textAlign: "center",
    letterSpacing: 2,
    opacity: 0.8,
  },

  // Main Content Styles
  mainContent: {
    flex: 1,
    paddingHorizontal: 24,
  },
});