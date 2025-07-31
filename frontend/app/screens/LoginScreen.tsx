import React, { useState, useEffect, useRef } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../src/contexts/AuthContext';
import { apiPost } from '../../src/utils/api';
import { useTheme } from '../../src/contexts/ThemeContext';
import { styles } from '../../src/styles/LoginStyles';

interface LoginFormData {
  email: string;
  password: string;
}

WebBrowser.maybeCompleteAuthSession();

// Animation phases for the text - only animate the word after "let's"
const textAnimationSequence = [
  "drop",
  "drop notes",
  "drop thoughts", 
  "drop everything",
  "drop mind"
];

export default function LoginScreen() {
  const { login, signup } = useAuth();
  const { theme } = useTheme();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForm, setShowForm] = useState<null | 'login' | 'signup'>(null);

  // Animation states
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: 'YOUR_EXPO_CLIENT_ID',
    iosClientId: 'YOUR_IOS_CLIENT_ID',
    androidClientId: 'YOUR_ANDROID_CLIENT_ID',
    webClientId: 'YOUR_WEB_CLIENT_ID',
  });

  // Cursor blinking animation
  useEffect(() => {
    const blinkCursor = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(cursorOpacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(cursorOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    blinkCursor();
  }, [cursorOpacity]);

  // Text animation effect
  useEffect(() => {
    const animateText = () => {
      const currentPhrase = textAnimationSequence[currentIndex];
      
      if (isTyping) {
        // Typing effect
        if (currentText.length < currentPhrase.length) {
          const timer = setTimeout(() => {
            setCurrentText(currentPhrase.substring(0, currentText.length + 1));
          }, 100);
          return () => clearTimeout(timer);
        } else {
          // Pause before starting to erase
          const timer = setTimeout(() => {
            setIsTyping(false);
          }, 2000);
          return () => clearTimeout(timer);
        }
      } else {
        // Erasing effect
        if (currentText.length > 0) {
          const timer = setTimeout(() => {
            setCurrentText(currentText.substring(0, currentText.length - 1));
          }, 50);
          return () => clearTimeout(timer);
        } else {
          // Move to next phrase
          const timer = setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % textAnimationSequence.length);
            setIsTyping(true);
          }, 500);
          return () => clearTimeout(timer);
        }
      }
    };

    const cleanup = animateText();
    return cleanup;
  }, [currentText, currentIndex, isTyping]);

  // Floating animation for the text container
  useEffect(() => {
    const floatingAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.02,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    floatingAnimation();
  }, [scaleAnim]);

  // Handle Google OAuth response
  React.useEffect(() => {
    const handleGoogleAuth = async () => {
      if (response?.type === 'success') {
        try {
          setLoading(true);
          const googleToken = response.authentication?.idToken;
          if (!googleToken) throw new Error('No Google token');
          const res = await apiPost('/auth/google', { token: googleToken });
          const data = await res.json();
          if (res.ok && data.access_token) {
            await loginWithToken(data.access_token, 'google');
          } else {
            Alert.alert('Google Sign In Failed', data.detail || 'Invalid Google login');
          }
        } catch (e) {
          Alert.alert('Google Sign In Error', 'Could not sign in with Google.');
        } finally {
          setLoading(false);
        }
      }
    };
    handleGoogleAuth();
  }, [response]);

  // Apple Sign In
  const handleAppleSignIn = async () => {
    try {
      setLoading(true);
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) throw new Error('No Apple token');
      const res = await apiPost('/auth/apple', { token: credential.identityToken });
      const data = await res.json();
      if (res.ok && data.access_token) {
        await loginWithToken(data.access_token, 'apple');
      } else {
        Alert.alert('Apple Sign In Failed', data.detail || 'Invalid Apple login');
      }
    } catch (e) {
      Alert.alert('Apple Sign In Error', 'Could not sign in with Apple.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to login with JWT from social auth
  const { setUser, setToken } = useAuth() as any;
  const loginWithToken = async (access_token: string, provider: string) => {
    try {
      // Decode JWT to get email and user_id
      const payload = JSON.parse(atob(access_token.split('.')[1]));
      const userInfo = {
        email: payload.sub,
        user_id: payload.uid,
        provider,
      };
      setToken(access_token);
      setUser(userInfo);
      await AsyncStorage.setItem('auth_token', access_token);
      await AsyncStorage.setItem('auth_user', JSON.stringify(userInfo));
    } catch (e) {
      Alert.alert('Error', 'Could not complete social login.');
    }
  };

  const hapticFeedback = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSubmit = async () => {
    if (!formData.email.trim() || !formData.password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!isValidEmail(formData.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    hapticFeedback();
    setLoading(true);

    try {
      let result;
      if (isSignup) {
        result = await signup(formData.email, formData.password);
        if (typeof result === 'string') {
          Alert.alert('Error', result);
          return;
        }
      } else {
        result = await login(formData.email, formData.password);
        if (typeof result === 'string') {
          Alert.alert('Error', result);
          return;
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    hapticFeedback();
    setShowPassword(!showPassword);
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isFormValid = formData.email.trim() && formData.password.trim() && formData.password.length >= 6;

  const screenHeight = Dimensions.get('window').height;

  return (
    <SafeAreaView style={[styles.loginScreenContainer, { backgroundColor: theme.background }]}> 
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Animated Text Section - Only show when no form is selected */}
          {showForm === null && (
            <Animated.View 
              style={[
                styles.animatedTextContainer,
                {
                  height: screenHeight * 0.55,
                  backgroundColor: theme.background,
                },
                { transform: [{ scale: scaleAnim }] }
              ]}
            >
              <View style={styles.animatedTextWrapper}>
                {/* Animated Text with Cursor */}
                <View style={styles.animatedTextRow}>
                  <Text 
                    style={[
                      styles.animatedText,
                      { color: theme.text }
                    ]}
                  >
                    Let's {currentText}
                  </Text>
                  <Animated.Text 
                    style={[
                      styles.animatedCursor,
                      { 
                        color: theme.text,
                        opacity: cursorOpacity,
                      }
                    ]}
                  >
                    |
                  </Animated.Text>
                </View>
                
                {/* Subtle subtitle */}
                <Text style={[
                  styles.animatedSubtitle,
                  { color: theme.textSecondary }
                ]}>
                  Your thoughts, reimagined
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Login/Signup Section */}
          <View style={[
            styles.loginSection,
            { paddingTop: showForm === null ? 20 : 60 }
          ]}>
            {/* Main Options or Form */}
            {showForm === null ? (
              <View style={styles.loginMainOptions}>
                {/* Log In Button */}
                <TouchableOpacity
                  style={[
                    styles.primaryLoginButton,
                    {
                      backgroundColor: theme.primary,
                      shadowColor: theme.primary,
                    }
                  ]}
                  onPress={() => { setShowForm('login'); setIsSignup(false); }}
                  disabled={loading}
                >
                  <Text style={styles.primaryLoginButtonText}>
                    Log In
                  </Text>
                </TouchableOpacity>

                {/* Sign Up Button */}
                <TouchableOpacity
                  style={[
                    styles.secondarySignUpButton,
                    { borderColor: theme.primary }
                  ]}
                  onPress={() => { setShowForm('signup'); setIsSignup(true); }}
                  disabled={loading}
                >
                  <Text style={[
                    styles.secondarySignUpButtonText,
                    { color: theme.primary }
                  ]}>
                    Sign Up
                  </Text>
                </TouchableOpacity>

                {/* Terms */}
                <Text style={[
                  styles.termsText,
                  { color: theme.textSecondary }
                ]}>
                  By continuing, you agree to our Terms of Service{'\n'}and Privacy Policy
                </Text>
              </View>
            ) : (
              <View style={styles.loginFormContainer}>
                {/* Back Button */}
                <TouchableOpacity
                  style={[
                    styles.formBackButton,
                    { backgroundColor: theme.inputBackground }
                  ]}
                  onPress={() => setShowForm(null)}
                  disabled={loading}
                >
                  <Ionicons name="arrow-back" size={20} color={theme.primary} />
                </TouchableOpacity>

                {/* Form Header */}
                <View style={styles.formHeader}>
                  <Text style={[
                    styles.formHeaderTitle,
                    { color: theme.text }
                  ]}>
                    {isSignup ? 'Create Account' : 'Welcome Back'}
                  </Text>
                  <Text style={[
                    styles.formHeaderSubtitle,
                    { color: theme.textSecondary }
                  ]}>
                    {isSignup ? 'Sign up to get started' : 'Sign in to continue'}
                  </Text>
                </View>
                
                {/* Form */}
                <View style={styles.loginFormContainer}>
                  <View style={styles.formFieldContainer}>
                    <Text style={[
                      styles.formFieldLabel,
                      { color: theme.text }
                    ]}>
                      Email
                    </Text>
                    <View style={[
                      styles.formInputWrapper,
                      {
                        backgroundColor: theme.inputBackground,
                        borderColor: theme.border,
                      }
                    ]}> 
                      <Ionicons 
                        name="mail-outline" 
                        size={20} 
                        color={theme.textSecondary}
                        style={styles.formInputIcon}
                      />
                      <TextInput
                        style={[
                          styles.formTextInput,
                          { color: theme.text }
                        ]}
                        value={formData.email}
                        onChangeText={(text) => setFormData({ ...formData, email: text })}
                        placeholder="Enter your email"
                        placeholderTextColor={theme.textSecondary}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                      />
                    </View>
                  </View>

                  <View style={styles.formFieldContainer}>
                    <Text style={[
                      styles.formFieldLabel,
                      { color: theme.text }
                    ]}>
                      Password
                    </Text>
                    <View style={[
                      styles.formInputWrapper,
                      {
                        backgroundColor: theme.inputBackground,
                        borderColor: theme.border,
                      }
                    ]}> 
                      <Ionicons 
                        name="lock-closed-outline" 
                        size={20} 
                        color={theme.textSecondary}
                        style={styles.formInputIcon}
                      />
                      <TextInput
                        style={[
                          styles.formTextInput,
                          { color: theme.text }
                        ]}
                        value={formData.password}
                        onChangeText={(text) => setFormData({ ...formData, password: text })}
                        placeholder="Enter your password"
                        placeholderTextColor={theme.textSecondary}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                      />
                      <TouchableOpacity
                        onPress={togglePasswordVisibility}
                        style={styles.passwordVisibilityToggle}
                        disabled={loading}
                      >
                        <Ionicons 
                          name={showPassword ? "eye-off-outline" : "eye-outline"} 
                          size={20} 
                          color={theme.textSecondary} 
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.formSubmitButton,
                      {
                        backgroundColor: theme.primary,
                        shadowColor: theme.primary,
                      },
                      (!isFormValid || loading) && [
                        styles.formSubmitButtonDisabled,
                        { backgroundColor: theme.textSecondary }
                      ]
                    ]}
                    onPress={handleSubmit}
                    disabled={!isFormValid || loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <Text style={styles.formSubmitButtonText}>
                        {isSignup ? 'Create Account' : 'Sign In'}
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* Toggle Mode */}
                  <View style={styles.formToggleContainer}>
                    <Text style={[
                      styles.formToggleText,
                      { color: theme.textSecondary }
                    ]}> 
                      {isSignup ? 'Already have an account?' : "Don't have an account?"}
                    </Text>
                    <TouchableOpacity 
                      onPress={() => { 
                        setIsSignup(!isSignup); 
                        setShowForm(isSignup ? 'login' : 'signup'); 
                        setFormData({ email: '', password: '' }); 
                      }} 
                      disabled={loading}
                      style={styles.formToggleButton}
                    >
                      <Text style={[
                        styles.formToggleButtonText,
                        { color: theme.primary }
                      ]}> 
                        {isSignup ? 'Log In' : 'Sign Up'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}