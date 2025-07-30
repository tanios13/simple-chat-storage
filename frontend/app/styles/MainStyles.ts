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
    fontSize: 28,
    fontWeight: "bold",
    color: "#181818",
    textAlign: "center",
  },

  // Main Content Styles
  mainContent: {
    flex: 1,
    paddingHorizontal: 24,
  },
});