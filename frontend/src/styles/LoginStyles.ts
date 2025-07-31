import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // Main Container Styles
  loginScreenContainer: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  loginContainer: {
    flex: 1,
  },
  loginContent: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    minHeight: '100%',
  },

  // Animated Text Section
  animatedTextContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  animatedTextWrapper: {
    alignItems: 'center',
  },
  animatedTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 80,
  },
  animatedText: {
    fontSize: 32,
    fontWeight: '300',
    textAlign: 'center',
    lineHeight: 42,
    letterSpacing: 0.5,
  },
  animatedCursor: {
    fontSize: 32,
    fontWeight: '300',
    marginLeft: 2,
  },
  animatedSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    opacity: 0.7,
    fontWeight: '400',
  },

  // Header Styles
  loginHeader: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Login Section Styles
  loginSection: {
    flex: 1,
    paddingHorizontal: 32,
    paddingBottom: 40,
  },
  loginMainOptions: {
    flex: 1,
    justifyContent: 'center',
  },

  // Primary Buttons
  primaryLoginButton: {
    borderRadius: 16,
    paddingVertical: 18,
    marginBottom: 16,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryLoginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  // Secondary Buttons
  secondarySignUpButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 18,
    marginBottom: 24,
    alignItems: 'center',
  },
  secondarySignUpButtonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  // Terms Text
  termsText: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
    opacity: 0.8,
  },

  // Form Container
  loginFormContainer: {
    flex: 1,
  },

  // Back Button
  formBackButton: {
    marginBottom: 24,
    alignSelf: 'flex-start',
    padding: 8,
    borderRadius: 12,
  },

  // Form Header
  formHeader: {
    marginBottom: 32,
  },
  formHeaderTitle: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },
  formHeaderSubtitle: {
    fontSize: 16,
    opacity: 0.8,
  },

  // Form Styles
  loginForm: {
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 24,
  },
  formFieldContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  formFieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },

  // Input Wrappers
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  formInputWrapper: {
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
  },

  // Input Styles
  loginInput: {
    flex: 1,
    fontSize: 16,
    textAlignVertical: 'center',
  },
  formTextInput: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  formInputIcon: {
    marginRight: 12,
  },

  // Password Toggle
  passwordToggle: {
    padding: 4,
  },
  passwordVisibilityToggle: {
    padding: 4,
  },

  // Submit Buttons
  loginButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
  formSubmitButton: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 24,
  },
  formSubmitButtonDisabled: {
    opacity: 0.6,
  },
  formSubmitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  // Footer Styles
  loginFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  toggleText: {
    fontSize: 16,
  },
  toggleButton: {
    fontSize: 16,
    fontWeight: '600',
  },

  // Form Toggle
  formToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formToggleText: {
    fontSize: 14,
  },
  formToggleButton: {
    padding: 4,
    marginLeft: 4,
  },
  formToggleButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },

  // Social Auth Buttons (for future use)
  socialAuthContainer: {
    marginTop: 24,
    gap: 12,
  },
  socialAuthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  socialAuthButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});