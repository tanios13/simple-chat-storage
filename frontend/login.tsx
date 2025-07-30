import React, { useState } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as WebBrowser from 'expo-web-browser';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from './app/contexts/AuthContext';
import { useTheme } from './app/contexts/ThemeContext';
import { styles } from './app/styles/AppStyles';

interface LoginFormData {
  email: string;
  password: string;
}

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { login, signup } = useAuth();
  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: 'YOUR_EXPO_CLIENT_ID',
    iosClientId: 'YOUR_IOS_CLIENT_ID',
    androidClientId: 'YOUR_ANDROID_CLIENT_ID',
    webClientId: 'YOUR_WEB_CLIENT_ID',
  });
  // Handle Google OAuth response
  React.useEffect(() => {
    const handleGoogleAuth = async () => {
      if (response?.type === 'success') {
        try {
          setLoading(true);
          const googleToken = response.authentication?.idToken;
          if (!googleToken) throw new Error('No Google token');
          const res = await fetch('http://192.168.1.2:8000/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: googleToken }),
          });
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
      const res = await fetch('http://192.168.1.2:8000/auth/apple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credential.identityToken }),
      });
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
  const { theme } = useTheme();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const toggleMode = () => {
    hapticFeedback();
    setIsSignup(!isSignup);
    setFormData({ email: '', password: '' });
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

  const [showForm, setShowForm] = useState<null | 'login' | 'signup'>(null);

  return (
    <SafeAreaView style={[styles.loginContainer, { backgroundColor: theme.background }]}> 
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.loginContent}>
            {/* Header */}
            <View style={styles.loginHeader}>
              <View style={[styles.logoContainer, { backgroundColor: theme.primary + '20' }]}> 
                <Ionicons name="chatbubbles" size={40} color={theme.primary} />
              </View>
              <Text style={[styles.loginTitle, { color: theme.text }]}> 
                Welcome
              </Text>
              <Text style={[styles.loginSubtitle, { color: theme.textSecondary }]}> 
                Continue with a social account or use email
              </Text>
            </View>

            {/* Main Options or Form */}
            {showForm === null ? (
              <>
                {/* Email options only */}
                <TouchableOpacity
                  style={[
                    styles.loginButton,
                    { backgroundColor: theme.primary, marginBottom: 12 },
                  ]}
                  onPress={() => { setShowForm('login'); setIsSignup(false); }}
                  disabled={loading}
                >
                  <Text style={styles.loginButtonText}>Log In</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.loginButton,
                    { backgroundColor: theme.primary },
                  ]}
                  onPress={() => { setShowForm('signup'); setIsSignup(true); }}
                  disabled={loading}
                >
                  <Text style={styles.loginButtonText}>Sign Up</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {/* Back Button */}
                <TouchableOpacity
                  style={{ marginBottom: 16, alignSelf: 'flex-start' }}
                  onPress={() => setShowForm(null)}
                  disabled={loading}
                >
                  <Ionicons name="arrow-back" size={24} color={theme.primary} />
                </TouchableOpacity>
                {/* Form */}
                <View style={styles.loginForm}>
                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: theme.text }]}>Email</Text>
                    <View style={[styles.inputWrapper, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}> 
                      <Ionicons name="mail-outline" size={20} color={theme.textSecondary} />
                      <TextInput
                        style={[styles.loginInput, { color: theme.text }]}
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

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: theme.text }]}>Password</Text>
                    <View style={[styles.inputWrapper, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}> 
                      <Ionicons name="lock-closed-outline" size={20} color={theme.textSecondary} />
                      <TextInput
                        style={[styles.loginInput, { color: theme.text }]}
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
                        style={styles.passwordToggle}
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
                      styles.loginButton,
                      { backgroundColor: theme.primary },
                      (!isFormValid || loading) && { backgroundColor: theme.textSecondary }
                    ]}
                    onPress={handleSubmit}
                    disabled={!isFormValid || loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <Text style={styles.loginButtonText}>
                        {isSignup ? 'Create Account' : 'Sign In'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
                {/* Toggle Mode */}
                <View style={styles.loginFooter}>
                  <Text style={[styles.toggleText, { color: theme.textSecondary }]}> 
                    {isSignup ? 'Already have an account?' : "Don't have an account?"}
                  </Text>
                  <TouchableOpacity onPress={() => { setIsSignup(!isSignup); setShowForm(isSignup ? 'login' : 'signup'); setFormData({ email: '', password: '' }); }} disabled={loading}>
                    <Text style={[styles.toggleButton, { color: theme.primary }]}> 
                      {isSignup ? 'Log In' : 'Sign Up'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}