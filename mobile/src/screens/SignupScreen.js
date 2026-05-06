import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import client, { setProfile, setToken } from '../services/api';
import { borderRadius, colors, shadows, spacing, typography } from '../styles/theme';

export function SignupScreen({ onNavigateToLogin, onSignup }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.email.trim()) nextErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) nextErrors.email = 'Enter a valid email address';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required';
    if (!form.password.trim()) nextErrors.password = 'Password is required';
    else if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters';
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const response = await client.post('/auth/signup', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });

      const user = response.data.user || response.data.profile || {
        name: form.name,
        email: form.email,
        phone: form.phone,
      };

      await setToken(response.data.token);
      await setProfile(user);
      onSignup?.({ token: response.data.token, user });
    } catch (error) {
      Alert.alert(
        'Signup Failed',
        error.response?.data?.error || error.response?.data?.message || 'Please review your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInput = ({ keyName, label, icon, ...inputProps }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, errors[keyName] && styles.inputWrapError]}>
        <Ionicons name={icon} size={20} color={errors[keyName] ? colors.error : colors.textMuted} />
        <TextInput
          style={styles.input}
          placeholderTextColor="rgba(22, 32, 51, 0.4)"
          editable={!loading}
          value={form[keyName]}
          onChangeText={(value) => updateField(keyName, value)}
          {...inputProps}
        />
      </View>
      {errors[keyName] ? <Text style={styles.errorText}>{errors[keyName]}</Text> : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.secondary, '#1A2639']}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={onNavigateToLogin}
            >
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Start your journey to better safety</Text>
            </View>

            <View style={styles.card}>
              {renderInput({
                keyName: 'name',
                label: 'Full Name',
                icon: 'person-outline',
                placeholder: 'John Doe',
              })}
              {renderInput({
                keyName: 'email',
                label: 'Email',
                icon: 'mail-outline',
                placeholder: 'john@example.com',
                autoCapitalize: 'none',
                keyboardType: 'email-address',
              })}
              {renderInput({
                keyName: 'phone',
                label: 'Phone Number',
                icon: 'call-outline',
                placeholder: '07xx xxx xxx',
                keyboardType: 'phone-pad',
              })}
              {renderInput({
                keyName: 'password',
                label: 'Password',
                icon: 'lock-closed-outline',
                placeholder: 'At least 8 characters',
                secureTextEntry: true,
              })}
              {renderInput({
                keyName: 'confirmPassword',
                label: 'Confirm Password',
                icon: 'checkmark-circle-outline',
                placeholder: 'Repeat your password',
                secureTextEntry: true,
              })}

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSignup}
                disabled={loading}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.buttonText}>Sign Up</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={onNavigateToLogin}>
                <Text style={styles.footerLink}>Log In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing['2xl'],
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 56,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputWrapError: {
    borderColor: colors.error,
    backgroundColor: 'rgba(225, 29, 72, 0.05)',
  },
  input: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
  primaryButton: {
    height: 56,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  gradientButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing['2xl'],
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
  },
  footerLink: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
});
